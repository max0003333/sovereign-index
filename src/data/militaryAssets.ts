import {
  MilitaryBreakdown,
  NuclearStatus,
  NuclearTriadProfile,
  NuclearTriadStatus,
} from '../types';

type AssetTuple = [
  tanks: number,
  totalAircraft: number,
  fighters: number,
  helicopters: number,
  transport: number,
  navalFleet: number,
  nuclearStatus?: NuclearStatus,
  nuclearWarheads?: number,
];

// Calibrated real-world force inventories (Global Firepower / IISS / SIPRI estimates)
const DETAILED_MILITARY_ASSETS: Record<string, AssetTuple> = {
  // Superpowers & Major Global Militaries
  USA: [4657, 13209, 1854, 5737, 962, 472, 'Confirmed', 5044],
  RUS: [12566, 4255, 809, 1547, 453, 598, 'Confirmed', 5580],
  CHN: [5000, 3304, 1207, 913, 289, 730, 'Confirmed', 500],
  IND: [4614, 2296, 606, 869, 264, 294, 'Confirmed', 172],
  KOR: [2501, 1576, 354, 758, 41, 200],
  GBR: [213, 664, 119, 279, 44, 117, 'Confirmed', 225],
  JPN: [518, 1459, 217, 557, 61, 155],
  TUR: [2231, 1069, 205, 502, 83, 186, 'NATO Sharing', 0],
  PAK: [3742, 1434, 387, 352, 60, 114, 'Confirmed', 170],
  ITA: [200, 800, 88, 376, 35, 309, 'NATO Sharing', 0],
  FRA: [222, 972, 224, 447, 116, 128, 'Confirmed', 290],
  BRA: [469, 628, 46, 179, 113, 134],
  IDN: [313, 474, 41, 176, 67, 333],
  IRN: [1996, 551, 186, 129, 86, 101],
  EGY: [5340, 1080, 238, 338, 59, 140],
  AUS: [59, 326, 72, 116, 38, 46],
  ISR: [1370, 612, 241, 146, 12, 67, 'Confirmed', 90],
  UKR: [1777, 321, 72, 125, 25, 44],
  DEU: [295, 618, 128, 297, 45, 64, 'NATO Sharing', 0],
  ESP: [327, 513, 137, 118, 47, 168],
  POL: [612, 468, 59, 216, 47, 46],
  VNM: [1829, 217, 75, 99, 22, 109],
  SAU: [1485, 914, 283, 258, 49, 57],
  TWN: [1010, 750, 285, 214, 19, 93],
  THA: [635, 493, 72, 258, 49, 293],
  DZA: [1632, 605, 102, 299, 63, 197],
  CAN: [74, 376, 63, 139, 36, 64],
  ARG: [231, 229, 24, 88, 22, 46],
  SWE: [110, 205, 71, 53, 7, 353],
  SGP: [170, 244, 100, 81, 9, 40],
  MEX: [0, 462, 3, 159, 43, 194],
  GRC: [1365, 631, 193, 260, 15, 147],
  PRK: [5845, 951, 438, 205, 1, 505, 'Confirmed', 50],
  PHL: [18, 194, 12, 103, 22, 107],
  MMR: [664, 278, 69, 86, 26, 227],
  BGD: [320, 216, 44, 73, 16, 117],
  NGA: [369, 144, 14, 52, 21, 152],
  ZAF: [195, 216, 17, 89, 22, 47],
  NLD: [18, 152, 42, 68, 4, 55, 'NATO Sharing', 0],
  NOR: [36, 104, 40, 24, 4, 53],
  FIN: [239, 155, 55, 27, 11, 246],
  DNK: [44, 118, 33, 32, 4, 74],
  BEL: [0, 114, 44, 29, 8, 15, 'NATO Sharing', 0],
  PRT: [37, 89, 24, 21, 12, 41],
  CHE: [134, 156, 25, 43, 17, 0],
  AUT: [56, 113, 15, 57, 11, 0],
  CZE: [119, 98, 12, 36, 6, 0],
  ROU: [377, 148, 26, 62, 12, 48],
  HUN: [176, 63, 12, 33, 5, 0],
  SVK: [45, 52, 11, 21, 7, 0],
  BGR: [410, 67, 11, 25, 7, 29],
  HRV: [75, 78, 12, 37, 0, 30],
  SRB: [262, 118, 14, 52, 2, 19],
  BLR: [517, 201, 38, 63, 4, 0],
  ARE: [353, 565, 99, 232, 41, 75],
  QAT: [112, 185, 76, 59, 12, 86],
  KWT: [367, 94, 40, 31, 4, 65],
  OMN: [154, 130, 23, 48, 11, 21],
  JOR: [1458, 252, 44, 142, 14, 27],
  IRQ: [848, 361, 26, 176, 16, 60],
  SYR: [2720, 452, 190, 155, 5, 67],
  MAR: [1777, 255, 83, 70, 30, 121],
  TUN: [84, 152, 11, 102, 9, 50],
  COL: [0, 436, 19, 224, 71, 237],
  CHL: [270, 275, 44, 92, 30, 135],
  PER: [240, 256, 17, 99, 41, 69],
  VEN: [173, 229, 30, 86, 48, 34],
  CUB: [980, 80, 38, 10, 2, 12],
  ECU: [30, 108, 9, 44, 22, 19],
  MYS: [48, 143, 26, 43, 18, 88],
  LKA: [215, 77, 5, 44, 13, 275],
  KAZ: [350, 237, 76, 75, 17, 15],
  UZB: [420, 197, 58, 99, 18, 0],
  AZE: [920, 147, 16, 95, 2, 26],
  ARM: [188, 64, 4, 37, 3, 0],
  GEO: [143, 66, 0, 38, 2, 9],
  TKM: [680, 80, 24, 25, 3, 30],
  ETH: [557, 92, 26, 33, 9, 0],
  KEN: [108, 153, 17, 81, 20, 11],
  AGO: [320, 275, 48, 117, 30, 52],
  SDN: [170, 191, 45, 71, 22, 18],
  COD: [175, 53, 4, 31, 8, 16],
  TZA: [45, 39, 14, 6, 6, 19],
  UGA: [240, 49, 10, 24, 2, 0],
  GHA: [0, 24, 0, 10, 4, 20],
  NZL: [0, 48, 0, 24, 7, 9],
  IRL: [0, 25, 0, 8, 2, 8],
  CRI: [0, 0, 0, 0, 0, 0],
  ISL: [0, 0, 0, 0, 0, 3],
};

