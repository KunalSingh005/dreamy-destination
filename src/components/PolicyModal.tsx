import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, X } from 'lucide-react';
import { BRAND, FAQS, POLICY_CONTENT, PolicyKey } from '../data/visaData';

interface PolicyModalProps {
  activePolicy: PolicyKey | null;
  onClose: () => void;
  onSwitchPolicy: (policy: PolicyKey) => void;
}

const TABS: { key: PolicyKey; label: string }[] = [
  { key: 'privacy', label: 'Privacy' },
  { key: 'terms', label: 'Terms' },
  { key: 'cancellation', label: 'Refunds' },
  { key: 'disclaimer', label: 'Disclaimer' },
  { key: 'faqs', label: 'FAQs' },
];

export function PolicyModal({ activePolicy, onClose, onSwitchPolicy }: PolicyModalProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0]?.id ?? '');

  useEffect(() => {
    if (!activePolicy) return;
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
  }, [activePolicy, onClose]);

  const content = activePolicy ? POLICY_CONTENT[activePolicy] : null;

  return (
    <AnimatePresence>
      {activePolicy && content && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="policy-modal-title"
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
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl will-change-transform"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E7EF] px-6 py-5">
              <div>
                <p className="text-xs font-semibold text-[#A67B1F]">
                  {BRAND.name} · {content.updated}
                </p>
                <h2
                  id="policy-modal-title"
                  className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B192C]"
                >
                  {content.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close policy dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F4F8] hover:text-[#0B192C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-nowrap gap-1 overflow-x-auto border-b border-[#E2E7EF] bg-[#F8F9FB] px-6 py-2">
              {TABS.map((t) => {
                const active = t.key === activePolicy;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => onSwitchPolicy(t.key)}
                    className={`min-h-[34px] rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active ? 'bg-[#0B192C] text-[#E5C158]' : 'text-[#475569] hover:text-[#0B192C]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {activePolicy === 'faqs' ? (
                <div className="divide-y divide-[#E2E7EF]">
                  {FAQS.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div key={faq.id} className="py-3.5">
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#0B192C]"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#C89B3C] transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4 text-sm leading-relaxed text-[#475569]">
                  {content.paragraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E7EF] bg-[#F8F9FB] px-6 py-4 text-xs text-[#64748B]">
              <span>Questions? Call {BRAND.phoneDisplay}</span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-[#0B192C] px-4 py-2 font-medium text-white hover:bg-[#142B47]"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
