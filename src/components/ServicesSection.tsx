import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { BRAND, SERVICE_PILLARS, ServiceType } from '../data/visaData';
import { formatINR } from '../utils/bookingLogic';
import { SafeImage } from './SafeImage';
import { EditorialReveal } from './EditorialReveal';

interface ServicesSectionProps {
  onStartInquiry: (service: ServiceType, destinationId: string) => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ServicesSection({ onStartInquiry }: ServicesSectionProps) {
  const [activeId, setActiveId] = useState<string>(SERVICE_PILLARS[0].id);
  const activeService = SERVICE_PILLARS.find((s) => s.id === activeId) ?? SERVICE_PILLARS[0];

  // Preload service tab photos after initial paint so switching tabs is instantaneous
  useEffect(() => {
    const preload = () => {
      SERVICE_PILLARS.forEach((pillar) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = pillar.image;
      });
    };
    const timer = window.setTimeout(preload, 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section id="services" className="scroll-mt-16 bg-[#F8F9FB] py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <EditorialReveal className="grid gap-6 border-b border-[#E2E7EF] pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="flex items-center gap-2.5 text-sm font-semibold text-[#A67B1F]">
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />
              <span>About Us & Services</span>
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.025em] text-[#0B192C]">
              Every journey planned simply under one roof.
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[15px] leading-relaxed text-[#475569] sm:text-base">
              <strong className="font-semibold text-[#0B192C]">Dreamy Destination</strong> is a
              travel and visa consultancy in Delhi led by {BRAND.founder}, focused on delivering
              convenient, reliable, and personalized travel solutions—from first visa checklist to
              flight tickets, Eurail passes, airport pickups, and holiday stays.
            </p>
          </div>
        </EditorialReveal>

        <div
          role="tablist"
          aria-label="Dreamy Destination travel services"
          className="mt-8 flex flex-nowrap gap-5 overflow-x-auto border-b border-[#E2E7EF] pb-px sm:gap-7"
        >
          {SERVICE_PILLARS.map((pillar) => {
            const isActive = pillar.id === activeId;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                id={`tab-${pillar.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${pillar.id}`}
                onClick={() => setActiveId(pillar.id)}
                className={`relative flex min-h-[48px] items-center gap-1.5 pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive ? 'text-[#0B192C]' : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                <span className="font-mono text-xs tabular-nums text-[#C89B3C]">
                  {pillar.index}.
                </span>
                <span>{pillar.tabLabel}</span>
                {isActive && (
                  <motion.span
                    layoutId="service-tab-indicator"
                    transition={{ type: 'spring', stiffness: 520, damping: 42 }}
                    className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeService.id}
              role="tabpanel"
              id={`panel-${activeService.id}`}
              aria-labelledby={`tab-${activeService.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: SMOOTH_EASE }}
              className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12"
            >
              <div className="card-elevate-luxury group relative overflow-hidden rounded-lg bg-[#0B192C] lg:col-span-5">
                <SafeImage
                  src={activeService.image}
                  alt={activeService.imageAlt}
                  fallbackTitle={activeService.tabLabel}
                  priority
                  className="aspect-[4/3] h-full w-full transform-gpu object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B192C]/72 via-transparent to-transparent"
                />
                <p className="absolute bottom-4 left-5 font-mono text-xs font-medium text-[#E5C158]">
                  {activeService.index}. {activeService.tabLabel}
                </p>
              </div>

              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="text-sm text-[#64748B]">{activeService.subtitle}</p>
                  <h3 className="mt-2 font-display text-2xl font-medium leading-[1.2] tracking-[-0.02em] text-[#0B192C] sm:text-3xl">
                    {activeService.title}
                  </h3>
                  <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-[#475569]">
                    {activeService.description}
                  </p>

                  <ul className="mt-6 grid gap-x-6 gap-y-2.5 border-t border-[#E2E7EF] pt-6 sm:grid-cols-2 lg:grid-cols-3">
                    {activeService.subServices.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#0B192C]">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B3C]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-col gap-5 border-t border-[#E2E7EF] pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-baseline gap-7">
                    <div>
                      <p className="text-xs text-[#64748B]">Turnaround</p>
                      <p className="mt-0.5 font-sans text-sm font-semibold tabular-nums text-[#0B192C]">
                        {activeService.turnaround}
                      </p>
                    </div>
                    <div className="border-l border-[#E2E7EF] pl-7">
                      <p className="text-xs text-[#64748B]">{activeService.startingLabel}</p>
                      <p className="mt-0.5 font-sans text-sm font-semibold tabular-nums text-[#0B192C]">
                        {formatINR(activeService.startingPriceINR)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onStartInquiry(activeService.serviceType, activeService.defaultDestinationId)
                    }
                    className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#0B192C] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-[background-color,transform] duration-150 hover:bg-[#142B47] active:scale-[0.98]"
                  >
                    <span>{activeService.ctaLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#E5C158] transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