const LANDLOCKED_ISOS = new Set([
  'AFG', 'AND', 'ARM', 'AUT', 'AZE', 'BLR', 'BTN', 'BOL', 'BWA', 'BFA',
  'BDI', 'CAF', 'TCD', 'CZE', 'SWZ', 'ETH', 'HUN', 'KAZ', 'XKX', 'KGZ',
  'LAO', 'LSO', 'LIE', 'LUX', 'MWI', 'MLI', 'MDA', 'MNG', 'NPL', 'NER',
  'MKD', 'PRY', 'RWA', 'SMR', 'SRB', 'SVK', 'SSD', 'CHE', 'TJK', 'TKM',
  'UGA', 'UZB', 'VAT', 'ZMB', 'ZWE',
]);

const DEFAULT_NON_NUCLEAR_TRIAD: NuclearTriadProfile = {
  status: 'None',
  isConfirmedTriad: false,
  hasLandLeg: false,
  hasAirLeg: false,
  hasSeaLeg: false,
  landSystems: 'None',
  airSystems: 'None',
  seaSystems: 'None',
  summary: 'Non-nuclear weapons state.',
};

const NATO_SHARING_TRIAD: NuclearTriadProfile = {
  status: 'NATO Nuclear Sharing',
  isConfirmedTriad: false,
  hasLandLeg: false,
  hasAirLeg: true,
  hasSeaLeg: false,
  landSystems: 'None',
  airSystems: 'Dual-capable NATO strike aircraft (US B61 host)',
  seaSystems: 'None',
  summary: 'Participates in NATO extended nuclear deterrence hosting arrangement.',
};

