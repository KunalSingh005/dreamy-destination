import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  CustomerInquiry,
  INITIAL_BOOKINGS,
  INITIAL_PACKAGES,
  InquiryStatus,
  PolicyKey,
  ServiceType,
  TourPackage,
  VisaApplicationStatus,
  VisaBooking,
} from './data/visaData';
import { PACKAGE_DETAILS } from './data/packageDetails';
import { generateTrackingId } from './utils/bookingLogic';
import { loadChecklistState, saveChecklistState } from './utils/storage';
import { useAuth } from './context/AuthContext';
import {
  createBookingWithPublicTracking,
  createInquiryDoc,
  createPackageDoc,
  deleteInquiryDoc,
  deletePackageDoc,
  fetchAllBookings,
  fetchAllInquiries,
  fetchPublicPackages,
  fetchPublicTrackingById,
  fetchUserBookings,
  fetchUserChecklists,
  fetchUserInquiries,
  saveUserChecklist,
  seedStarterPackages,
  syncMissingStarterPackages,
  updateBookingStatusAtomic,
  updateInquiryStatusDoc,
  updatePackageDoc,
} from './utils/firestoreService';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { PackagesSection } from './components/PackagesSection';
import { ChecklistsSection } from './components/ChecklistsSection';
import { JourneyScrollytelling } from './components/JourneyScrollytelling';
import { TrackerSection } from './components/TrackerSection';
import { OfficesAndTrustSection } from './components/OfficesAndTrustSection';
import { InquiryModal } from './components/InquiryModal';
import { PackageDetailModal } from './components/PackageDetailModal';
import { AdminDrawer } from './components/AdminDrawer';
import { AuthModal, AuthModalMode } from './components/AuthModal';
import { MyTripsDrawer } from './components/MyTripsDrawer';
import { PolicyModal } from './components/PolicyModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Footer } from './components/Footer';
import { ContentProtection } from './components/ContentProtection';

