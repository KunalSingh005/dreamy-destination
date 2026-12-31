import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Database,
  Download,
  FileText,
  LogOut,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND,
  CustomerInquiry,
  InquiryStatus,
  PackageCategory,
  TourPackage,
  VisaApplicationStatus,
  VisaBooking,
} from '../data/visaData';
import { PACKAGE_DETAILS } from '../data/packageDetails';
import { formatINR, inquiriesToCsv } from '../utils/bookingLogic';
import {
  getPackageCardPriceLabel,
  normalizePackageDisplay,
} from '../utils/packageQuote';
import {
  ReplyLanguage,
  buildSmartWhatsAppReply,
  buildWhatsAppHref,
  detectInquiryLanguage,
} from '../utils/whatsappReply';
import { LocationAutocomplete } from './LocationAutocomplete';

interface AdminDrawerProps {
  open: boolean;
  adminEmail?: string | null;
  packagesEmptyInDb?: boolean;
  retiredCount?: number;
  seedingPackages?: boolean;
  busyPkgId?: string | null;
  inquiries: CustomerInquiry[];
  packages: TourPackage[];
  bookings: VisaBooking[];
  onClose: () => void;
  onLogout: () => void;
  onSeedPackages?: () => void;
  onCleanupRetiredPackages?: () => void;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => void;
  onDeleteInquiry: (id: string) => void;
  onUpdatePackage: (updated: TourPackage) => void;
  onAddPackage: (pkg: TourPackage) => void;
  onDeletePackage: (id: string) => void;
  onUpdateBookingStatus: (trackingId: string, status: VisaApplicationStatus) => void;
  onViewPackageQuote?: (pkg: TourPackage) => void;
}

const STATUS_OPTIONS: InquiryStatus[] = ['New', 'Contacted', 'Quoted', 'Confirmed'];
const STATUS_FILTERS: ('All' | InquiryStatus)[] = ['All', ...STATUS_OPTIONS];
const VISA_STAGES: VisaApplicationStatus[] = [
  'Documents Received',
  'Verification & Filing',
  'Under Embassy Review',
  'Approved & Dispatched',
];
const PKG_CATEGORIES: Exclude<PackageCategory, 'All'>[] = [
  'International',
  'Honeymoon',
  'Family & Group',
  'Domestic',
];

