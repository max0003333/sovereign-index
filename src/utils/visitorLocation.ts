import { ComputedCountry, CountryRecord } from '../types';

export type LocationDetectionSource = 'manual' | 'ip' | 'timezone' | 'locale' | 'fallback';

export interface VisitorLocationState {
  iso3: string;
  source: LocationDetectionSource;
}

const STORAGE_ISO_KEY = 'sovereign_visitor_iso3';
const STORAGE_MANUAL_KEY = 'sovereign_visitor_is_manual';

// Comprehensive IANA Timezone -> ISO3 mapping for instant offline-capable detection
const TIMEZONE_TO_ISO3: Record<string, string> = {
  // India & South Asia
  'Asia/Kolkata': 'IND',
  'Asia/Calcutta': 'IND',
  'Asia/Karachi': 'PAK',
  'Asia/Dhaka': 'BGD',
  'Asia/Colombo': 'LKA',
  'Asia/Kathmandu': 'NPL',
  'Asia/Thimphu': 'BTN',
  'Asia/Kabul': 'AFG',
  'Indian/Maldives': 'MDV',

  // United States & Canada
  'America/New_York': 'USA',
  'America/Chicago': 'USA',
  'America/Denver': 'USA',
  'America/Los_Angeles': 'USA',
  'America/Phoenix': 'USA',
  'America/Anchorage': 'USA',
  'America/Detroit': 'USA',
  'America/Indiana/Indianapolis': 'USA',
  'Pacific/Honolulu': 'USA',
  'US/Eastern': 'USA',
  'US/Central': 'USA',
  'US/Mountain': 'USA',
  'US/Pacific': 'USA',
  'America/Toronto': 'CAN',
  'America/Vancouver': 'CAN',
  'America/Edmonton': 'CAN',
  'America/Winnipeg': 'CAN',
  'America/Halifax': 'CAN',
  'America/Montreal': 'CAN',
  'America/St_Johns': 'CAN',

  // Latin America & Caribbean
  'America/Mexico_City': 'MEX',
  'America/Monterrey': 'MEX',
  'America/Tijuana': 'MEX',
  'America/Cancun': 'MEX',
  'America/Sao_Paulo': 'BRA',
  'America/Manaus': 'BRA',
  'America/Fortaleza': 'BRA',
  'America/Recife': 'BRA',
  'America/Argentina/Buenos_Aires': 'ARG',
  'America/Buenos_Aires': 'ARG',
  'America/Santiago': 'CHL',
  'America/Bogota': 'COL',
  'America/Lima': 'PER',
  'America/Caracas': 'VEN',
  'America/Guayaquil': 'ECU',
  'America/La_Paz': 'BOL',
  'America/Asuncion': 'PRY',
  'America/Montevideo': 'URY',
  'America/Panama': 'PAN',
  'America/Costa_Rica': 'CRI',
  'America/Guatemala': 'GTM',
  'America/Havana': 'CUB',
  'America/Santo_Domingo': 'DOM',
  'America/Jamaica': 'JAM',

  // Western, Northern & Southern Europe
  'Europe/London': 'GBR',
  'Europe/Dublin': 'IRL',
  'Europe/Paris': 'FRA',
  'Europe/Berlin': 'DEU',
  'Europe/Munich': 'DEU',
  'Europe/Amsterdam': 'NLD',
  'Europe/Brussels': 'BEL',
  'Europe/Luxembourg': 'LUX',
  'Europe/Zurich': 'CHE',
  'Europe/Vienna': 'AUT',
  'Europe/Rome': 'ITA',
  'Europe/Madrid': 'ESP',
  'Atlantic/Canary': 'ESP',
  'Europe/Lisbon': 'PRT',
  'Europe/Stockholm': 'SWE',
  'Europe/Oslo': 'NOR',
  'Europe/Copenhagen': 'DNK',
  'Europe/Helsinki': 'FIN',
  'Atlantic/Reykjavik': 'ISL',
  'Europe/Athens': 'GRC',
  'Europe/Malta': 'MLT',
  'Asia/Nicosia': 'CYP',

  // Central & Eastern Europe
  'Europe/Warsaw': 'POL',
  'Europe/Prague': 'CZE',
  'Europe/Budapest': 'HUN',
  'Europe/Bucharest': 'ROU',
  'Europe/Sofia': 'BGR',
  'Europe/Zagreb': 'HRV',
  'Europe/Ljubljana': 'SVN',
  'Europe/Bratislava': 'SVK',
  'Europe/Belgrade': 'SRB',
  'Europe/Tallinn': 'EST',
  'Europe/Riga': 'LVA',
  'Europe/Vilnius': 'LTU',
  'Europe/Kyiv': 'UKR',
  'Europe/Kiev': 'UKR',
  'Europe/Minsk': 'BLR',
  'Europe/Moscow': 'RUS',
  'Asia/Yekaterinburg': 'RUS',
  'Asia/Novosibirsk': 'RUS',
  'Asia/Vladivostok': 'RUS',
  'Europe/Istanbul': 'TUR',
  'Asia/Istanbul': 'TUR',

  // East & Southeast Asia
  'Asia/Shanghai': 'CHN',
  'Asia/Beijing': 'CHN',
  'Asia/Chongqing': 'CHN',
  'Asia/Urumqi': 'CHN',
  'Asia/Hong_Kong': 'CHN',
  'Asia/Tokyo': 'JPN',
  'Asia/Seoul': 'KOR',
  'Asia/Taipei': 'TWN',
  'Asia/Singapore': 'SGP',
  'Asia/Kuala_Lumpur': 'MYS',
  'Asia/Jakarta': 'IDN',
  'Asia/Makassar': 'IDN',
  'Asia/Bangkok': 'THA',
  'Asia/Ho_Chi_Minh': 'VNM',
  'Asia/Saigon': 'VNM',
  'Asia/Manila': 'PHL',
  'Asia/Yangon': 'MMR',
  'Asia/Phnom_Penh': 'KHM',
  'Asia/Vientiane': 'LAO',
  'Asia/Brunei': 'BRN',
  'Asia/Ulaanbaatar': 'MNG',

  // Middle East & Central Asia
  'Asia/Dubai': 'ARE',
  'Asia/Riyadh': 'SAU',
  'Asia/Qatar': 'QAT',
  'Asia/Kuwait': 'KWT',
  'Asia/Bahrain': 'BHR',
  'Asia/Muscat': 'OMN',
  'Asia/Jerusalem': 'ISR',
  'Asia/Tel_Aviv': 'ISR',
  'Asia/Amman': 'JOR',
  'Asia/Beirut': 'LBN',
  'Asia/Baghdad': 'IRQ',
  'Asia/Tehran': 'IRN',
  'Asia/Almaty': 'KAZ',
  'Asia/Tashkent': 'UZB',
  'Asia/Baku': 'AZE',
  'Asia/Tbilisi': 'GEO',
  'Asia/Yerevan': 'ARM',

  // Africa
  'Africa/Cairo': 'EGY',
  'Africa/Johannesburg': 'ZAF',
  'Africa/Lagos': 'NGA',
  'Africa/Nairobi': 'KEN',
  'Africa/Addis_Ababa': 'ETH',
  'Africa/Casablanca': 'MAR',
  'Africa/Algiers': 'DZA',
  'Africa/Tunis': 'TUN',
  'Africa/Accra': 'GHA',
  'Africa/Dar_es_Salaam': 'TZA',
  'Africa/Kampala': 'UGA',
  'Africa/Kinshasa': 'COD',
  'Africa/Luanda': 'AGO',
  'Africa/Dakar': 'SEN',
  'Africa/Abidjan': 'CIV',
  'Africa/Kigali': 'RWA',
  'Indian/Mauritius': 'MUS',

  // Oceania
  'Australia/Sydney': 'AUS',
  'Australia/Melbourne': 'AUS',
  'Australia/Brisbane': 'AUS',
  'Australia/Perth': 'AUS',
  'Australia/Adelaide': 'AUS',
  'Pacific/Auckland': 'NZL',
  'Pacific/Fiji': 'FJI',
  'Pacific/Port_Moresby': 'PNG',
};