// Calibrated from SIPRI, IISS Military Balance & FAS Nuclear Notebook benchmarks
const NUCLEAR_TRIAD_PROFILES: Record<string, NuclearTriadProfile> = {
  USA: {
    status: 'Full Nuclear Triad',
    isConfirmedTriad: true,
    hasLandLeg: true,
    hasAirLeg: true,
    hasSeaLeg: true,
    landSystems: 'Minuteman III silo-based ICBMs (Sentinel successor)',
    airSystems: 'B-52H Stratofortress, B-2A Spirit & B-21 Raider bombers',
    seaSystems: 'Ohio-class SSBNs with Trident II D5 SLBMs',
    summary: 'Full operational land, air, and continuous at-sea strategic nuclear triad.',
  },
  RUS: {
    status: 'Full Nuclear Triad',
    isConfirmedTriad: true,
    hasLandLeg: true,
    hasAirLeg: true,
    hasSeaLeg: true,
    landSystems: 'RS-24 Yars, Topol-M & RS-28 Sarmat ICBMs',
    airSystems: 'Tu-95MS Bear & Tu-160 Blackjack strategic bombers',
    seaSystems: 'Borei-class & Delta IV SSBNs with Bulava / Sineva SLBMs',
    summary: 'Full operational land, air, and submarine-launched strategic nuclear triad.',
  },
  CHN: {
    status: 'Full Nuclear Triad',
    isConfirmedTriad: true,
    hasLandLeg: true,
    hasAirLeg: true,
    hasSeaLeg: true,
    landSystems: 'DF-41, DF-31AG & DF-5B road-mobile and silo ICBMs',
    airSystems: 'H-6N air-refuelable nuclear-capable strategic bombers',
    seaSystems: 'Type 094 Jin-class SSBNs with JL-2 / JL-3 SLBMs',
    summary: 'Operational land, air, and sea nuclear triad with rapid missile modernization.',
  },
  IND: {
    status: 'Full Nuclear Triad',
    isConfirmedTriad: true,
    hasLandLeg: true,
    hasAirLeg: true,
    hasSeaLeg: true,
    landSystems: 'Agni-V ICBM, Agni-IV & Agni-Prime ballistic missiles',
    airSystems: 'Rafale, Mirage 2000 & Su-30MKI strategic strike aircraft',
    seaSystems: 'INS Arihant & INS Arighaat SSBNs with K-15 / K-4 SLBMs',
    summary: 'Operational land, air, and sea nuclear triad anchored by No First Use doctrine.',
  },
  ISR: {
    status: 'Assessed / Undeclared Triad',
    isConfirmedTriad: false,
    hasLandLeg: true,
    hasAirLeg: true,
    hasSeaLeg: true,
    landSystems: 'Jericho II / III ballistic missiles (widely assessed)',
    airSystems: 'F-15I Ra’am & F-35I Adir strike aircraft (widely assessed)',
    seaSystems: 'Dolphin-class submarines with cruise missiles (widely assessed)',
    summary: 'Maintains policy of nuclear ambiguity; widely assessed by defense analysts as a de facto triad.',
  },
  FRA: {
    status: 'Nuclear Dyad (Air & Sea)',
    isConfirmedTriad: false,
    hasLandLeg: false,
    hasAirLeg: true,
    hasSeaLeg: true,
    landSystems: 'Retired (Plateau d’Albion dismantled 1996)',
    airSystems: 'Rafale B / M fighters with ASMPA-R cruise missiles',
    seaSystems: 'Triomphant-class SSBNs with M51 SLBMs',
    summary: 'Independent European Air & Sea nuclear dyad with continuous at-sea patrols.',
  },
  GBR: {
    status: 'Sea-Based Deterrent',
    isConfirmedTriad: false,
    hasLandLeg: false,
    hasAirLeg: false,
    hasSeaLeg: true,
    landSystems: 'None',
    airSystems: 'Retired (WE.177 withdrawn 1998)',
    seaSystems: 'Vanguard-class SSBNs with Trident II D5 SLBMs',
    summary: 'Dedicated Continuous At-Sea Deterrence (CASD) submarine force.',
  },
  PAK: {
    status: 'Nuclear Dyad (Land & Air)',
    isConfirmedTriad: false,
    hasLandLeg: true,
    hasAirLeg: true,
    hasSeaLeg: false,
    landSystems: 'Shaheen-II/III & Ghauri ballistic missiles',
    airSystems: 'Mirage III/V & JF-17 strike aircraft with Ra’ad ALCMs',
    seaSystems: 'Babur-3 submarine cruise missile under development',
    summary: 'Operational land and air nuclear dyad pursuing a nascent sea-based second-strike leg.',
  },
  PRK: {
    status: 'Land-Based / Developing Sea',
    isConfirmedTriad: false,
    hasLandLeg: true,
    hasAirLeg: false,
    hasSeaLeg: false,
    landSystems: 'Hwasong-17 / Hwasong-18 solid- and liquid-fuel ICBMs',
    airSystems: 'No credible strategic nuclear bomber leg',
    seaSystems: 'Pukguksong SLBM & Sinpo-class submarine testing phase',
    summary: 'Land-based ballistic missile deterrent with experimental submarine launch programs.',
  },
};

