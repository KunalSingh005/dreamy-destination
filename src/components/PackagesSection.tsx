import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, FileText } from 'lucide-react';
import { PackageCategory, TourPackage } from '../data/visaData';
import { PACKAGE_DETAILS } from '../data/packageDetails';
import { filterPackages } from '../utils/bookingLogic';
import { getPackageCardPriceLabel, normalizePackageDisplay } from '../utils/packageQuote';
import { SafeImage } from './SafeImage';
import { EditorialReveal } from './EditorialReveal';

interface PackagesSectionProps {
  packages: TourPackage[];
  isAdmin?: boolean;
  onEnquirePackage: (pkg: TourPackage) => void;
  onViewDetails?: (pkg: TourPackage) => void;
}

const ALL_CATEGORIES: Exclude<PackageCategory, 'All'>[] = [
  'International',
  'Honeymoon',
  'Family & Group',
  'Domestic',
];
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PackagesSection({
  packages,
  isAdmin = false,
  onEnquirePackage,
  onViewDetails,
}: PackagesSectionProps) {
  const [category, setCategory] = useState<PackageCategory>('All');

  const availableCategories = useMemo<PackageCategory[]>(() => {
    const present = ALL_CATEGORIES.filter((cat) => packages.some((p) => p.category === cat));
    return ['All', ...present];
  }, [packages]);

  useEffect(() => {
    if (category !== 'All' && !availableCategories.includes(category)) {
      setCategory('All');
    }
  }, [availableCategories, category]);

  const visible = useMemo(() => filterPackages(packages, category), [packages, category]);
  const showFilterTabs = availableCategories.length > 2;
  const gridColsClass =
    visible.length <= 2
      ? 'mt-10 grid gap-6 md:grid-cols-2 lg:gap-8 max-w-[960px] mx-auto'
      : 'mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section id="packages" className="scroll-mt-16 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <EditorialReveal
          className={`flex flex-col gap-6 ${
            showFilterTabs ? 'lg:flex-row lg:items-end lg:justify-between' : 'items-center text-center'
          }`}
        >
          <div className={showFilterTabs ? 'max-w-lg' : 'max-w-2xl'}>
            <p
              className={`flex items-center gap-2.5 text-sm font-semibold text-[#A67B1F] ${
                showFilterTabs ? '' : 'justify-center'
              }`}
            >
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />
              <span>Featured Tour Packages</span>
              {!showFilterTabs && <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.65rem)] font-medium leading-[1.12] tracking-[-0.025em] text-[#0B192C]">
              Curated holiday packages with transparent starting fares.
            </h2>
          </div>

          {showFilterTabs && (
            <div
              role="group"
              aria-label="Filter tour packages"
              className="flex flex-nowrap items-center gap-1 overflow-x-auto rounded-md border border-[#E2E7EF] bg-[#F8F9FB] p-1"
            >
              {availableCategories.map((cat) => {
                const active = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`relative min-h-[36px] rounded px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      active ? 'text-white' : 'text-[#475569] hover:text-[#0B192C]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pkg-active-tab"
                        transition={{ type: 'spring', stiffness: 520, damping: 42 }}
                        className="absolute inset-0 rounded bg-[#0B192C]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          )}
        </EditorialReveal>

        {visible.length === 0 ? (
          <div className="mx-auto mt-10 max-w-xl rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] px-6 py-10 text-center">
            <p className="font-display text-xl font-medium text-[#0B192C]">
              No live tour packages right now
            </p>
            <p className="mt-2 text-sm text-[#475569]">
              Reach out on WhatsApp or via our inquiry form for a custom domestic or international
              itinerary.
            </p>
          </div>
        ) : (
          <motion.div
            key={`${category}-${visible.length}`}
            initial={{ opacity: 0.4, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: SMOOTH_EASE }}
            className={gridColsClass}
          >
            {visible.map((pkg) => {
              const detail = PACKAGE_DETAILS[pkg.id];
              const canViewQuote = Boolean(isAdmin && detail && onViewDetails);
              const normalized = normalizePackageDisplay(pkg, detail);
              const { priceLabel, priceNote } = getPackageCardPriceLabel(pkg, detail);
              const displayTitle = normalized.title;
              const displayDestination = normalized.destination;
              const displayHighlights = normalized.highlights;
              const displayDuration = normalized.durationLabel;

              return (
                <article
                  key={pkg.id}
                  className="card-elevate-hover group relative flex flex-col overflow-hidden rounded-lg border border-[#E2E7EF] bg-white transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#C89B3C]"
                >
                  {pkg.image ? (
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0B192C]">
                      <SafeImage
                        src={pkg.image}
                        alt={`${displayTitle} — ${displayDestination}`}
                        fallbackTitle={displayDestination}
                        className="h-full w-full transform-gpu object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B192C]/75 via-transparent to-transparent"
                      />
                      <p className="absolute bottom-3 left-4 text-xs font-medium text-[#E5C158]">
                        {pkg.category} · {displayDuration}
                      </p>
                    </div>
                  ) : (
                    <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden bg-[#0B192C] p-5 text-white">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 320 180"
                        fill="none"
                        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                      >
                        <circle cx="270" cy="30" r="90" stroke="#C89B3C" strokeWidth="1" />
                        <path d="M0 140 Q 160 65 320 120" stroke="#E5C158" strokeWidth="1.2" />
                      </svg>
                      <p className="relative text-xs font-medium text-[#E5C158]">
                        {pkg.category} · {displayDuration}
                      </p>
                      <div className="relative flex items-end justify-between gap-2">
                        <p className="font-display text-4xl font-medium tracking-tight text-white">
                          {pkg.accentCode}
                        </p>
                        <p className="text-right text-xs text-white/75">{displayDestination}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs text-[#64748B]">{displayDestination}</p>
                      <h3 className="mt-1 font-display text-xl font-medium tracking-tight text-[#0B192C]">
                        {displayTitle}
                      </h3>
                      <ul className="mt-4 space-y-1.5">
                        {displayHighlights.map((h) => (
                          <li key={h} className="flex items-center gap-2 text-sm text-[#475569]">
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[#C89B3C]"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 border-t border-[#F1F4F8] pt-5">
                      <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#64748B]">{priceNote}</p>
                          <p className="font-sans text-xl font-semibold tracking-tight tabular-nums text-[#0B192C]">
                            {priceLabel}
                          </p>
                        </div>
                        {!canViewQuote && (
                          <button
                            type="button"
                            onClick={() => onEnquirePackage(pkg)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0B192C] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-[background-color,transform] duration-150 hover:bg-[#142B47] active:scale-[0.98]"
                          >
                            <span>Enquire Now</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#E5C158] transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>

                      {canViewQuote && (
                        <div className="mt-3.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewDetails!(pkg)}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#C89B3C] bg-[#FBF6E9] px-3 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap transition-colors hover:bg-[#F5E9C8]"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#A67B1F]" aria-hidden="true" />
                            <span>View Itinerary</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onEnquirePackage(pkg)}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#0B192C] px-3 py-2 text-xs font-medium text-white whitespace-nowrap transition-[background-color,transform] duration-150 hover:bg-[#142B47] active:scale-[0.98]"
                          >
                            <span>Enquire Now</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#E5C158] transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#C89B3C] via-[#E5C158] to-[#A67B1F] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </article>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
