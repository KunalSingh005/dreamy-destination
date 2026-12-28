import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Globe2, MapPin, Plane, Search, X } from 'lucide-react';
import { LocationScope, TravelLocation } from '../data/locations';
import { searchLocations } from '../utils/locationSearch';

interface LocationAutocompleteProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSelect?: (location: TravelLocation) => void;
  placeholder?: string;
  ariaLabel?: string;
  scope?: 'All' | LocationScope;
  visaOnly?: boolean;
  limit?: number;
  variant?: 'default' | 'search' | 'compact';
  className?: string;
  allowClear?: boolean;
  showIcon?: boolean;
}

function getKindIcon(loc: TravelLocation) {
  if (loc.kind === 'Airport') return Plane;
  if (loc.scope === 'International') return Globe2;
  return MapPin;
}

export function LocationAutocomplete({
  id,
  value,
  onChange,
  onSelect,
  placeholder = 'Type city, state, country or code (e.g. DEL, PUN, DXB)',
  ariaLabel,
  scope = 'All',
  visaOnly = false,
  limit = 8,
  variant = 'default',
  className = '',
  allowClear = true,
  showIcon = true,
}: LocationAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const suggestions = useMemo(
    () => searchLocations(value, { scope, visaOnly, limit }),
    [value, scope, visaOnly, limit]
  );

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const handleChoose = (loc: TravelLocation) => {
    onChange(loc.label);
    onSelect?.(loc);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else if (suggestions.length > 0) {
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open && suggestions.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter' && open && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      handleChoose(suggestions[activeIndex]);
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const inputHeight =
    variant === 'compact' ? 'h-9 text-xs' : 'h-11 text-sm';
  const leftPad = showIcon ? 'pl-9' : 'pl-3.5';
  const rightPad = allowClear && value ? 'pr-8' : 'pr-3.5';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {showIcon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
        >
          {variant === 'search' ? (
            <Search className="h-4 w-4" />
          ) : (
            <MapPin className="h-4 w-4 text-[#C89B3C]" />
          )}
        </span>
      )}

      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open && suggestions.length > 0}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
        }
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
        className={`${inputHeight} ${leftPad} ${rightPad} w-full rounded-md border border-[#CBD5E1] bg-white font-medium text-[#0B192C] placeholder:font-normal placeholder:text-[#94A3B8] transition-colors hover:border-[#C89B3C] focus:border-[#0B192C] focus:outline-none`}
      />

      {allowClear && value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            setActiveIndex(-1);
            setOpen(true);
            inputRef.current?.focus();
          }}
          aria-label="Clear location"
          className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[#64748B] hover:bg-[#F1F4F8] hover:text-[#0B192C]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Suggested locations"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-72 min-w-0 sm:min-w-[260px] overflow-y-auto rounded-lg border border-[#E2E7EF] bg-white py-1.5 shadow-[0_18px_45px_-18px_rgba(11,25,44,0.32)]"
        >
          {suggestions.length === 0 ? (
            <p className="px-3.5 py-3 text-xs text-[#64748B]">
              No preset match for “{value}” — you can still use it as a custom destination.
            </p>
          ) : (
            <>
              <p className="px-3.5 pb-1.5 pt-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A67B1F]">
                {value.trim()
                  ? `Suggestions for “${value.trim()}”`
                  : visaOnly
                  ? 'Popular Visa Destinations'
                  : 'Popular Domestic & International'}
              </p>
              {suggestions.map((loc, idx) => {
                const Icon = getKindIcon(loc);
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={loc.id}
                    id={`${listboxId}-opt-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleChoose(loc);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                      isActive ? 'bg-[#FBF6E9]' : 'hover:bg-[#F8F9FB]'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                          loc.scope === 'Domestic'
                            ? 'border-[#C89B3C]/35 bg-[#FBF6E9] text-[#A67B1F]'
                            : 'border-[#E2E7EF] bg-[#F8F9FB] text-[#0B192C]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0B192C]">
                          {loc.label}
                        </p>
                        <p className="truncate text-[11px] text-[#64748B]">
                          {loc.scope} · {loc.sublabel}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded border border-[#E2E7EF] bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B192C]">
                      {loc.code}
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
