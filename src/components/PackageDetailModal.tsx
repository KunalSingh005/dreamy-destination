import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Clock,
  Download,
  FileText,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { BRAND, TourPackage } from '../data/visaData';
import { PackageDetailInfo } from '../data/packageDetails';
import { SafeImage } from './SafeImage';
import { buildWhatsAppHref } from '../utils/whatsappReply';
import {
  buildPackageWhatsAppMessage,
  getPackagePricingDisplay,
  normalizePackageDisplay,
} from '../utils/packageQuote';
import { generatePackageQuotePdf } from '../utils/packagePdf';

interface PackageDetailModalProps {
  pkg: TourPackage | null;
  detail: PackageDetailInfo | null;
  onClose: () => void;
  onEnquire: (pkg: TourPackage) => void;
}

type DetailTab = 'itinerary' | 'schedule' | 'terms';

const MODE_STYLES: Record<string, string> = {
  Private: 'border-[#C5D6EC] bg-[#E8F0FA] text-[#0B192C]',
  SIC: 'border-[#EBD6A3] bg-[#FBF6E9] text-[#7C5B12]',
  Entry: 'border-[#BCE3C9] bg-[#ECF7F0] text-[#166534]',
  Leisure: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
};

export function PackageDetailModal({
  pkg,
  detail,
  onClose,
  onEnquire,
}: PackageDetailModalProps) {
  const [tab, setTab] = useState<DetailTab>('itinerary');
  const [pdfState, setPdfState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const isOpen = Boolean(pkg && detail);

  useEffect(() => {
    if (!isOpen) return;
    setTab('itinerary');
    setPdfState('idle');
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
  }, [isOpen, onClose]);

  const normalized = pkg && detail ? normalizePackageDisplay(pkg, detail) : null;
  const pricing = pkg && detail ? getPackagePricingDisplay(pkg, detail) : null;

  const waHref =
    pkg && detail
      ? buildWhatsAppHref(BRAND.whatsappNumber, buildPackageWhatsAppMessage(pkg, detail))
      : '#';

  const handleDownloadPdf = async () => {
    if (!pkg || !detail || pdfState === 'loading') return;
    setPdfState('loading');
    try {
      await generatePackageQuotePdf(pkg, detail);
      setPdfState('done');
      window.setTimeout(() => setPdfState('idle'), 2800);
    } catch {
      setPdfState('error');
      window.setTimeout(() => setPdfState('idle'), 3000);
    }
  };

  return (
    <AnimatePresence>
      {pkg && detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pkg-detail-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0B192C]/70 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#C89B3C]/40 bg-white shadow-2xl"
          >
            {/* Navy Hero Header */}
            <div className="relative shrink-0 overflow-hidden border-b-[3px] border-[#C89B3C] bg-[#0B192C] px-5 py-4 text-white sm:px-7 sm:py-5">
              {pkg.image && (
                <>
                  <SafeImage
                    src={pkg.image}
                    alt={normalized?.title || pkg.title}
                    fallbackTitle={normalized?.destination || pkg.destination}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B192C]/95 via-[#0B192C]/85 to-[#0B192C]/65"
                  />
                </>
              )}

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#E5C158]">
                    {detail.refCode} · {detail.durationLabel}
                  </p>
                  <h2
                    id="pkg-detail-title"
                    className="mt-1 font-display text-2xl font-medium tracking-tight text-white sm:text-[1.75rem]"
                  >
                    {normalized?.title || pkg.title}
                  </h2>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/85">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                      {detail.hotelLocation}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                      {detail.travelWindow}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                      {detail.paxLabel}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close package itinerary"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/20 bg-[#0B192C]/70 text-white hover:border-[#E5C158] hover:text-[#E5C158]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {pricing && (
                <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5C158]/35 bg-[#0B192C]/70 px-4 py-2.5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E5C158]">
                      {detail.priceHeaderLabel || 'Package Price (Excl. GST)'}
                    </p>
                    <p className="text-xs text-white/80">{detail.taxNote}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-sans text-xl font-semibold tabular-nums text-white">
                      {pricing.perPersonLabel}{' '}
                      <span className="text-xs font-normal text-white/75">/ person</span>
                    </p>
                    <p className="text-[11px] font-medium text-[#E5C158]">
                      {pricing.groupTotalText}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex shrink-0 flex-nowrap items-center gap-1 overflow-x-auto border-b border-[#E2E7EF] bg-[#F8F9FB] px-5 py-2 sm:px-7">
              {(
                [
                  { id: 'itinerary', label: 'Day-Wise Itinerary', icon: Calendar },
                  { id: 'schedule', label: 'Schedule & Inclusions', icon: FileText },
                  { id: 'terms', label: 'Terms & Guest Guide', icon: ShieldAlert },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#0B192C] text-[#E5C158]'
                        : 'text-[#475569] hover:bg-white hover:text-[#0B192C]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
              {tab === 'itinerary' && (
                <div className="space-y-4">
                  {/* Hotel Card */}
                  <div className="rounded-lg border border-[#EBDAB4] bg-[#FBF6EA] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <Building2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#A67B1F]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#0B192C]">
                            {detail.hotelName}{' '}
                            <span className="ml-1 rounded bg-[#0B192C] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#E5C158]">
                              {detail.hotelStars}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            {detail.stayNightsLabel} · {detail.mealPlan}
                          </p>
                        </div>
                      </div>
                      <div className="text-xs text-[#475569] sm:text-right">
                        <p className="font-medium text-[#0B192C]">{detail.roomConfig}</p>
                        <p className="text-[11px]">{detail.checkInOut}</p>
                      </div>
                    </div>
                    <p className="mt-2 border-t border-[#EBDAB4] pt-2 text-[11px] text-[#526072]">
                      <strong className="text-[#0B192C]">
                        {detail.localTaxLabel || 'Tourism Dirham'}:
                      </strong>{' '}
                      {detail.tourismDirhamNote}
                    </p>
                  </div>

                  {/* Optional Flight Details Card */}
                  {detail.flights && detail.flights.length > 0 && (
                    <div className="overflow-hidden rounded-lg border border-[#C5D6EC] bg-[#F4F8FD]">
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0B192C] px-4 py-2 text-white">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E5C158]">
                          <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                          Flight Details · {detail.flights[0].airline}
                        </p>
                        <p className="text-[11px] text-white/75">
                          Subject to airline schedule changes
                        </p>
                      </div>
                      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:divide-x sm:divide-[#C5D6EC]">
                        {detail.flights.map((f) => (
                          <div key={f.flightNumber} className="sm:px-3 first:sm:pl-0 last:sm:pr-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A67B1F]">
                              {f.label}
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-[#0B192C]">
                              {f.airline} {f.flightNumber}{' '}
                              <span className="font-normal text-[#475569]">· {f.dateLabel}</span>
                            </p>
                            <p className="mt-1 text-xs text-[#475569]">
                              {f.fromLabel} → {f.toLabel}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Day-by-Day Cards */}
                  <div className="space-y-3">
                    {detail.days.map((day) => (
                      <article
                        key={day.dayNumber}
                        className="rounded-lg border border-[#E2E7EF] border-l-[3px] border-l-[#C89B3C] bg-white p-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-base font-medium text-[#0B192C]">
                            Day {day.dayNumber} — {day.dayTitle}
                          </h3>
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#A67B1F]">
                            {day.dateLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                          {day.summary}
                        </p>
                        {day.stops && day.stops.length > 0 && (
                          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                            {day.stops.map((stop) => (
                              <div
                                key={stop.name}
                                className="rounded border border-[#E2E7EF] bg-[#F8F9FB] px-2.5 py-1.5"
                              >
                                <p className="text-[11px] font-semibold text-[#0B192C]">
                                  {stop.name}
                                </p>
                                <p className="text-[10px] text-[#64748B]">{stop.type}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {day.note && (
                          <p className="mt-2 text-[11px] italic text-[#64748B]">{day.note}</p>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'schedule' && (
                <div className="space-y-5">
                  <div className="overflow-hidden rounded-lg border border-[#E2E7EF]">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                        <thead className="bg-[#0B192C] text-[10px] uppercase tracking-wider text-[#E5C158]">
                          <tr>
                            <th className="px-3.5 py-2.5">Day</th>
                            <th className="px-3.5 py-2.5">Service / Experience</th>
                            <th className="px-3.5 py-2.5">Mode &amp; Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E7EF]">
                          {detail.days.flatMap((day) =>
                            day.services.map((svc, idx) => (
                              <tr
                                key={`${day.dayNumber}-${svc.service}`}
                                className={day.dayNumber % 2 === 0 ? 'bg-[#F8F9FB]' : 'bg-white'}
                              >
                                <td className="px-3.5 py-2.5 align-top whitespace-nowrap">
                                  {idx === 0 && (
                                    <>
                                      <p className="font-semibold text-[#0B192C]">
                                        Day {day.dayNumber}
                                      </p>
                                      <p className="text-[10px] text-[#64748B]">{day.dateLabel}</p>
                                    </>
                                  )}
                                </td>
                                <td className="px-3.5 py-2.5 align-top">
                                  <p className="font-semibold text-[#0B192C]">{svc.service}</p>
                                  <p className="text-[11px] text-[#64748B]">{svc.detail}</p>
                                </td>
                                <td className="px-3.5 py-2.5 align-top">
                                  <span
                                    className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                      MODE_STYLES[svc.mode] ?? MODE_STYLES.Leisure
                                    }`}
                                  >
                                    {svc.modeLabel}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-[#E2E7EF] border-t-[3px] border-t-[#15803D] bg-white p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#166534]">
                        Included in Package
                      </h3>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[#475569]">
                        {detail.inclusions.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg border border-[#E2E7EF] border-t-[3px] border-t-[#C89B3C] bg-white p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#A67B1F]">
                        Excluded / Payable Extra
                      </h3>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[#475569]">
                        {detail.exclusions.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <X
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C89B3C]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {detail.returnNote && (
                    <div className="rounded-lg border border-[#EBDAB4] bg-[#FBF6EA] px-4 py-3 text-xs text-[#475569]">
                      <strong className="text-[#0B192C]">Important Transfer Note: </strong>
                      {detail.returnNote}
                    </div>
                  )}
                </div>
              )}

              {tab === 'terms' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B192C]">
                      Terms &amp; Conditions
                    </h3>
                    <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                      {detail.terms.map((t) => (
                        <div
                          key={t.title}
                          className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-3"
                        >
                          <p className="text-xs font-semibold text-[#0B192C]">{t.title}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#526072]">
                            {t.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B192C]">
                      Important Guest Guidelines
                    </h3>
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                      {detail.guestGuides.map((g) => (
                        <div
                          key={g.title}
                          className="rounded-lg border border-[#E2E7EF] bg-white p-3.5"
                        >
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B192C]">
                            <Clock className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
                            {g.title}
                          </p>
                          <ul className="mt-2 space-y-1 pl-4 text-[11px] leading-relaxed text-[#526072] list-disc">
                            {g.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-t-[3px] border-[#C89B3C] bg-[#0B192C] px-4 py-3.5 text-white">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#E5C158]">
                        {detail.helplineLabel || '24/7 On-Tour Emergency Helpline'}
                      </p>
                      <p className="mt-0.5 font-display text-lg font-medium text-white">
                        Call / WhatsApp: {detail.helplineUAE}
                      </p>
                    </div>
                    <a
                      href={`tel:${detail.helplineUAE.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E5C158]/50 px-3 py-1.5 text-xs font-medium text-[#E5C158] hover:bg-white/10"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {detail.helplineButtonLabel || 'Call Support Desk'}
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex shrink-0 flex-col gap-2.5 border-t border-[#E2E7EF] bg-[#F8F9FB] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p className="text-[11px] text-[#64748B]">
                {detail.footerNote || 'Rates & rooms subject to availability at confirmation.'}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={pdfState === 'loading'}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-70 sm:px-3.5 ${
                    pdfState === 'done'
                      ? 'border-[#15803D] bg-[#ECF7F0] text-[#166534]'
                      : pdfState === 'error'
                        ? 'border-red-300 bg-red-50 text-red-700'
                        : 'border-[#C5D0DF] bg-white text-[#0B192C] hover:border-[#0B192C]'
                  }`}
                >
                  {pdfState === 'loading' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B192C]" aria-hidden="true" />
                  ) : pdfState === 'done' ? (
                    <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Download className="h-3.5 w-3.5 text-[#0B192C]" aria-hidden="true" />
                  )}
                  <span className="whitespace-nowrap">
                    {pdfState === 'loading'
                      ? 'Preparing PDF...'
                      : pdfState === 'done'
                        ? 'PDF Downloaded'
                        : pdfState === 'error'
                          ? 'Retry PDF'
                          : 'Download PDF'}
                  </span>
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-[#C89B3C] bg-[#FBF6E9] px-3 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap hover:bg-[#F5E9C8] sm:px-3.5"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#A67B1F]" aria-hidden="true" />
                  WhatsApp Quote
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const selected = pkg;
                    onClose();
                    onEnquire(selected);
                  }}
                  className="col-span-2 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#142B47] sm:col-span-1"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