export default function App() {
  const { user, authReady, isAdmin, logout } = useAuth();

  const [packages, setPackages] = useState<TourPackage[]>(INITIAL_PACKAGES);
  const [packagesEmptyInDb, setPackagesEmptyInDb] = useState(false);
  const [syncedDbPackageIds, setSyncedDbPackageIds] = useState<string[]>([]);
  const [seedingPackages, setSeedingPackages] = useState(false);

  const [adminInquiries, setAdminInquiries] = useState<CustomerInquiry[]>([]);
  const [adminBookings, setAdminBookings] = useState<VisaBooking[]>([]);

  const [userInquiries, setUserInquiries] = useState<CustomerInquiry[]>([]);
  const [userBookings, setUserBookings] = useState<VisaBooking[]>([]);
  const [userDataLoading, setUserDataLoading] = useState(false);

  const [checklistState, setChecklistState] = useState<Record<string, string[]>>(() =>
    loadChecklistState()
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [modalService, setModalService] = useState<ServiceType>('Visa Consultancy');
  const [modalCountryId, setModalCountryId] = useState<string>('dubai');
  const [modalDestinationLabel, setModalDestinationLabel] = useState<string | null>(null);
  const [modalPackage, setModalPackage] = useState<TourPackage | null>(null);
  const [detailPackage, setDetailPackage] = useState<TourPackage | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('customer');
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);

  const [myTripsOpen, setMyTripsOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [highlightedTrackingId, setHighlightedTrackingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const handleCopyBlocked = useCallback(() => {
    showToast('Content copying is disabled on this website.');
  }, [showToast]);

  // Load public tour packages from Firestore (fallback to INITIAL_PACKAGES until seeded)
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const remote = await fetchPublicPackages();
        if (!active) return;
        if (remote.length > 0) {
          const remoteIds = new Set(remote.map((p) => p.id));
          setSyncedDbPackageIds(Array.from(remoteIds));
          // Show newly added Domestic starter packages immediately even before Admin clicks Sync
          const newDomesticIds = [
            'pkg-goa-domestic',
            'pkg-kerala-domestic',
            'pkg-rajasthan-domestic',
          ];
          const hasAnyNewDomestic = newDomesticIds.some((id) => remoteIds.has(id));
          const extraDomestic = hasAnyNewDomestic
            ? []
            : INITIAL_PACKAGES.filter((p) => newDomesticIds.includes(p.id));
          setPackages([...remote, ...extraDomestic]);
          setPackagesEmptyInDb(false);
        } else {
          setSyncedDbPackageIds([]);
          setPackages(INITIAL_PACKAGES);
          setPackagesEmptyInDb(true);
        }
      } catch {
        if (!active) return;
        setPackages(INITIAL_PACKAGES);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Load role-scoped data when auth state settles
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setUserInquiries([]);
      setUserBookings([]);
      setAdminInquiries([]);
      setAdminBookings([]);
      setAdminOpen(false);
      setMyTripsOpen(false);
      setDetailPackage(null);
      return;
    }

    let active = true;
    setUserDataLoading(true);
    void (async () => {
      try {
        const [ownInqs, ownBookings, remoteChecklists] = await Promise.all([
          fetchUserInquiries(user.uid).catch(() => [] as CustomerInquiry[]),
          fetchUserBookings(user.uid).catch(() => [] as VisaBooking[]),
          fetchUserChecklists(user.uid).catch(() => ({} as Record<string, string[]>)),
        ]);
        if (!active) return;
        setUserInquiries(ownInqs);
        setUserBookings(ownBookings);
        if (Object.keys(remoteChecklists).length > 0) {
          setChecklistState((prev) => ({ ...prev, ...remoteChecklists }));
        }

        if (isAdmin) {
          const [allInqs, allBookings] = await Promise.all([
            fetchAllInquiries().catch(() => [] as CustomerInquiry[]),
            fetchAllBookings().catch(() => [] as VisaBooking[]),
          ]);
          if (!active) return;
          setAdminInquiries(allInqs);
          setAdminBookings(allBookings);
        } else {
          setAdminInquiries([]);
          setAdminBookings([]);
          setAdminOpen(false);
          setDetailPackage(null);
        }
      } finally {
        if (active) setUserDataLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin]);

  // Persist guest checklists locally for smooth offline browsing
  useEffect(() => {
    saveChecklistState(checklistState);
  }, [checklistState]);

  const handleOpenAuth = useCallback((mode: AuthModalMode, reason?: string) => {
    setAuthModalMode(mode);
    setAuthModalReason(reason ?? null);
    setAuthModalOpen(true);
  }, []);

  const handleAuthSuccess = useCallback(
    (resolvedRole: 'admin' | 'customer', mode: AuthModalMode) => {
      if (resolvedRole === 'admin' && mode === 'admin') {
        setAdminOpen(true);
        showToast('Signed in to Admin Panel.');
      } else if (modalOpen) {
        showToast('Signed in! You can now submit your inquiry.');
      } else {
        showToast(
          resolvedRole === 'admin'
            ? 'Signed in as Admin.'
            : 'Signed in! View your requests in My Trips.'
        );
      }
    },
    [modalOpen, showToast]
  );

  const handleLogout = useCallback(async () => {
    await logout();
    setAdminOpen(false);
    setMyTripsOpen(false);
    setDetailPackage(null);
    showToast('You have been logged out.');
  }, [logout, showToast]);

  const handleOpenAdmin = useCallback(() => {
    if (!user || !isAdmin) {
      handleOpenAuth('admin');
      return;
    }
    setAdminOpen(true);
  }, [user, isAdmin, handleOpenAuth]);

  const handleOpenMyTrips = useCallback(() => {
    if (!user) {
      handleOpenAuth('customer', 'Sign in with Google to view your inquiries and visa files.');
      return;
    }
    setMyTripsOpen(true);
  }, [user, handleOpenAuth]);

  const handleOpenInquiry = useCallback(
    (
      service: ServiceType = 'Visa Consultancy',
      destinationId: string = 'dubai',
      customDestination?: string
    ) => {
      setModalPackage(null);
      setModalService(service);
      setModalCountryId(destinationId);
      setModalDestinationLabel(customDestination ?? null);
      setModalOpen(true);
    },
    []
  );

  const handleEnquirePackage = useCallback((pkg: TourPackage) => {
    setModalPackage(pkg);
    setModalDestinationLabel(null);
    setModalService('Tour Packages');
    setModalOpen(true);
  }, []);

  const handleToggleChecklistItem = useCallback(
    (countryId: string, itemId: string) => {
      setChecklistState((prev) => {
        const current = prev[countryId] ?? [];
        const next = current.includes(itemId)
          ? current.filter((id) => id !== itemId)
          : [...current, itemId];
        if (user && user.emailVerified) {
          void saveUserChecklist(user.uid, countryId, next).catch(() => {
            // Keep local checklist state smooth if network dips
          });
        }
        return { ...prev, [countryId]: next };
      });
    },
    [user]
  );

  const allKnownInquiryIds = useMemo(
    () => [...adminInquiries, ...userInquiries].map((i) => i.id),
    [adminInquiries, userInquiries]
  );

  const allKnownBookingIds = useMemo(
    () => [...adminBookings, ...userBookings, ...INITIAL_BOOKINGS].map((b) => b.trackingId),
    [adminBookings, userBookings]
  );

  const handleCreateInquiry = useCallback(
    async (payload: {
      serviceType: ServiceType;
      destination: string;
      customerName: string;
      email: string;
      phone: string;
      travelDate: string;
      travelers: number;
      details: string;
      estimatedINR?: number;
    }): Promise<CustomerInquiry | null> => {
      if (!user) {
        handleOpenAuth(
          'customer',
          'Sign in with Google to submit your inquiry and track replies in My Trips.'
        );
        return null;
      }
      const id = generateTrackingId(allKnownInquiryIds, 'INQ');
      const draft: CustomerInquiry = {
        id,
        ownerUid: user.uid,
        createdAt: new Date().toISOString(),
        serviceType: payload.serviceType,
        destination: payload.destination,
        customerName: payload.customerName,
        email: payload.email,
        phone: payload.phone,
        travelDate: payload.travelDate,
        travelers: payload.travelers,
        details: payload.details,
        estimatedINR: payload.estimatedINR,
        status: 'New',
      };
      const saved = await createInquiryDoc(draft, user.uid);
      setUserInquiries((prev) => [saved, ...prev]);
      if (isAdmin) {
        setAdminInquiries((prev) => [saved, ...prev]);
      }
      showToast(`Inquiry ${saved.id} saved to your account.`);
      return saved;
    },
    [user, isAdmin, allKnownInquiryIds, handleOpenAuth, showToast]
  );

  const handleConfirmBooking = useCallback(
    async (newBooking: VisaBooking) => {
      if (!user) {
        handleOpenAuth(
          'customer',
          'Sign in with Google to submit your visa request and track updates.'
        );
        return;
      }
      const savedBooking = await createBookingWithPublicTracking(newBooking, user.uid);
      setUserBookings((prev) => [savedBooking, ...prev]);
      if (isAdmin) {
        setAdminBookings((prev) => [savedBooking, ...prev]);
      }
      setHighlightedTrackingId(savedBooking.trackingId);

      const linkedInquiry: CustomerInquiry = {
        id: savedBooking.trackingId,
        ownerUid: user.uid,
        createdAt: savedBooking.createdAt,
        serviceType: 'Visa Consultancy',
        destination: savedBooking.countryName,
        customerName: savedBooking.travelerName,
        email: savedBooking.email,
        phone: savedBooking.phone,
        travelDate: savedBooking.travelDate,
        travelers: savedBooking.travelers,
        details: `${savedBooking.visaLabel} (${savedBooking.speed}) — Passport ${savedBooking.passportNumber}`,
        estimatedINR: savedBooking.totalINR,
        status: 'New',
      };
      const savedInquiry = await createInquiryDoc(linkedInquiry, user.uid);
      setUserInquiries((prev) => [savedInquiry, ...prev]);
      if (isAdmin) {
        setAdminInquiries((prev) => [savedInquiry, ...prev]);
      }
      showToast(`Visa request ${savedBooking.trackingId} registered.`);
    },
    [user, isAdmin, handleOpenAuth, showToast]
  );

  const handleUpdateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      if (!isAdmin) return;
      setAdminInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      setUserInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      await updateInquiryStatusDoc(id, status);
    },
    [isAdmin]
  );

  const handleDeleteInquiry = useCallback(
    async (id: string) => {
      if (!isAdmin) return;
      setAdminInquiries((prev) => prev.filter((inq) => inq.id !== id));
      setUserInquiries((prev) => prev.filter((inq) => inq.id !== id));
      await deleteInquiryDoc(id);
      showToast(`Inquiry ${id} removed.`);
    },
    [isAdmin, showToast]
  );

  const handleSeedPackages = useCallback(async () => {
    if (!isAdmin) return;
    setSeedingPackages(true);
    try {
      const seeded = await seedStarterPackages();
      setPackages(seeded);
      setSyncedDbPackageIds(seeded.map((p) => p.id));
      setPackagesEmptyInDb(false);
      showToast('Starter tour packages synced to cloud database.');
    } finally {
      setSeedingPackages(false);
    }
  }, [isAdmin, showToast]);

  const handleSyncMissingPackages = useCallback(async () => {
    if (!isAdmin) return;
    setSeedingPackages(true);
    try {
      const created = await syncMissingStarterPackages(syncedDbPackageIds);
      if (created.length > 0) {
        setSyncedDbPackageIds((prev) => Array.from(new Set([...prev, ...created.map((c) => c.id)])));
        setPackages((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...created.filter((c) => !seen.has(c.id))];
        });
        showToast(`Synced ${created.length} new domestic package(s) to cloud database.`);
      }
    } finally {
      setSeedingPackages(false);
    }
  }, [isAdmin, syncedDbPackageIds, showToast]);

  const missingStarterCount = useMemo(() => {
    if (packagesEmptyInDb) return 0;
    const syncedSet = new Set(syncedDbPackageIds);
    return INITIAL_PACKAGES.filter((p) => !syncedSet.has(p.id)).length;
  }, [packagesEmptyInDb, syncedDbPackageIds]);

  const handleUpdatePackage = useCallback(
    async (updated: TourPackage) => {
      if (!isAdmin) return;
      setPackages((prev) => prev.map((pkg) => (pkg.id === updated.id ? updated : pkg)));
      if (packagesEmptyInDb) {
        await createPackageDoc(updated);
      } else {
        await updatePackageDoc(updated).catch(async () => {
          await createPackageDoc(updated);
        });
      }
      showToast(`Updated “${updated.title}”.`);
    },
    [isAdmin, packagesEmptyInDb, showToast]
  );

  const handleAddPackage = useCallback(
    async (created: TourPackage) => {
      if (!isAdmin) return;
      const saved = await createPackageDoc(created);
      setPackages((prev) => [saved, ...prev]);
      showToast(`Published “${saved.title}”.`);
    },
    [isAdmin, showToast]
  );

  const handleDeletePackage = useCallback(
    async (id: string) => {
      if (!isAdmin) return;
      setPackages((prev) => prev.filter((pkg) => pkg.id !== id));
      await deletePackageDoc(id).catch(() => {
        // Ignore if deleting an unseeded starter card
      });
      showToast('Package removed.');
    },
    [isAdmin, showToast]
  );

  const handleUpdateBookingStatus = useCallback(
    async (trackingId: string, nextStatus: VisaApplicationStatus) => {
      if (!isAdmin) return;
      const target = adminBookings.find((b) => b.trackingId === trackingId);
      if (!target) return;

      const stages: VisaApplicationStatus[] = [
        'Documents Received',
        'Verification & Filing',
        'Under Embassy Review',
        'Approved & Dispatched',
      ];
      const nextIdx = stages.indexOf(nextStatus);
      const stamp = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      });
      const expectedDispatch =
        nextStatus === 'Approved & Dispatched' ? `Issued ${stamp}` : target.expectedDispatch;
      const nextTimeline = target.timeline.map((step, idx) => ({
        ...step,
        completed: idx < nextIdx || (nextIdx === stages.length - 1 && idx === nextIdx),
        current: idx === nextIdx,
        dateLabel:
          idx === nextIdx && (step.dateLabel === 'Pending' || step.dateLabel === 'Next step')
            ? `${stamp} · Updated`
            : step.dateLabel,
      }));

      const updated: VisaBooking = {
        ...target,
        status: nextStatus,
        expectedDispatch,
        timeline: nextTimeline,
      };
      setAdminBookings((prev) => prev.map((b) => (b.trackingId === trackingId ? updated : b)));
      setUserBookings((prev) => prev.map((b) => (b.trackingId === trackingId ? updated : b)));
      await updateBookingStatusAtomic(updated, nextStatus, expectedDispatch, nextTimeline);
      setHighlightedTrackingId(trackingId);
      showToast(`${trackingId} moved to ${nextStatus}.`);
    },
    [isAdmin, adminBookings, showToast]
  );

  const newInquiryCount = useMemo(
    () => (isAdmin ? adminInquiries.filter((i) => i.status === 'New').length : 0),
    [isAdmin, adminInquiries]
  );

  const trackerBookings = isAdmin ? adminBookings : userBookings;

  const handleTrackCreatedId = useCallback((trackingId: string) => {
    setHighlightedTrackingId(trackingId);
    setTimeout(() => {
      const el = document.getElementById('track');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8F9FB] text-[#0B192C]">
        <ContentProtection isAdmin={isAdmin} onBlocked={handleCopyBlocked} />
        <Navbar
          isAuthenticated={Boolean(user)}
          isAdmin={isAdmin}
          userName={user?.displayName}
          userEmail={user?.email}
          onPlanClick={() => handleOpenInquiry('Visa Consultancy', 'dubai')}
          onOpenAuth={(mode) => handleOpenAuth(mode)}
          onOpenMyTrips={handleOpenMyTrips}
          onOpenAdmin={handleOpenAdmin}
          onLogout={() => void handleLogout()}
          newInquiryCount={newInquiryCount}
        />

        <main>
          <HeroSection onStartInquiry={handleOpenInquiry} />

          <JourneyScrollytelling
            onStartInquiry={(countryId) => handleOpenInquiry('Visa Consultancy', countryId)}
          />

          <ServicesSection onStartInquiry={handleOpenInquiry} />

          <PackagesSection
            packages={packages}
            isAdmin={isAdmin}
            onEnquirePackage={handleEnquirePackage}
            onViewDetails={(pkg) => {
              if (isAdmin) setDetailPackage(pkg);
            }}
          />

          <ChecklistsSection
            checklistState={checklistState}
            onToggleChecklistItem={handleToggleChecklistItem}
            onStartVisaBooking={(countryId) => handleOpenInquiry('Visa Consultancy', countryId)}
          />

          <TrackerSection
            bookings={trackerBookings}
            sampleBookings={INITIAL_BOOKINGS}
            highlightedTrackingId={highlightedTrackingId}
            onLookupRemote={fetchPublicTrackingById}
          />

          <OfficesAndTrustSection
            isAuthenticated={Boolean(user)}
            userEmail={user?.email}
            userName={user?.displayName}
            onRequestSignIn={(reason) => handleOpenAuth('customer', reason)}
            onCreateInquiry={handleCreateInquiry}
          />
        </main>

        <Footer
          isAuthenticated={Boolean(user)}
          isAdmin={isAdmin}
          onPlanClick={() => handleOpenInquiry('Visa Consultancy', 'dubai')}
          onOpenPolicy={(policy) => setActivePolicy(policy)}
          onOpenAuth={(mode) => handleOpenAuth(mode)}
          onOpenMyTrips={handleOpenMyTrips}
          onOpenAdmin={handleOpenAdmin}
          onLogout={() => void handleLogout()}
          inquiryCount={adminInquiries.length}
        />

        <InquiryModal
          open={modalOpen}
          isAuthenticated={Boolean(user)}
          userEmail={user?.email}
          userName={user?.displayName}
          initialService={modalService}
          initialCountryId={modalCountryId}
          initialDestinationLabel={modalDestinationLabel}
          initialPackage={modalPackage}
          existingBookingIds={allKnownBookingIds}
          onClose={() => setModalOpen(false)}
          onRequestSignIn={(reason) => handleOpenAuth('customer', reason)}
          onConfirmBooking={handleConfirmBooking}
          onCreateInquiry={handleCreateInquiry}
          onTrackCreatedId={handleTrackCreatedId}
        />

        {isAdmin && (
          <PackageDetailModal
            pkg={detailPackage}
            detail={detailPackage ? PACKAGE_DETAILS[detailPackage.id] ?? null : null}
            onClose={() => setDetailPackage(null)}
            onEnquire={handleEnquirePackage}
          />
        )}

        <AuthModal
          open={authModalOpen}
          initialMode={authModalMode}
          reason={authModalReason}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
          onOpenMyTrips={handleOpenMyTrips}
        />

        {user && (
          <MyTripsDrawer
            open={myTripsOpen}
            userEmail={user.email || ''}
            userName={user.displayName || user.email?.split('@')[0] || 'Traveler'}
            photoURL={user.photoURL}
            isAdmin={isAdmin}
            inquiries={userInquiries}
            bookings={userBookings}
            loading={userDataLoading}
            onClose={() => setMyTripsOpen(false)}
            onLogout={() => void handleLogout()}
            onNewInquiry={() => handleOpenInquiry('Visa Consultancy', 'dubai')}
            onTrackId={handleTrackCreatedId}
            onOpenAdmin={handleOpenAdmin}
          />
        )}

        {isAdmin && (
          <AdminDrawer
            open={adminOpen}
            adminEmail={user?.email}
            packagesEmptyInDb={packagesEmptyInDb}
            missingStarterCount={missingStarterCount}
            seedingPackages={seedingPackages}
            inquiries={adminInquiries}
            packages={packages}
            bookings={adminBookings}
            onClose={() => setAdminOpen(false)}
            onLogout={() => void handleLogout()}
            onSeedPackages={() => void handleSeedPackages()}
            onSyncMissingPackages={() => void handleSyncMissingPackages()}
            onUpdateInquiryStatus={(id, status) => void handleUpdateInquiryStatus(id, status)}
            onDeleteInquiry={(id) => void handleDeleteInquiry(id)}
            onUpdatePackage={(pkg) => void handleUpdatePackage(pkg)}
            onAddPackage={(pkg) => void handleAddPackage(pkg)}
            onDeletePackage={(id) => void handleDeletePackage(id)}
            onUpdateBookingStatus={(id, status) => void handleUpdateBookingStatus(id, status)}
            onViewPackageQuote={(pkg) => {
              setAdminOpen(false);
              setDetailPackage(pkg);
            }}
          />
        )}

        <PolicyModal
          activePolicy={activePolicy}
          onClose={() => setActivePolicy(null)}
          onSwitchPolicy={(policy) => setActivePolicy(policy)}
        />

        <WhatsAppButton />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-5 z-50 rounded-md border border-[#E5C158]/50 bg-[#0B192C] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