// Fallback [lon, lat] centers for microstates / small islands omitted from 110m world-atlas geometry
export const MICROSTATE_COORDS: Record<string, [number, number]> = {
  SGP: [103.82, 1.35],
  BHR: [50.55, 26.07],
  MLT: [14.38, 35.94],
  MDV: [73.22, 3.2],
  MUS: [57.55, -20.35],
  SYC: [55.49, -4.68],
  COM: [43.33, -11.65],
  CPV: [-23.6, 15.12],
  STP: [6.61, 0.19],
  AND: [1.52, 42.51],
  MCO: [7.42, 43.73],
  SMR: [12.46, 43.94],
  LIE: [9.55, 47.17],
  VAT: [12.45, 41.9],
  LUX: [6.13, 49.82],
  BRB: [-59.54, 13.19],
  ATG: [-61.8, 17.06],
  DMA: [-61.37, 15.41],
  GRD: [-61.68, 12.12],
  KNA: [-62.78, 17.36],
  LCA: [-60.98, 13.91],
  VCT: [-61.29, 13.25],
  WSM: [-172.1, -13.76],
  TON: [-175.2, -21.18],
  KIR: [-168.73, 1.87],
  FSM: [150.55, 7.43],
  MHL: [171.18, 7.13],
  PLW: [134.58, 7.51],
  NRU: [166.93, -0.52],
  TUV: [177.65, -7.11],
  BRN: [114.73, 4.54],
};

function extractIso2FromLocales(): string | null {
  if (typeof navigator === 'undefined') return null;
  const langs = [...(navigator.languages ?? []), navigator.language].filter(Boolean);
  for (const tag of langs) {
    // Match region subtag like en-IN, pt-BR, zh-Hans-CN
    const parts = tag.split(/[-_]/);
    for (let i = parts.length - 1; i >= 1; i--) {
      if (/^[A-Za-z]{2}$/.test(parts[i])) {
        return parts[i].toUpperCase();
      }
    }
  }
  return null;
}

