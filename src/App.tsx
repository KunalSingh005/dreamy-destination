import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  CustomerInquiry,
  INITIAL_BOOKINGS,
  INITIAL_PACKAGES,
  InquiryStatus,
  PolicyKey,
  RETIRED_PACKAGE_IDS,
  ServiceType,
  TourPackage,
  VisaApplicationStatus,
  VisaBooking,
} from './data/visaData';
import { PACKAGE_DETAILS } from './data/packageDetails';
import { generateTrackingId, TripPrefill } from './utils/bookingLogic';
import { decodeProposalFromSearch, TripProposalConfig } from './utils/smartTools';
import { normalizePackageDisplay } from './utils/packageQuote';
import { loadChecklistState, saveChecklistState } from './utils/storage';
import { useAuth } from './context/AuthContext';
import {
  createBookingWithPublicTracking,
  createInquiryDoc,
  createPackageDoc,
  deleteInquiryDoc,
  deletePackageDoc,
  deletePackagesByIds,
  fetchPublicTrackingById,
  fetchUserBookings,
  fetchUserChecklists,
  fetchUserInquiries,
  saveUserChecklist,
  seedStarterPackages,
  subscribeAllBookings,
  subscribeAllInquiries,
  subscribePublicPackages,
  updateBookingStatusAtomic,
  updateInquiryStatusDoc,
  updatePackageDoc,
} from './utils/firestoreService';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { PackagesSection } from './components/PackagesSection';
import { SmartToolsSection } from './components/SmartToolsSection';
import { ChecklistsSection } from './components/ChecklistsSection';
import { JourneyScrollytelling } from './components/JourneyScrollytelling';
import { TrackerSection } from './components/TrackerSection';
import { OfficesAndTrustSection } from './components/OfficesAndTrustSection';
import { InquiryModal } from './components/InquiryModal';
import { PackageDetailModal } from './components/PackageDetailModal';
import { QuoteProposalModal } from './components/QuoteProposalModal';
import { AdminDrawer } from './components/AdminDrawer';
import { AuthModal, AuthModalMode } from './components/AuthModal';
import { MyTripsDrawer } from './components/MyTripsDrawer';
import { PolicyModal } from './components/PolicyModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Footer } from './components/Footer';
import { ContentProtection } from './components/ContentProtection';

const RETIRED_PACKAGE_SET = new Set<string>(RETIRED_PACKAGE_IDS);