export function AdminDrawer({
  open,
  adminEmail,
  packagesEmptyInDb = false,
  retiredCount = 0,
  seedingPackages = false,
  busyPkgId = null,
  inquiries,
  packages,
  bookings,
  onClose,
  onLogout,
  onSeedPackages,
  onCleanupRetiredPackages,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onUpdatePackage,
  onAddPackage,
  onDeletePackage,
  onUpdateBookingStatus,
  onViewPackageQuote,
}: AdminDrawerProps) {
  const [tab, setTab] = useState<'inquiries' | 'packages' | 'visas'>('inquiries');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InquiryStatus>('All');
  const [confirmCleanupRetired, setConfirmCleanupRetired] = useState(false);

  // Edit package state
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDestination, setDraftDestination] = useState('');
  const [draftCategory, setDraftCategory] = useState<Exclude<PackageCategory, 'All'>>('International');
  const [draftDuration, setDraftDuration] = useState('');
  const [draftPrice, setDraftPrice] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [draftHighlights, setDraftHighlights] = useState('');
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  // Add new package state
  const [addingPkg, setAddingPkg] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<PackageCategory, 'All'>>('International');
  const [newDuration, setNewDuration] = useState('5 Days / 4 Nights');
  const [newPrice, setNewPrice] = useState('');
  const [newNote, setNewNote] = useState('per person · land + transfers');
  const [newHighlights, setNewHighlights] = useState('');
  const [newError, setNewError] = useState('');

  // Smart WhatsApp reply composer state
  const [replyInquiryId, setReplyInquiryId] = useState<string | null>(null);
  const [replyLang, setReplyLang] = useState<ReplyLanguage>('en');
  const [replyDraft, setReplyDraft] = useState('');
  const [replyCopiedId, setReplyCopiedId] = useState<string | null>(null);

  function openReplyComposer(inq: CustomerInquiry) {
    if (replyInquiryId === inq.id) {
      setReplyInquiryId(null);
      return;
    }
    const detected = detectInquiryLanguage(`${inq.destination} ${inq.details}`);
    setReplyInquiryId(inq.id);
    setReplyLang(detected);
    setReplyDraft(buildSmartWhatsAppReply(inq, detected, packages));
  }

  function switchReplyLanguage(inq: CustomerInquiry, lang: ReplyLanguage) {
    setReplyLang(lang);
    setReplyDraft(buildSmartWhatsAppReply(inq, lang, packages));
  }

  async function copyReplyDraft(inqId: string) {
    try {
      await navigator.clipboard.writeText(replyDraft);
      setReplyCopiedId(inqId);
      window.setTimeout(() => {
        setReplyCopiedId((prev) => (prev === inqId ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API can fail in restricted frames; admin can still copy directly from textarea.
    }
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const stats = useMemo(() => {
    const newLeads = inquiries.filter((i) => i.status === 'New').length;
    const confirmed = inquiries.filter((i) => i.status === 'Confirmed').length;
    return {
      totalInquiries: inquiries.length,
      newLeads,
      confirmed,
      packages: packages.length,
      visaFiles: bookings.length,
    };
  }, [inquiries, packages, bookings]);

  const filteredInquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const matchesStatus = statusFilter === 'All' || inq.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        inq.id.toLowerCase().includes(q) ||
        inq.customerName.toLowerCase().includes(q) ||
        inq.serviceType.toLowerCase().includes(q) ||
        inq.destination.toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, statusFilter]);

  const handleExportCsv = () => {
    const csv = inquiriesToCsv(inquiries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'dreamy-destination-inquiries.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const beginEditPackage = (pkg: TourPackage) => {
    setAddingPkg(false);
    setEditingPkgId(pkg.id);
    setDraftTitle(pkg.title);
    setDraftDestination(pkg.destination);
    setDraftCategory(pkg.category);
    setDraftDuration(pkg.duration);
    setDraftPrice(String(pkg.priceINR));
    setDraftNote(pkg.priceNote);
    setDraftHighlights(pkg.highlights.join(', '));
  };

  const saveEditPackage = (pkg: TourPackage) => {
    const parsedPrice = Number(draftPrice.replace(/[^\d]/g, ''));
    if (!draftTitle.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) return;
    const parsedHighlights = draftHighlights
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);
    onUpdatePackage({
      ...pkg,
      title: draftTitle.trim(),
      destination: draftDestination.trim() || pkg.destination,
      category: draftCategory,
      duration: draftDuration.trim() || pkg.duration,
      priceINR: Math.round(parsedPrice),
      priceNote: draftNote.trim() || pkg.priceNote,
      highlights: parsedHighlights.length > 0 ? parsedHighlights : pkg.highlights,
    });
    setEditingPkgId(null);
    setSavedNoticeId(pkg.id);
    setTimeout(() => setSavedNoticeId(null), 2000);
  };

  const handleAddPackageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(newPrice.replace(/[^\d]/g, ''));
    if (!newTitle.trim() || !newDestination.trim()) {
      setNewError('Enter both package title and destination.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setNewError('Enter a valid price in INR.');
      return;
    }
    const accentCode = newDestination
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'TRP';
    const parsedHighlights = newHighlights
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);
    const created: TourPackage = {
      id: `pkg-${Date.now()}`,
      title: newTitle.trim(),
      destination: newDestination.trim(),
      category: newCategory,
      duration: newDuration.trim() || '5 Days / 4 Nights',
      priceINR: Math.round(parsedPrice),
      priceNote: newNote.trim() || 'per person · land + transfers',
      highlights:
        parsedHighlights.length > 0
          ? parsedHighlights
          : ['Handpicked Hotels', 'Guided Sightseeing', 'Airport Transfers'],
      accentCode,
      featured: false,
    };
    onAddPackage(created);
    setAddingPkg(false);
    setNewTitle('');
    setNewDestination('');
    setNewPrice('');
    setNewHighlights('');
    setNewError('');
    setSavedNoticeId(created.id);
    setTimeout(() => setSavedNoticeId(null), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B192C]/55"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl will-change-transform"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E7EF] bg-[#0B192C] px-6 py-5 text-white">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#E5C158]">
                  {BRAND.name} · Admin Panel
                </p>
                <h2
                  id="admin-drawer-title"
                  className="mt-1 font-display text-2xl font-medium tracking-tight text-white"
                >
                  Manage Inquiries, Packages & Visas
                </h2>
                {adminEmail && (
                  <p className="mt-1 truncate text-xs text-white/70">
                    Signed in as <span className="font-mono text-white/90">{adminEmail}</span>
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  aria-label="Log out of admin panel"
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/25 px-3 text-xs font-medium text-white/90 hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Log Out
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* KPI Summary Strip */}
            <div className="grid grid-cols-4 divide-x divide-[#E2E7EF] border-b border-[#E2E7EF] bg-[#F8F9FB] text-center">
              <div className="py-3">
                <p className="font-sans text-lg font-semibold tabular-nums text-[#0B192C]">
                  {stats.totalInquiries}
                </p>
                <p className="text-[11px] text-[#64748B]">Inquiries</p>
              </div>
              <div className="py-3">
                <p className="font-sans text-lg font-semibold tabular-nums text-[#A67B1F]">
                  {stats.newLeads}
                </p>
                <p className="text-[11px] text-[#64748B]">New Leads</p>
              </div>
              <div className="py-3">
                <p className="font-sans text-lg font-semibold tabular-nums text-[#0B192C]">
                  {stats.packages}
                </p>
                <p className="text-[11px] text-[#64748B]">Packages</p>
              </div>
              <div className="py-3">
                <p className="font-sans text-lg font-semibold tabular-nums text-[#0B192C]">
                  {stats.visaFiles}
                </p>
                <p className="text-[11px] text-[#64748B]">Visa Files</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-6 overflow-x-auto border-b border-[#E2E7EF] bg-white px-6">
              <button
                type="button"
                onClick={() => setTab('inquiries')}
                className={`relative py-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'inquiries' ? 'text-[#0B192C]' : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                Inquiries ({inquiries.length})
                {tab === 'inquiries' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('packages')}
                className={`relative py-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'packages' ? 'text-[#0B192C]' : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                Tour Packages ({packages.length})
                {tab === 'packages' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('visas')}
                className={`relative py-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'visas' ? 'text-[#0B192C]' : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                Visa Tracking ({bookings.length})
                {tab === 'visas' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]" />
                )}
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tab === 'inquiries' ? (
                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, phone, service, or ID..."
                        className="h-10 w-full rounded-md border border-[#CBD5E1] pl-9 pr-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      disabled={inquiries.length === 0}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 hover:border-[#C89B3C] disabled:opacity-50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Export CSV
                    </button>
                  </div>

                  {/* Status filter strip */}
                  <div className="mt-3 flex flex-nowrap gap-1 overflow-x-auto pb-1">
                    {STATUS_FILTERS.map((st) => {
                      const active = statusFilter === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`min-h-[30px] rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-[#0B192C] text-[#E5C158]'
                              : 'bg-[#F1F4F8] text-[#475569] hover:text-[#0B192C]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>

                  {filteredInquiries.length === 0 ? (
                    <p className="mt-12 text-center text-sm text-[#64748B]">
                      No inquiries match your filter.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {filteredInquiries.map((inq) => {
                        const isReplyOpen = replyInquiryId === inq.id;
                        const activeDraft = isReplyOpen
                          ? replyDraft
                          : buildSmartWhatsAppReply(
                              inq,
                              detectInquiryLanguage(`${inq.destination} ${inq.details}`),
                              packages
                            );
                        const waHref = buildWhatsAppHref(inq.phone, activeDraft);
                        return (
                          <article
                            key={inq.id}
                            className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <p className="font-mono text-xs font-semibold text-[#A67B1F]">
                                  {inq.id} · {inq.serviceType}
                                </p>
                                <h3 className="mt-0.5 text-sm font-semibold text-[#0B192C]">
                                  {inq.customerName} — {inq.destination}
                                </h3>
                                <p className="mt-0.5 text-xs text-[#64748B]">
                                  {inq.phone} · {inq.email}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <select
                                  aria-label={`Update status for ${inq.id}`}
                                  value={inq.status}
                                  onChange={(e) =>
                                    onUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                                  }
                                  className="h-8 rounded border border-[#CBD5E1] bg-white px-2 text-xs font-medium text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                                >
                                  {STATUS_OPTIONS.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => openReplyComposer(inq)}
                                  aria-label={`Prepare WhatsApp reply for ${inq.customerName}`}
                                  aria-expanded={isReplyOpen}
                                  title="Smart WhatsApp Reply"
                                  className={`inline-flex h-8 items-center gap-1.5 rounded border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                                    isReplyOpen
                                      ? 'border-[#0B192C] bg-[#0B192C] text-[#E5C158]'
                                      : 'border-[#C89B3C] bg-[#FBF6E9] text-[#0B192C] hover:bg-[#F5E9C8]'
                                  }`}
                                >
                                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  Reply
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteInquiry(inq.id)}
                                  aria-label={`Delete inquiry ${inq.id}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded border border-transparent text-[#64748B] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                            <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                              {inq.details}
                            </p>
                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E7EF] pt-2 text-[11px] text-[#64748B]">
                              <span>
                                Travel: {inq.travelDate} · {inq.travelers} pax
                              </span>
                              {inq.estimatedINR && (
                                <span className="font-sans font-semibold tabular-nums text-[#0B192C]">
                                  Est. {formatINR(inq.estimatedINR)}
                                </span>
                              )}
                            </div>

                            {isReplyOpen && (
                              <div className="mt-3 rounded-lg border border-[#C89B3C]/50 bg-white p-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-semibold text-[#0B192C]">
                                      Smart WhatsApp Reply
                                    </p>
                                    <p className="text-[11px] text-[#64748B]">
                                      Auto-prepared from your live rates &amp; visa checklist. Edit before sending if needed.
                                    </p>
                                  </div>
                                  <div className="inline-flex rounded border border-[#CBD5E1] bg-[#F8F9FB] p-0.5">
                                    {(['en', 'hinglish'] as ReplyLanguage[]).map((langOption) => {
                                      const active = replyLang === langOption;
                                      return (
                                        <button
                                          key={langOption}
                                          type="button"
                                          onClick={() => switchReplyLanguage(inq, langOption)}
                                          className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                            active
                                              ? 'bg-[#0B192C] text-[#E5C158]'
                                              : 'text-[#475569] hover:text-[#0B192C]'
                                          }`}
                                        >
                                          {langOption === 'en' ? 'English' : 'Hinglish'}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <textarea
                                  aria-label={`WhatsApp reply draft for ${inq.customerName}`}
                                  value={replyDraft}
                                  onChange={(e) => setReplyDraft(e.target.value)}
                                  rows={9}
                                  className="mt-2.5 w-full rounded-md border border-[#CBD5E1] bg-[#F8F9FB] p-2.5 text-xs leading-relaxed text-[#0B192C] focus:border-[#0B192C] focus:bg-white focus:outline-none"
                                />

                                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => void copyReplyDraft(inq.id)}
                                    className="inline-flex h-8 items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0B192C] hover:border-[#0B192C]"
                                  >
                                    {replyCopiedId === inq.id ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                                        Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                        Copy Message
                                      </>
                                    )}
                                  </button>

                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setReplyInquiryId(null)}
                                      className="inline-flex h-8 items-center rounded px-2.5 text-xs font-medium text-[#64748B] hover:text-[#0B192C]"
                                    >
                                      Close
                                    </button>
                                    <a
                                      href={waHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => {
                                        if (inq.status === 'New') {
                                          onUpdateInquiryStatus(inq.id, 'Contacted');
                                        }
                                      }}
                                      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0B192C] px-3.5 text-xs font-semibold text-[#E5C158] hover:bg-[#132945]"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                      Send on WhatsApp
                                    </a>
                                  </div>
                                </div>
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : tab === 'packages' ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#64748B]">
                      Changes sync live to the website across all devices and refreshes.
                      {retiredCount > 0 && (
                        <span className="ml-1 font-medium text-[#B91C1C]">
                          ({retiredCount} old packages still in database, already hidden from visitors.)
                        </span>
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {packagesEmptyInDb && onSeedPackages ? (
                        <button
                          type="button"
                          disabled={seedingPackages}
                          onClick={onSeedPackages}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#C89B3C] bg-[#FBF6E9] px-3 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 hover:bg-[#F5E9C8] disabled:opacity-60"
                        >
                          <Database className="h-3.5 w-3.5 text-[#A67B1F]" aria-hidden="true" />
                          {seedingPackages ? 'Saving…' : 'Sync Dubai & Thailand'}
                        </button>
                      ) : retiredCount > 0 && onCleanupRetiredPackages ? (
                        confirmCleanupRetired ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={seedingPackages}
                              onClick={() => {
                                setConfirmCleanupRetired(false);
                                onCleanupRetiredPackages();
                              }}
                              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#B91C1C] px-3 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#991B1B] disabled:opacity-60"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {seedingPackages ? 'Removing…' : `Confirm Remove (${retiredCount})`}
                            </button>
                            <button
                              type="button"
                              disabled={seedingPackages}
                              onClick={() => setConfirmCleanupRetired(false)}
                              className="inline-flex h-9 items-center rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#475569] hover:text-[#0B192C]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={seedingPackages}
                            onClick={() => setConfirmCleanupRetired(true)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 text-xs font-semibold text-[#B91C1C] whitespace-nowrap shrink-0 hover:bg-[#FEE2E2] disabled:opacity-60"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove {retiredCount} Old Packages
                          </button>
                        )
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPkgId(null);
                          setAddingPkg((prev) => !prev);
                          setNewError('');
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0B192C] px-3.5 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#142B47]"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                        {addingPkg ? 'Cancel' : 'Add Package'}
                      </button>
                    </div>
                  </div>

                  {addingPkg && (
                    <form
                      onSubmit={handleAddPackageSubmit}
                      className="space-y-3 rounded-lg border border-[#C89B3C]/60 bg-[#FBF6E9]/50 p-4"
                    >
                      <p className="text-xs font-semibold text-[#0B192C]">New Tour Package</p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="new-pkg-title"
                            className="mb-1 block text-[11px] font-medium text-[#475569]"
                          >
                            Package title
                          </label>
                          <input
                            id="new-pkg-title"
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="e.g. Dubai Bur Dubai 5N/6D"
                            className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-pkg-dest"
                            className="mb-1 block text-[11px] font-medium text-[#475569]"
                          >
                            Destination
                          </label>
                          <LocationAutocomplete
                            id="new-pkg-dest"
                            value={newDestination}
                            onChange={setNewDestination}
                            placeholder="Dubai, Thailand, Singapore, Bali..."
                            ariaLabel="Package destination"
                            variant="compact"
                          />
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor="new-pkg-cat"
                            className="mb-1 block text-[11px] font-medium text-[#475569]"
                          >
                            Category
                          </label>
                          <select
                            id="new-pkg-cat"
                            value={newCategory}
                            onChange={(e) =>
                              setNewCategory(e.target.value as Exclude<PackageCategory, 'All'>)
                            }
                            className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          >
                            {PKG_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="new-pkg-dur"
                            className="mb-1 block text-[11px] font-medium text-[#475569]"
                          >
                            Duration
                          </label>
                          <input
                            id="new-pkg-dur"
                            type="text"
                            value={newDuration}
                            onChange={(e) => setNewDuration(e.target.value)}
                            className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-pkg-price"
                            className="mb-1 block text-[11px] font-medium text-[#475569]"
                          >
                            Price (INR)
                          </label>
                          <input
                            id="new-pkg-price"
                            type="number"
                            min={1}
                            value={newPrice}
                            onChange={(e) => setNewPrice(e.target.value)}
                            placeholder="14999"
                            className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 font-sans text-xs tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="new-pkg-note"
                            className="mb-1 block text-[11px] font-medium text-[#475569]"
                          >
                            Price note
                          </label>
                          <input
                            id="new-pkg-note"
                            type="text"
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-pkg-hl"
                            className="mb-1 block text-[11px] font-medium text-[#475569]"
                          >
                            Highlights (comma-separated)
                          </label>
                          <input
                            id="new-pkg-hl"
                            type="text"
                            value={newHighlights}
                            onChange={(e) => setNewHighlights(e.target.value)}
                            placeholder="3-Star Resort, Breakfast, Airport Cab"
                            className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          />
                        </div>
                      </div>
                      {newError && (
                        <p className="text-xs text-[#B91C1C]" role="alert">
                          {newError}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#C89B3C] px-4 text-xs font-semibold text-[#0B192C] hover:bg-[#E5C158]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Publish Package
                      </button>
                    </form>
                  )}

                  {packages.map((pkg) => {
                    const isEditing = editingPkgId === pkg.id;
                    const justSaved = savedNoticeId === pkg.id;
                    return (
                      <article
                        key={pkg.id}
                        className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-4"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor={`pkg-title-${pkg.id}`}
                                  className="mb-1 block text-[11px] font-medium text-[#475569]"
                                >
                                  Package title
                                </label>
                                <input
                                  id={`pkg-title-${pkg.id}`}
                                  type="text"
                                  value={draftTitle}
                                  onChange={(e) => setDraftTitle(e.target.value)}
                                  className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor={`pkg-dest-${pkg.id}`}
                                  className="mb-1 block text-[11px] font-medium text-[#475569]"
                                >
                                  Destination
                                </label>
                                  <LocationAutocomplete
                                    id={`pkg-dest-${pkg.id}`}
                                    value={draftDestination}
                                    onChange={setDraftDestination}
                                    placeholder="Dubai, Thailand, Singapore, Bali..."
                                    ariaLabel="Edit package destination"
                                    variant="compact"
                                  />
                                </div>
                              </div>
                              <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                  <label
                                    htmlFor={`pkg-cat-${pkg.id}`}
                                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                                  >
                                    Category
                                  </label>
                                  <select
                                    id={`pkg-cat-${pkg.id}`}
                                    value={draftCategory}
                                    onChange={(e) =>
                                      setDraftCategory(
                                        e.target.value as Exclude<PackageCategory, 'All'>
                                      )
                                    }
                                    className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                                  >
                                    {PKG_CATEGORIES.map((c) => (
                                      <option key={c} value={c}>
                                        {c}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor={`pkg-dur-${pkg.id}`}
                                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                                  >
                                    Duration
                                  </label>
                                  <input
                                    id={`pkg-dur-${pkg.id}`}
                                    type="text"
                                    value={draftDuration}
                                    onChange={(e) => setDraftDuration(e.target.value)}
                                    className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label
                                    htmlFor={`pkg-price-${pkg.id}`}
                                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                                  >
                                    Price (INR)
                                  </label>
                                  <input
                                    id={`pkg-price-${pkg.id}`}
                                    type="number"
                                    min={1}
                                    value={draftPrice}
                                    onChange={(e) => setDraftPrice(e.target.value)}
                                    className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 font-sans text-xs tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                                  />
                                </div>
                              </div>
                              <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                  <label
                                    htmlFor={`pkg-note-${pkg.id}`}
                                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                                  >
                                    Price note
                                  </label>
                                  <input
                                    id={`pkg-note-${pkg.id}`}
                                    type="text"
                                    value={draftNote}
                                    onChange={(e) => setDraftNote(e.target.value)}
                                    className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label
                                    htmlFor={`pkg-hl-${pkg.id}`}
                                    className="mb-1 block text-[11px] font-medium text-[#475569]"
                                  >
                                    Highlights (comma-separated)
                                  </label>
                                  <input
                                    id={`pkg-hl-${pkg.id}`}
                                    type="text"
                                    value={draftHighlights}
                                    onChange={(e) => setDraftHighlights(e.target.value)}
                                    className="h-9 w-full rounded border border-[#CBD5E1] bg-white px-3 text-xs text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                                  />
                                </div>
                              </div>
                              <div className="flex items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={busyPkgId === pkg.id}
                                  onClick={() => saveEditPackage(pkg)}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0B192C] px-4 text-xs font-medium text-white hover:bg-[#142B47] disabled:opacity-60"
                                >
                                  <Check className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                                  {busyPkgId === pkg.id ? 'Saving…' : 'Save Changes'}
                                </button>
                                <button
                                  type="button"
                                  disabled={busyPkgId === pkg.id}
                                  onClick={() => setEditingPkgId(null)}
                                  className="inline-flex h-9 items-center rounded-md border border-[#CBD5E1] bg-white px-3.5 text-xs font-medium text-[#475569] hover:text-[#0B192C] disabled:opacity-60"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            (() => {
                              const detail = PACKAGE_DETAILS[pkg.id];
                              const normalized = normalizePackageDisplay(pkg, detail);
                              const { priceLabel } = getPackageCardPriceLabel(pkg, detail);
                              const isBusy = busyPkgId === pkg.id;
                              return (
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[11px] font-medium text-[#A67B1F]">
                                      {pkg.category} · {normalized.durationLabel}
                                    </p>
                                    <h3 className="mt-0.5 truncate text-sm font-semibold text-[#0B192C]">
                                      {normalized.title}
                                    </h3>
                                    <p className="mt-0.5 font-sans text-sm font-semibold tabular-nums text-[#0B192C]">
                                      {priceLabel}
                                      {justSaved && (
                                        <span className="ml-2 font-sans text-xs font-medium text-[#A67B1F]">
                                          Saved
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {detail && onViewPackageQuote && (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => onViewPackageQuote(pkg)}
                                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#C89B3C] bg-[#FBF6E9] px-3 text-xs font-semibold text-[#0B192C] hover:bg-[#F5E9C8] disabled:opacity-60"
                                      >
                                        <FileText className="h-3.5 w-3.5 text-[#A67B1F]" aria-hidden="true" />
                                        Quote / PDF
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => beginEditPackage(pkg)}
                                      className="inline-flex h-9 items-center rounded-md border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0B192C] hover:border-[#C89B3C] disabled:opacity-60"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => onDeletePackage(pkg.id)}
                                      aria-label={`Delete package ${normalized.title}`}
                                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-[#64748B] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C] disabled:opacity-60"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })()
                          )}
                        </article>
                      );
                    })}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-[#64748B]">
                    Update the stage of any visa file to reflect immediately in the live Tracker
                    section.
                  </p>
                  {bookings.map((file) => (
                    <article
                      key={file.trackingId}
                      className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-xs font-semibold text-[#A67B1F]">
                            {file.trackingId} · {file.countryName}
                          </p>
                          <h3 className="mt-0.5 text-sm font-semibold text-[#0B192C]">
                            {file.travelerName} — {file.visaLabel}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#64748B]">
                            Passport {file.passportNumber} · {file.travelers} pax · Dept{' '}
                            {file.travelDate}
                          </p>
                        </div>
                        <select
                          aria-label={`Update visa stage for ${file.trackingId}`}
                          value={file.status}
                          onChange={(e) =>
                            onUpdateBookingStatus(
                              file.trackingId,
                              e.target.value as VisaApplicationStatus
                            )
                          }
                          className="h-9 rounded border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        >
                          {VISA_STAGES.map((stage) => (
                            <option key={stage} value={stage}>
                              {stage}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-[#E2E7EF] pt-2 text-[11px] text-[#64748B]">
                        <span>{file.expectedDispatch}</span>
                        <span className="font-sans font-semibold tabular-nums text-[#0B192C]">
                          {formatINR(file.totalINR)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