export function getSavedManualVisitorIso3(validIso3Set: Set<string>): string | null {
  try {
    const isManual = localStorage.getItem(STORAGE_MANUAL_KEY) === 'true';
    const saved = localStorage.getItem(STORAGE_ISO_KEY);
    if (isManual && saved && validIso3Set.has(saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveManualVisitorIso3(iso3: string): void {
  try {
    localStorage.setItem(STORAGE_ISO_KEY, iso3);
    localStorage.setItem(STORAGE_MANUAL_KEY, 'true');
  } catch {
    // ignore storage errors
  }
}

export function clearManualVisitorOverride(): void {
  try {
    localStorage.removeItem(STORAGE_MANUAL_KEY);
    localStorage.removeItem(STORAGE_ISO_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Returns true if the visitor's actual browser timezone or locale indicates India
 * (Asia/Kolkata, Asia/Calcutta, or any *-IN locale such as en-IN, hi-IN, gu-IN, ta-IN, etc.),
 * completely independent of any manual 'My Location' dropdown selection.
 */
export function hasIndianBrowserSignal(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') {
      return true;
    }
  } catch {
    // ignore Intl errors
  }

  if (typeof navigator !== 'undefined') {
    const langs = [...(navigator.languages ?? []), navigator.language].filter(Boolean);
    for (const tag of langs) {
      const parts = tag.split(/[-_]/);
      for (let i = parts.length - 1; i >= 1; i--) {
        if (/^IN$/i.test(parts[i])) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Detects the visitor's actual physical region from browser timezone/locale ONLY,
 * strictly ignoring any manual 'My Location' dropdown override saved in localStorage.
 */
export function detectActualVisitorCountrySync(countries: CountryRecord[]): VisitorLocationState {
  const validIso3 = new Set(countries.map((c) => c.iso3));
  const iso2ToIso3 = new Map(countries.map((c) => [c.iso2.toUpperCase(), c.iso3]));

  // 1. Browser IANA Timezone (most reliable client-side signal for physical location)
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_ISO3[tz] && validIso3.has(TIMEZONE_TO_ISO3[tz])) {
      return { iso3: TIMEZONE_TO_ISO3[tz], source: 'timezone' };
    }
  } catch {
    // ignore Intl errors
  }

  // 2. Browser locale region subtag (e.g. en-IN, en-GB, de-DE)
  const localeIso2 = extractIso2FromLocales();
  if (localeIso2 && iso2ToIso3.has(localeIso2)) {
    return { iso3: iso2ToIso3.get(localeIso2)!, source: 'locale' };
  }

  // 3. Clean fallback
  return { iso3: 'USA', source: 'fallback' };
}

export function detectVisitorCountrySync(countries: CountryRecord[]): VisitorLocationState {
  const validIso3 = new Set(countries.map((c) => c.iso3));

  // 1. Respect explicit user override if saved (for 'My Location' preview & comparison)
  const manual = getSavedManualVisitorIso3(validIso3);
  if (manual) {
    return { iso3: manual, source: 'manual' };
  }

  // 2. Fall back to actual browser-detected region
  return detectActualVisitorCountrySync(countries);
}

/**
 * Lightweight, non-blocking public IP geolocation check with a short timeout.
 * Silently resolves to null if blocked, offline, or sandboxed.
 */
export async function detectVisitorCountryViaIp(
  countries: CountryRecord[],
  timeoutMs = 2400
): Promise<string | null> {
  if (typeof fetch === 'undefined') return null;
  const iso2ToIso3 = new Map(countries.map((c) => [c.iso2.toUpperCase(), c.iso3]));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('https://api.country.is/', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { country?: string };
    const code = typeof data?.country === 'string' ? data.country.toUpperCase() : '';
    return iso2ToIso3.get(code) ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Builds the personalized default comparison:
 * - [Visitor's Country] + Top 2 Global Powers (e.g., USA & China)
 * - Or Top 3 Global Powers (with Visitor's Country placed first) if the visitor is already in the Top 2.
 */
export function buildPersonalizedCompareIsos(
  visitorIso3: string,
  computedCountries: ComputedCountry[]
): string[] {
  const byOverall = [...computedCountries].sort((a, b) => a.ranks.overall - b.ranks.overall);
  const topPowers = byOverall.slice(0, 4).map((c) => c.iso3);
  const result: string[] = [];

  if (computedCountries.some((c) => c.iso3 === visitorIso3)) {
    result.push(visitorIso3);
  }

  for (const iso of topPowers) {
    if (!result.includes(iso)) {
      result.push(iso);
    }
    if (result.length >= 3) break;
  }

  return result;
}

export function getDetectionSourceLabel(source: LocationDetectionSource): string {
  switch (source) {
    case 'manual':
      return 'Manual preview';
    case 'ip':
      return 'Auto-detected (IP)';
    case 'timezone':
      return 'Auto-detected (Timezone)';
    case 'locale':
      return 'Auto-detected (Locale)';
    case 'fallback':
      return 'Default fallback';
  }
}