export default function App() {
  const { user, authReady, isAdmin, canEditPackages, logout } = useAuth();

  // Live packages sync from Firestore; retired legacy IDs stay hidden until owner removes them from DB.
  const [packages, setPackages] = useState<TourPackage[]>(INITIAL_PACKAGES);
  const [packagesSynced, setPackagesSynced] = useState(false);
  const [retiredDbPackageIds, setRetiredDbPackageIds] = useState<string[]>([]);
  const [syncingPackages, setSyncingPackages] = useState(false);
  const [busyPkgId, setBusyPkgId] = useState<string | null>(null);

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
  const [modalPrefill, setModalPrefill] = useState<TripPrefill | null>(null);
  const [modalPackage, setModalPackage] = useState<TourPackage | null>(null);
  const [detailPackage, setDetailPackage] = useState<TourPackage | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('customer');
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);

  const [myTripsOpen, setMyTripsOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [proposalConfig, setProposalConfig] = useState<TripProposalConfig | null>(null);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [highlightedTrackingId, setHighlightedTrackingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3600);
  }, []);

  const handleCopyBlocked = useCallback(() => {
    showToast('Content copying is disabled on this website.');
  }, [showToast]);

  // Keep public tour packages synced live across all visitors & devices
  useEffect(() => {
    const unsubscribe = subscribePublicPackages(
      (remote) => {
        const retiredIds = remote.filter((p) => RETIRED_PACKAGE_SET.has(p.id)).map((p) => p.id);
        const activeRemote = remote.filter((p) => !RETIRED_PACKAGE_SET.has(p.id));
        setRetiredDbPackageIds(retiredIds);
        if (activeRemote.length > 0) {
          setPackages(activeRemote);
          setPackagesSynced(true);
        } else {
          setPackages(INITIAL_PACKAGES);
          setPackagesSynced(false);
        }
      },
      () => {
        // Keep starter packages visible if Firestore subscription briefly fails
      }
    );
    return unsubscribe;
  }, []);

  // Auto-open shared trip quote proposal when arriving via a ?quote=... link
  useEffect(() => {
    const parsed = decodeProposalFromSearch(window.location.search);
    if (parsed) {
      setProposalConfig(parsed);
      setProposalOpen(true);
    }
  }, []);

  // Load role-scoped data when auth state settles; admins get live listeners across devices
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
      } finally {
        if (active) setUserDataLoading(false);
      }
    })();

    let unsubInquiries: (() => void) | undefined;
    let unsubBookings: (() => void) | undefined;

    if (isAdmin) {
      unsubInquiries = subscribeAllInquiries(setAdminInquiries);
      unsubBookings = subscribeAllBookings(setAdminBookings);
    } else {
      setAdminInquiries([]);
      setAdminBookings([]);
      setAdminOpen(false);
      setDetailPackage(null);
    }

    return () => {
      active = false;
      unsubInquiries?.();
      unsubBookings?.();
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
      customDestination?: string,
      prefill?: TripPrefill
    ) => {
      setModalPackage(null);
      setModalService(service);
      setModalCountryId(destinationId);
      setModalDestinationLabel(customDestination ?? null);
      setModalPrefill(prefill ?? null);
      setModalOpen(true);
    },
    []
  );

  const handleEnquirePackage = useCallback((pkg: TourPackage) => {
    setModalPackage(pkg);
    setModalDestinationLabel(null);
    setModalPrefill(null);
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
      showToast(`Inquiry ${saved.id} saved to your account.`);
      return saved;
    },
    [user, allKnownInquiryIds, handleOpenAuth, showToast]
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
      showToast(`Visa request ${savedBooking.trackingId} registered.`);
    },
    [user, handleOpenAuth, showToast]
  );

  const handleUpdateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      if (!isAdmin) return;
      const prevAdmin = adminInquiries;
      const prevUser = userInquiries;
      setAdminInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      setUserInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      try {
        await updateInquiryStatusDoc(id, status);
      } catch {
        setAdminInquiries(prevAdmin);
        setUserInquiries(prevUser);
        showToast('Could not update inquiry status. Please try again.');
      }
    },
    [isAdmin, adminInquiries, userInquiries, showToast]
  );

  const handleDeleteInquiry = useCallback(
    async (id: string) => {
      if (!isAdmin) return;
      const prevAdmin = adminInquiries;
      const prevUser = userInquiries;
      setAdminInquiries((prev) => prev.filter((inq) => inq.id !== id));
      setUserInquiries((prev) => prev.filter((inq) => inq.id !== id));
      try {
        await deleteInquiryDoc(id);
        showToast(`Inquiry ${id} removed.`);
      } catch {
        setAdminInquiries(prevAdmin);
        setUserInquiries(prevUser);
        showToast(`Could not delete inquiry ${id}. Please try again.`);
      }
    },
    [isAdmin, adminInquiries, userInquiries, showToast]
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
      const prevAdmin = adminBookings;
      const prevUser = userBookings;
      setAdminBookings((prev) => prev.map((b) => (b.trackingId === trackingId ? updated : b)));
      setUserBookings((prev) => prev.map((b) => (b.trackingId === trackingId ? updated : b)));
      try {
        await updateBookingStatusAtomic(updated, nextStatus, expectedDispatch, nextTimeline);
        setHighlightedTrackingId(trackingId);
        showToast(`${trackingId} moved to ${nextStatus}.`);
      } catch {
        setAdminBookings(prevAdmin);
        setUserBookings(prevUser);
        showToast(`Could not update ${trackingId}. Please try again.`);
      }
    },
    [isAdmin, adminBookings, userBookings, showToast]
  );

  const handleSeedPackages = useCallback(async () => {
    if (!canEditPackages) return;
    setSyncingPackages(true);
    try {
      const saved = await seedStarterPackages(INITIAL_PACKAGES);
      setPackages(saved);
      setPackagesSynced(true);
      showToast('Starter packages synced to live website.');
    } catch {
      showToast('Could not sync packages. Only the owner account can modify packages.');
    } finally {
      setSyncingPackages(false);
    }
  }, [canEditPackages, showToast]);

  const handleCleanupRetiredPackages = useCallback(async () => {
    if (!canEditPackages || retiredDbPackageIds.length === 0) return;
    setSyncingPackages(true);
    try {
      const removed = await deletePackagesByIds(retiredDbPackageIds);
      setRetiredDbPackageIds([]);
      showToast(`Removed ${removed} old package${removed === 1 ? '' : 's'} from database.`);
    } catch {
      showToast('Could not remove old packages. Please try again.');
    } finally {
      setSyncingPackages(false);
    }
  }, [canEditPackages, retiredDbPackageIds, showToast]);

  const handleAddPackage = useCallback(
    async (pkg: TourPackage): Promise<boolean> => {
      if (!canEditPackages) return false;
      setBusyPkgId(pkg.id);
      try {
        const saved = await createPackageDoc(pkg);
        setPackages((prev) =>
          packagesSynced ? [saved, ...prev.filter((p) => p.id !== saved.id)] : [saved, ...prev]
        );
        setPackagesSynced(true);
        showToast(`Added "${saved.title}" to the live website.`);
        return true;
      } catch {
        showToast('Could not add package. Please try again.');
        return false;
      } finally {
        setBusyPkgId(null);
      }
    },
    [canEditPackages, packagesSynced, showToast]
  );

  const handleUpdatePackage = useCallback(
    async (pkg: TourPackage): Promise<boolean> => {
      if (!canEditPackages) return false;
      setBusyPkgId(pkg.id);
      const prev = packages;
      setPackages((cur) => cur.map((p) => (p.id === pkg.id ? pkg : p)));
      try {
        const saved = packagesSynced ? await updatePackageDoc(pkg) : await createPackageDoc(pkg);
        setPackages((cur) => cur.map((p) => (p.id === saved.id ? saved : p)));
        setPackagesSynced(true);
        showToast(`Updated "${saved.title}" live.`);
        return true;
      } catch {
        setPackages(prev);
        showToast('Could not update package. Please try again.');
        return false;
      } finally {
        setBusyPkgId(null);
      }
    },
    [canEditPackages, packages, packagesSynced, showToast]
  );

  const handleDeletePackage = useCallback(
    async (pkgId: string): Promise<boolean> => {
      if (!canEditPackages) return false;
      setBusyPkgId(pkgId);
      const prev = packages;
      const targetTitle = prev.find((p) => p.id === pkgId)?.title ?? 'package';
      setPackages((cur) => cur.filter((p) => p.id !== pkgId));
      try {
        await deletePackageDoc(pkgId);
        showToast(`Deleted "${targetTitle}" from the live website.`);
        return true;
      } catch {
        setPackages(prev);
        showToast('Could not delete package. Please try again.');
        return false;
      } finally {
        setBusyPkgId(null);
      }
    },
    [canEditPackages, packages, showToast]
  );

  const newInquiryCount = useMemo(
    () => (isAdmin ? adminInquiries.filter((i) => i.status === 'New').length : 0),
    [isAdmin, adminInquiries]
  );

  const normalizedPackages = useMemo(
    () =>
      packages.map((pkg) => {
        const display = normalizePackageDisplay(pkg, PACKAGE_DETAILS[pkg.id]);
        return {
          ...pkg,
          title: display.title,
          destination: display.destination,
          duration: display.durationLabel,
          highlights: display.highlights,
          priceINR: display.priceINR,
          priceNote: display.priceNote,
        };
      }),
    [packages]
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

          <SmartToolsSection
            packages={normalizedPackages}
            isAuthenticated={Boolean(user)}
            userName={user?.displayName}
            userEmail={user?.email}
            onRequestSignIn={(reason) => handleOpenAuth('customer', reason)}
            onCreateInquiry={handleCreateInquiry}
            onOpenProposal={(cfg) => {
              setProposalConfig(cfg);
              setProposalOpen(true);
            }}
            onNotify={showToast}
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
          initialPrefill={modalPrefill}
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

        <QuoteProposalModal
          open={proposalOpen}
          initialConfig={proposalConfig}
          packages={normalizedPackages}
          onClose={() => setProposalOpen(false)}
          onNotify={showToast}
        />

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
            canEditPackages={canEditPackages}
            packagesSynced={packagesSynced}
            retiredPackageCount={retiredDbPackageIds.length}
            syncingPackages={syncingPackages}
            busyPkgId={busyPkgId}
            inquiries={adminInquiries}
            packages={packages}
            bookings={adminBookings}
            onClose={() => setAdminOpen(false)}
            onLogout={() => void handleLogout()}
            onUpdateInquiryStatus={(id, status) => void handleUpdateInquiryStatus(id, status)}
            onDeleteInquiry={(id) => void handleDeleteInquiry(id)}
            onUpdateBookingStatus={(id, status) => void handleUpdateBookingStatus(id, status)}
            onSeedPackages={() => void handleSeedPackages()}
            onCleanupRetiredPackages={() => void handleCleanupRetiredPackages()}
            onAddPackage={handleAddPackage}
            onUpdatePackage={handleUpdatePackage}
            onDeletePackage={handleDeletePackage}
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