export function getNuclearTriadBadgeClasses(status: NuclearTriadStatus): string {
  switch (status) {
    case 'Full Nuclear Triad':
      return 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700';
    case 'Assessed / Undeclared Triad':
      return 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700';
    case 'Nuclear Dyad (Air & Sea)':
    case 'Nuclear Dyad (Land & Air)':
    case 'Sea-Based Deterrent':
    case 'Land-Based / Developing Sea':
      return 'bg-orange-50 text-orange-900 border-orange-200 dark:bg-orange-950/50 dark:text-orange-200 dark:border-orange-800';
    case 'NATO Nuclear Sharing':
      return 'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800';
    case 'None':
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

function resolveNuclearTriad(iso3: string, nuclearStatus: NuclearStatus): NuclearTriadProfile {
  if (NUCLEAR_TRIAD_PROFILES[iso3]) {
    return NUCLEAR_TRIAD_PROFILES[iso3];
  }
  if (nuclearStatus === 'NATO Sharing') {
    return NATO_SHARING_TRIAD;
  }
  return DEFAULT_NON_NUCLEAR_TRIAD;
}

export function getMilitaryBreakdown(
  iso3: string,
  militaryScore: number,
  defenseBudgetB: number,
  activePersonnelK: number,
  nuclearCapable: boolean
): MilitaryBreakdown {
  const exact = DETAILED_MILITARY_ASSETS[iso3];
  if (exact) {
    const nuclearStatus = exact[6] ?? (nuclearCapable ? 'Confirmed' : 'None');
    return {
      activePersonnelK,
      tanks: exact[0],
      aircraft: {
        total: exact[1],
        fighters: exact[2],
        helicopters: exact[3],
        transport: exact[4],
      },
      navalFleet: exact[5],
      defenseBudgetB,
      nuclearStatus,
      nuclearWarheads: exact[7] ?? 0,
      nuclearTriad: resolveNuclearTriad(iso3, nuclearStatus),
    };
  }

  // Demilitarized or micro-defense states
  if (activePersonnelK <= 0.4) {
    return {
      activePersonnelK,
      tanks: 0,
      aircraft: { total: 0, fighters: 0, helicopters: 0, transport: 0 },
      navalFleet: LANDLOCKED_ISOS.has(iso3) ? 0 : activePersonnelK > 0 ? 2 : 0,
      defenseBudgetB,
      nuclearStatus: 'None',
      nuclearWarheads: 0,
      nuclearTriad: DEFAULT_NON_NUCLEAR_TRIAD,
    };
  }

  // Calibrated proportional estimation for remaining smaller nations
  const scale = Math.max(0, militaryScore / 100);
  const tanks =
    militaryScore >= 24
      ? Math.round(scale * activePersonnelK * 2.1)
      : militaryScore >= 16
        ? Math.round(scale * activePersonnelK * 0.9)
        : 0;

  const fighters = militaryScore >= 26 ? Math.max(2, Math.round(scale * 22)) : 0;
  const helicopters = Math.max(2, Math.round(scale * 34 + defenseBudgetB * 4));
  const transport = Math.max(1, Math.round(scale * 14 + defenseBudgetB * 2));
  const trainersAndSpecial = Math.round((fighters + helicopters + transport) * 0.18);
  const totalAircraft = fighters + helicopters + transport + trainersAndSpecial;

  const navalFleet = LANDLOCKED_ISOS.has(iso3)
    ? 0
    : Math.max(2, Math.round(scale * 28 + defenseBudgetB * 5));
  const nuclearStatus: NuclearStatus = nuclearCapable ? 'Confirmed' : 'None';

  return {
    activePersonnelK,
    tanks,
    aircraft: {
      total: totalAircraft,
      fighters,
      helicopters,
      transport,
    },
    navalFleet,
    defenseBudgetB,
    nuclearStatus,
    nuclearWarheads: 0,
    nuclearTriad: resolveNuclearTriad(iso3, nuclearStatus),
  };
}
