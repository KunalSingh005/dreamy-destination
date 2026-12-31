import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, MessageCircle, Minus, Plus, Users, X } from 'lucide-react';
import { BRAND, TourPackage } from '../data/visaData';
import { formatINR } from '../utils/bookingLogic';
import { buildWhatsAppHref } from '../utils/whatsappReply';
import {
  PROPOSAL_ADDONS,
  ProposalAddonId,
  SplitMode,
  TripProposalConfig,
  buildProposalShareUrl,
  buildProposalWhatsAppMessage,
  calculateTripProposal,
} from '../utils/smartTools';
import { BrandLogo } from './BrandLogo';

interface QuoteProposalModalProps {
  open: boolean;
  initialConfig: TripProposalConfig | null;
  packages: TourPackage[];
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function QuoteProposalModal({
  open,
  initialConfig,
  packages,
  onClose,
  onNotify,
}: QuoteProposalModalProps) {
  const [config, setConfig] = useState<TripProposalConfig | null>(initialConfig);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setConfig(initialConfig);
  }, [initialConfig]);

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

  const breakdown = useMemo(
    () => (config ? calculateTripProposal(config, packages) : null),
    [config, packages]
  );

  const shareUrl = useMemo(() => {
    if (!config || typeof window === 'undefined') return '';
    return buildProposalShareUrl(window.location.origin, config);
  }, [config]);

  const waHref = useMemo(() => {
    if (!config || !breakdown) return '#';
    return buildWhatsAppHref(
      BRAND.whatsappNumber,
      buildProposalWhatsAppMessage(config, breakdown, shareUrl || undefined)
    );
  }, [config, breakdown, shareUrl]);

  function toggleAddon(id: ProposalAddonId) {
    setConfig((prev) =>
      prev
        ? {
            ...prev,
            addons: prev.addons.includes(id)
              ? prev.addons.filter((a) => a !== id)
              : [...prev.addons, id],
          }
        : prev
    );
  }

  async function handleCopy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onNotify('Personal quote link copied.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy the URL from your browser address bar.');
    }
  }

  return (
    <AnimatePresence>
      {open && config && breakdown && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="proposal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B192C]/65"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 bg-[#0B192C] px-6 py-5 text-white">
              <div className="min-w-0">
                <BrandLogo variant="dark" size="sm" />
                <p className="mt-3 text-xs font-medium text-[#E5C158]">
                  Personal Interactive Trip Proposal
                </p>
                <h2
                  id="proposal-modal-title"
                  className="mt-0.5 font-display text-2xl font-medium tracking-tight text-white"
                >
                  {breakdown.title}
                </h2>
                <p className="mt-1 text-xs text-white/70">
                  {breakdown.destination} · {breakdown.duration}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close trip proposal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 text-[#0B192C]">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E7EF] pb-5">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                    <Users className="h-3.5 w-3.5 text-[#A67B1F]" aria-hidden="true" />
                    <span>
                      {config.adults} {config.adults === 1 ? 'Adult' : 'Adults'}
                      {config.children > 0
                        ? `, ${config.children} ${config.children === 1 ? 'Child' : 'Children'}`
                        : ''}{' '}
                      · {config.rooms} {config.rooms === 1 ? 'Room' : 'Rooms'}
                    </span>
                  </p>
                  <p className="mt-1 font-sans text-3xl font-semibold tabular-nums text-[#0B192C]">
                    {formatINR(breakdown.perShareINR)}{' '}
                    <span className="text-sm font-normal text-[#64748B]">
                      {breakdown.shareLabel.toLowerCase()}
                    </span>
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#64748B]">Estimated Group Total</p>
                  <p className="font-sans text-lg font-semibold tabular-nums text-[#A67B1F]">
                    {formatINR(breakdown.groupTotalINR)}
                  </p>
                </div>
              </div>

              {/* Interactive Adjustments */}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-[#475569]">Adjust Adults</p>
                  <div className="mt-1.5 flex h-10 items-center justify-between rounded-md border border-[#CBD5E1] px-2">
                    <button
                      type="button"
                      aria-label="Decrease proposal adults"
                      onClick={() =>
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const nextAdults = Math.max(1, prev.adults - 1);
                          const minRooms = Math.max(1, Math.ceil(nextAdults / 3));
                          return {
                            ...prev,
                            adults: nextAdults,
                            rooms: Math.max(minRooms, prev.rooms),
                          };
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="text-sm font-semibold tabular-nums">{config.adults}</span>
                    <button
                      type="button"
                      aria-label="Increase proposal adults"
                      onClick={() =>
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const nextAdults = Math.min(16, prev.adults + 1);
                          const minRooms = Math.max(1, Math.ceil(nextAdults / 3));
                          return {
                            ...prev,
                            adults: nextAdults,
                            rooms: Math.max(minRooms, prev.rooms),
                          };
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#475569]">View Cost Split</p>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'person', label: 'Person' },
                        { id: 'couple', label: 'Couple' },
                        { id: 'room', label: 'Room' },
                      ] as { id: SplitMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setConfig((prev) => (prev ? { ...prev, splitMode: m.id } : prev))}
                        className={`h-10 rounded-md border text-xs font-semibold transition-colors ${
                          config.splitMode === m.id
                            ? 'border-[#0B192C] bg-[#0B192C] text-[#E5C158]'
                            : 'border-[#E2E7EF] bg-[#F8F9FB] text-[#475569] hover:border-[#C89B3C]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#475569]">Toggle Optional Add-ons</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {PROPOSAL_ADDONS.map((addon) => {
                    const active = config.addons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-[#C89B3C] bg-[#FBF6E9] text-[#0B192C]'
                            : 'border-[#E2E7EF] bg-white text-[#475569] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <span className="font-semibold">{addon.label}</span>
                        <span className="tabular-nums text-[#A67B1F]">
                          +{formatINR(addon.estimateINR)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 border-t border-[#E2E7EF] pt-5">
                <p className="text-xs font-semibold text-[#0B192C]">Payment Milestone Schedule</p>
                <div className="mt-3 divide-y divide-[#F1F4F8] text-xs">
                  {breakdown.milestones.map((m) => (
                    <div key={m.label} className="flex items-center justify-between py-2">
                      <div>
                        <p className="font-semibold text-[#0B192C]">
                          {m.label} ({m.percent}%)
                        </p>
                        <p className="text-[11px] text-[#64748B]">{m.timing}</p>
                      </div>
                      <span className="font-sans text-sm font-semibold tabular-nums text-[#0B192C]">
                        {formatINR(m.amountINR)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-[11px] leading-relaxed text-[#64748B]">
                Indicative estimate only (excl. GST / TCS as applicable). Final B2B availability,
                room category, and airline fares are locked upon confirmation with{' '}
                {BRAND.name} ({BRAND.phoneDisplay}).
              </p>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E7EF] bg-[#F8F9FB] px-6 py-4">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0B192C] hover:border-[#0B192C]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Share Link
                  </>
                )}
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-md bg-[#0B192C] px-5 text-xs font-semibold text-[#E5C158] hover:bg-[#142B47] sm:flex-none"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Lock This Deal on WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
