import { LocationScope, TRAVEL_LOCATIONS, TravelLocation } from '../data/locations';

export interface LocationSearchOptions {
  scope?: 'All' | LocationScope;
  visaOnly?: boolean;
  limit?: number;
}

function scoreLocation(loc: TravelLocation, q: string): number {
  const code = loc.code.toLowerCase();
  const label = loc.label.toLowerCase();
  const sublabel = loc.sublabel.toLowerCase();
  const aliases = loc.aliases.map((a) => a.toLowerCase());
  const isShort = q.length <= 3;

  let score = 0;

  // Tier 1: exact IATA / state / country code or exact label match
  if (code === q) score = 150;
  else if (label === q) score = 145;
  // Tier 2: direct label or code prefix (e.g. PUN -> Punjab & Pune, DEL -> Delhi)
  else if (label.startsWith(q)) score = 125;
  else if (code.startsWith(q)) score = 118;
  // Tier 3: word-boundary prefix inside label (e.g. "goa" in "North Goa")
  else if (label.split(/[^a-z0-9]+/).some((w) => w && w.startsWith(q))) score = 108;
  // Tier 4: exact alias match (e.g. airport/state short codes)
  else if (aliases.includes(q)) score = 95;
  // Longer queries (4+ chars) also match alias prefixes, substrings, and sublabels.
  // Short 1-3 char codes (e.g. PUN, DEL) skip noisy matches like Punakha/Cherrapunji/Maharashtra.
  else if (!isShort) {
    if (aliases.some((a) => a.startsWith(q))) score = 80;
    else if (label.includes(q)) score = 68;
    else if (aliases.some((a) => a.includes(q))) score = 56;
    else if (sublabel.includes(q)) score = 44;
  }

  if (score === 0) return 0;

  // Gentle tie-breaker boosts kept smaller than tier gaps so boosts never jump tiers
  if (loc.popular) score += 3;
  if (loc.kind === 'State' || loc.kind === 'Country') score += 2;
  if (loc.kind === 'Airport') score += 1;

  return score;
}

export function searchLocations(
  rawQuery: string,
  options: LocationSearchOptions = {}
): TravelLocation[] {
  const { scope = 'All', visaOnly = false, limit = 8 } = options;
  const q = rawQuery.trim().toLowerCase();

  const pool = TRAVEL_LOCATIONS.filter((loc) => {
    if (scope !== 'All' && loc.scope !== scope) return false;
    if (visaOnly && !loc.countryVisaId) return false;
    return true;
  });

  if (!q) {
    // Empty query: show balanced curated mix of popular Domestic & International picks
    const popular = pool.filter((l) => l.popular);
    const list = popular.length > 0 ? popular : pool;
    return list.slice(0, limit);
  }

  const scored: Array<{ loc: TravelLocation; score: number }> = [];
  const seenLabels = new Set<string>();

  for (const loc of pool) {
    const score = scoreLocation(loc, q);
    if (score > 0) {
      scored.push({ loc, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.loc.label.localeCompare(b.loc.label);
  });

  const results: TravelLocation[] = [];
  for (const entry of scored) {
    const key = entry.loc.label.toLowerCase();
    if (seenLabels.has(key)) continue;
    seenLabels.add(key);
    results.push(entry.loc);
    if (results.length >= limit) break;
  }

  return results;
}

export function findLocationByLabelOrId(value: string): TravelLocation | undefined {
  const cleaned = value.trim().toLowerCase();
  if (!cleaned) return undefined;
  return TRAVEL_LOCATIONS.find(
    (loc) =>
      loc.id.toLowerCase() === cleaned ||
      loc.label.toLowerCase() === cleaned ||
      loc.countryVisaId?.toLowerCase() === cleaned
  );
}
