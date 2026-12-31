import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  FileText,
  Lock,
  LogOut,
  MessageCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND,
  CustomerInquiry,
  InquiryStatus,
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

interface AdminDrawerProps {
  open: boolean;
  adminEmail?: string | null;
  inquiries: CustomerInquiry[];
  packages: TourPackage[];
  bookings: VisaBooking[];
  onClose: () => void;
  onLogout: () => void;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => void;
  onDeleteInquiry: (id: string) => void;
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

export function AdminDrawer({
  open,
  adminEmail,
  inquiries,
  packages,
  bookings,
  onClose,
  onLogout,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onUpdateBookingStatus,
  onViewPackageQuote,
}: AdminDrawerProps) {
  const [tab, setTab] = useState<'inquiries' | 'packages' | 'visas'>('inquiries');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InquiryStatus>('All');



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
                  <div className="flex items-start gap-2.5 rounded-lg border border-[#C89B3C]/45 bg-[#FBF6E9]/70 px-3.5 py-3 text-xs text-[#0B192C]">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#A67B1F]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">Live Website Packages Locked</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#475569]">
                        Tour packages are managed only from the website code so accidental edits or
                        deletes from the Admin Panel never affect the live site. You can view and
                        share Quote / PDF brochures below.
                      </p>
                    </div>
                  </div>

                  {packages.map((pkg) => {
                    const detail = PACKAGE_DETAILS[pkg.id];
                    const normalized = normalizePackageDisplay(pkg, detail);
                    const { priceLabel } = getPackageCardPriceLabel(pkg, detail);
                    return (
                      <article
                        key={pkg.id}
                        className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-4"
                      >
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
                            </p>
                          </div>
                          {detail && onViewPackageQuote && (
                            <button
                              type="button"
                              onClick={() => onViewPackageQuote(pkg)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#C89B3C] bg-[#FBF6E9] px-3 text-xs font-semibold text-[#0B192C] hover:bg-[#F5E9C8]"
                            >
                              <FileText className="h-3.5 w-3.5 text-[#A67B1F]" aria-hidden="true" />
                              Quote / PDF
                            </button>
                          )}
                        </div>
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
