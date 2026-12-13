import {
  EnergyIndependence,
  HistoricalPoint,
  ProjectionsProfile,
  Region,
  ResourceKey,
  ResourceProfile,
} from '../types';

export const RESOURCE_META: Record<
  ResourceKey,
  { label: string; unit: string; shortUnit: string; colorRampLight: string[]; colorRampDark: string[] }
> = {
  oil: {
    label: 'Crude Oil',
    unit: 'Billion Barrels',
    shortUnit: 'B bbl',
    colorRampLight: ['#E2E8F0', '#FDE68A', '#F59E0B', '#B45309', '#78350F'],
    colorRampDark: ['#1E293B', '#451A03', '#92400E', '#D97706', '#FBBF24'],
  },
  gas: {
    label: 'Natural Gas',
    unit: 'Trillion m³',
    shortUnit: 'T m³',
    colorRampLight: ['#E2E8F0', '#BAE6FD', '#38BDF8', '#0284C7', '#0C4A6E'],
    colorRampDark: ['#1E293B', '#082F49', '#0369A1', '#0EA5E9', '#7DD3FC'],
  },
  gold: {
    label: 'Gold Reserves',
    unit: 'Metric Tonnes',
    shortUnit: 't',
    colorRampLight: ['#E2E8F0', '#FEF08A', '#EAB308', '#A16207', '#713F12'],
    colorRampDark: ['#1E293B', '#422006', '#854D0E', '#CA8A04', '#FACC15'],
  },
  uranium: {
    label: 'Uranium',
    unit: 'Thousand Tonnes',
    shortUnit: 'Kt',
    colorRampLight: ['#E2E8F0', '#BBF7D0', '#22C55E', '#15803D', '#14532D'],
    colorRampDark: ['#1E293B', '#052E16', '#166534', '#22C55E', '#86EFAC'],
  },
  lithiumRareEarths: {
    label: 'Lithium & Rare Earths',
    unit: 'Strategic Index (0–100)',
    shortUnit: 'idx',
    colorRampLight: ['#E2E8F0', '#DDD6FE', '#A78BFA', '#6D28D9', '#4C1D95'],
    colorRampDark: ['#1E293B', '#2E1065', '#5B21B6', '#8B5CF6', '#C4B5FD'],
  },
};

type CuratedResourceTuple = [
  oilB: number,
  gasTm3: number,
  goldT: number,
  uraniumKt: number,
  lithiumMt: number,
  rareEarthsMt: number,
  liReScore: number,
  energy: EnergyIndependence,
  primary: string[],
];

// Proven global reserves (USGS / BP Statistical Review / World Nuclear Association / WGC)
const CURATED_RESOURCES: Record<string, CuratedResourceTuple> = {
  VEN: [303.2, 6.3, 161, 0, 0, 0, 12, 'Net Exporter', ['World’s #1 Crude Oil Reserves', 'Heavy Orinoco Belt Petroleum', 'Natural Gas & Gold']],
  SAU: [267.2, 6.0, 323, 0, 0, 0, 14, 'Net Exporter', ['Conventional Low-Cost Crude Oil', 'Natural Gas & Petrochemicals', 'Phosphate & Gold']],
  IRN: [208.6, 32.1, 340, 2, 0, 0, 22, 'Net Exporter', ['World’s #2 Natural Gas Reserves', 'Major Crude Oil Basin', 'Copper, Zinc & Lithium']],
  CAN: [163.6, 2.4, 2300, 589, 3.2, 0.83, 66, 'Net Exporter', ['Oil Sands & Hydropower', 'High-Grade Uranium (Athabasca)', 'Potash, Gold & Critical Minerals']],
  IRQ: [145.0, 3.5, 148, 0, 0, 0, 8, 'Net Exporter', ['Southern & Northern Crude Oil', 'Associated Natural Gas', 'Phosphates']],
  ARE: [113.0, 5.9, 75, 0, 0, 0, 10, 'Net Exporter', ['Abu Dhabi Crude Oil', 'Natural Gas & Solar Capacity', 'Aluminum Smelting']],
  KWT: [101.5, 1.7, 79, 0, 0, 0, 6, 'Net Exporter', ['Burgan Super-Giant Oil Field', 'Associated Natural Gas']],
  RUS: [80.0, 37.4, 11100, 481, 1.0, 10.0, 82, 'Net Exporter', ['World’s #1 Natural Gas Reserves', 'Vast Gold, Uranium & Rare Earths', 'Crude Oil, Palladium & Nickel']],
  USA: [74.4, 12.6, 8133, 102, 14.0, 1.8, 78, 'Net Exporter', ['Shale Oil & World’s #1 LNG Exporter', 'Largest Sovereign Gold Bullion', 'Lithium, Copper & Coal']],
  LBY: [48.4, 1.5, 117, 0, 0, 0, 6, 'Net Exporter', ['Africa’s Largest Sweet Crude Oil', 'Mediterranean Natural Gas']],
  NGA: [37.1, 5.5, 21, 0, 0.1, 0, 14, 'Net Exporter', ['Niger Delta Crude Oil', 'Africa’s #1 Natural Gas Reserves', 'Emerging Lithium & Tin']],
  KAZ: [30.0, 2.3, 1300, 815, 0.2, 0.3, 46, 'Net Exporter', ['World’s #1 Uranium Producer', 'Caspian Crude Oil (Tengiz/Kashagan)', 'Gold, Chrome & Ferroalloys']],
  CHN: [27.9, 8.4, 3000, 224, 6.8, 44.0, 99, 'Partial Importer', ['World’s #1 Rare Earth Reserves & Refining', 'Massive Coal, Gold & Lithium', 'Global Solar & Battery Minerals']],
  QAT: [25.2, 24.7, 106, 0, 0, 0, 8, 'Net Exporter', ['North Field Super-Giant LNG', 'World’s #3 Natural Gas Reserves']],
  BRA: [15.9, 0.4, 2400, 277, 1.3, 21.0, 86, 'Net Exporter', ['Pre-Salt Offshore Crude Oil', 'World’s #2 Rare Earth Reserves', 'Iron Ore, Niobium & Hydropower']],
  DZA: [12.2, 2.3, 174, 20, 0, 0, 12, 'Net Exporter', ['Saharan Crude Oil', 'Major European Pipeline Gas', 'Phosphates']],
  GUY: [11.0, 0.5, 65, 0, 0, 0, 10, 'Net Exporter', ['Stabroek Offshore Crude Oil Boom', 'Gold & Bauxite']],
  NOR: [8.1, 1.5, 0, 0, 0, 0.4, 24, 'Net Exporter', ['North Sea Oil & European Pipeline Gas', '98% Renewable Hydropower Grid', 'Subsea Minerals']],
  MEX: [5.8, 0.3, 1400, 2, 1.7, 0, 42, 'Partial Importer', ['Gulf Crude Petroleum', 'World’s #1 Silver & Major Gold', 'Sonora Clay Lithium']],
  IND: [4.6, 1.4, 854, 180, 0.8, 6.9, 68, 'Heavy Importer', ['Thorium & Rare Earth Monazite Sands', 'Major Coal, Iron Ore & Solar Growth', 'Central Bank Gold & Bauxite']],
  IDN: [2.4, 1.3, 2600, 8, 0, 0, 56, 'Net Exporter', ['World’s #1 Nickel Reserves', 'Thermal Coal, LNG & Grasberg Gold', 'Tin & Bauxite']],
  AUS: [2.4, 2.4, 12000, 1684, 8.7, 5.7, 94, 'Net Exporter', ['World’s #1 Uranium, Gold & Lithium Producer', 'Top Iron Ore & LNG Exporter', 'Strategic Rare Earths']],
  TKM: [0.6, 13.6, 0, 0, 0, 0, 6, 'Net Exporter', ['World’s #4 Natural Gas (Galkynysh)', 'Central Asian Pipeline Exporter']],
  EGY: [3.3, 2.1, 126, 0, 0, 0, 12, 'Self-Sufficient', ['Zohr Offshore Natural Gas', 'Eastern Desert Gold & Crude Oil']],
  AZE: [7.0, 2.5, 110, 0, 0, 0, 8, 'Net Exporter', ['Caspian Crude Oil', 'Shah Deniz Natural Gas Corridor']],
  OMN: [5.4, 0.7, 0, 0, 0, 0, 8, 'Net Exporter', ['Crude Oil & LNG Exports', 'Green Hydrogen Potential']],
  AGO: [7.8, 0.3, 0, 0, 0, 0, 12, 'Net Exporter', ['Deepwater Offshore Oil', 'Diamonds & LNG']],
  ECU: [8.3, 0.1, 50, 0, 0, 0, 10, 'Net Exporter', ['Amazonian Crude Petroleum', 'Copper & Gold']],
  VNM: [4.4, 0.6, 0, 4, 0, 22.0, 84, 'Partial Importer', ['Massive Untapped Rare Earth Deposits', 'Offshore Crude Oil & Bauxite']],
  CHL: [0.15, 0.1, 340, 0, 11.0, 0, 91, 'Heavy Importer', ['World’s #1 Copper & Major Lithium Brines', 'Atacama Solar Potential']],
  ARG: [2.8, 0.4, 1600, 32, 22.0, 0.2, 88, 'Self-Sufficient', ['Vaca Muerta Shale Oil & Gas', 'Lithium Triangle Salars', 'Gold & Silver']],
  BOL: [0.2, 0.3, 43, 0, 23.0, 0, 85, 'Self-Sufficient', ['World’s Largest Lithium Brine Resources (Uyuni)', 'Natural Gas & Tin']],
  PER: [0.9, 0.3, 2900, 33, 0.9, 0, 58, 'Self-Sufficient', ['Global Top-2 Copper, Silver & Zinc', 'Major Gold Reserves & Camisea Gas']],
  ZAF: [0.02, 0.05, 5000, 321, 0, 0.8, 62, 'Partial Importer', ['World’s #1 Platinum & Manganese', 'Deep Gold & Uranium Reserves', 'Coal & Chromium']],
  NAM: [0.4, 0.1, 120, 470, 0.2, 0.1, 54, 'Partial Importer', ['World’s #5 Uranium Reserves', 'Marine Diamonds & Emerging Offshore Oil']],
  NER: [0.15, 0, 0, 311, 0, 0, 30, 'Self-Sufficient', ['Major High-Grade Uranium', 'Emerging Crude Oil Pipeline']],
  COD: [0.2, 0.05, 500, 3, 3.0, 0.1, 76, 'Self-Sufficient', ['70% of Global Cobalt Supply', 'Copper, Lithium & Coltan']],
  ZWE: [0, 0, 400, 0, 0.7, 0, 52, 'Partial Importer', ['Africa’s Leading Hard-Rock Lithium', 'Platinum & Gold']],
  GHA: [0.7, 0.06, 1000, 0, 0.2, 0, 34, 'Self-Sufficient', ['Africa’s #1 Gold Producer', 'Offshore Jubilee Crude Oil & Lithium']],
  UZB: [0.6, 1.8, 1800, 131, 0, 0, 34, 'Self-Sufficient', ['Muruntau Mega Gold Mine', 'Major Uranium & Natural Gas']],
  MNG: [0.25, 0, 300, 143, 0, 0.2, 42, 'Net Exporter', ['Coking Coal & Oyu Tolgoi Copper', 'Major Uranium & Gold']],
  UKR: [0.4, 1.1, 27, 107, 0.5, 0.2, 54, 'Partial Importer', ['European Uranium & Titanium', 'Iron Ore, Lithium & Natural Gas']],
  DEU: [0.1, 0.04, 3352, 0, 3.8, 0, 44, 'Heavy Importer', ['World’s #2 Sovereign Gold Bullion', 'Rhine Valley Geothermal Lithium', 'Wind & Renewable Grid']],
  ITA: [0.6, 0.05, 2452, 0, 0, 0, 16, 'Heavy Importer', ['World’s #3 Sovereign Gold Bullion', 'Geothermal Energy & Marble']],
  FRA: [0.06, 0.01, 2437, 0, 0.3, 0, 32, 'Self-Sufficient', ['Nuclear Power Generation Leader', 'Sovereign Gold Bullion', 'Emerging Lithium']],
  GBR: [2.5, 0.2, 310, 0, 0.3, 0, 26, 'Partial Importer', ['North Sea Offshore Wind & Oil', 'Cornwall Lithium Potential']],
  CHE: [0, 0, 1040, 0, 0, 0, 10, 'Partial Importer', ['Major Sovereign Gold Bullion', 'Alpine Hydropower']],
  JPN: [0.04, 0.02, 846, 0, 0, 0.3, 28, 'Heavy Importer', ['Sovereign Gold Bullion', 'Deep-Sea Rare Earth Mud Potential']],
  KOR: [0, 0, 104, 0, 0, 0, 18, 'Heavy Importer', ['Nuclear Power Fleet', 'Global Battery & Rare Earth Refining']],
  SWE: [0, 0, 126, 10, 0, 1.0, 56, 'Self-Sufficient', ['Europe’s Largest Rare Earth Deposit (Kiruna)', 'Iron Ore & Clean Hydro/Nuclear']],
  FIN: [0, 0, 49, 1, 0.2, 0, 42, 'Partial Importer', ['European Battery Lithium & Cobalt', 'Nuclear & Biomass Energy']],
  PRT: [0, 0, 383, 7, 0.27, 0, 46, 'Partial Importer', ['Western Europe’s Largest Lithium Reserves', 'Sovereign Gold & Renewables']],
  MYS: [2.7, 1.1, 39, 0, 0, 0.1, 32, 'Net Exporter', ['Offshore LNG & Crude Oil', 'Rare Earth Processing & Tin']],
  TUR: [0.3, 0.5, 585, 9, 0.2, 0.8, 48, 'Heavy Importer', ['World’s #1 Boron & Major Rare Earths', 'Black Sea Gas & Gold Bullion']],
  POL: [0.1, 0.1, 420, 0, 0, 0, 20, 'Partial Importer', ['European Copper & Silver Leader', 'Rapidly Growing Gold Bullion']],
  NLD: [0.1, 0.15, 612, 0, 0, 0, 12, 'Partial Importer', ['Sovereign Gold Bullion', 'North Sea Gas & Offshore Wind']],
  SGP: [0, 0, 228, 0, 0, 0, 8, 'Heavy Importer', ['Asian Energy Refining & Trading Hub', 'Sovereign Gold Bullion']],
};

export function buildResourceProfile(
  iso3: string,
  region: Region,
  gdpBillions: number,
  perCapitaUsd: number
): ResourceProfile {
  const exact = CURATED_RESOURCES[iso3];
  if (exact) {
    return {
      oilBillionBarrels: exact[0],
      gasTrillionCubicM: exact[1],
      goldTonnes: exact[2],
      uraniumThousandTonnes: exact[3],
      lithiumMt: exact[4],
      rareEarthsMt: exact[5],
      lithiumRareEarthsScore: exact[6],
      energyIndependence: exact[7],
      primaryResources: exact[8],
    };
  }

  // Realistic small/mid-country baseline
  const oil = region === 'Middle East' ? Number((gdpBillions * 0.008).toFixed(2)) : region === 'Africa' ? Number((gdpBillions * 0.004).toFixed(2)) : 0.05;
  const gas = region === 'Middle East' ? Number((gdpBillions * 0.003).toFixed(2)) : 0.03;
  const gold = Math.round(Math.min(260, gdpBillions * 0.35 + (region === 'Africa' ? 35 : 8)));
  const uranium = region === 'Africa' || region === 'Asia' ? Number((gdpBillions * 0.04).toFixed(1)) : 0;
  const liReScore = Math.round(Math.min(35, 6 + (region === 'South America' || region === 'Africa' ? 12 : 4)));

  const energyIndependence: EnergyIndependence =
    oil >= 1.5 || gas >= 0.6
      ? 'Net Exporter'
      : perCapitaUsd > 30000
        ? 'Partial Importer'
        : region === 'Africa' || region === 'South America'
          ? 'Partial Importer'
          : 'Heavy Importer';

  const primaryResources =
    region === 'Middle East'
      ? ['Hydrocarbons & Solar Irradiance', 'Industrial Minerals']
      : region === 'Africa'
        ? ['Agricultural Land & Hydropower', 'Gold & Regional Minerals']
        : region === 'Europe'
          ? ['Renewable Wind & Hydro Grid', 'Timber & Industrial Minerals']
          : region === 'South America'
            ? ['Hydropower & Fertile Agriculture', 'Regional Metals & Minerals']
            : ['Renewable Energy Potential', 'Regional Minerals & Agriculture'];

  return {
    oilBillionBarrels: oil,
    gasTrillionCubicM: gas,
    goldTonnes: gold,
    uraniumThousandTonnes: uranium,
    lithiumMt: 0,
    rareEarthsMt: 0,
    lithiumRareEarthsScore: liReScore,
    energyIndependence,
    primaryResources,
  };
}

export function getResourceNumericValue(r: ResourceProfile, key: ResourceKey): number {
  switch (key) {
    case 'oil':
      return r.oilBillionBarrels;
    case 'gas':
      return r.gasTrillionCubicM;
    case 'gold':
      return r.goldTonnes;
    case 'uranium':
      return r.uraniumThousandTonnes;
    case 'lithiumRareEarths':
      return r.lithiumRareEarthsScore;
  }
}

export function formatResourceValue(r: ResourceProfile, key: ResourceKey): string {
  switch (key) {
    case 'oil':
      return r.oilBillionBarrels >= 1
        ? `${r.oilBillionBarrels.toFixed(1)}B bbl`
        : r.oilBillionBarrels > 0
          ? `${Math.round(r.oilBillionBarrels * 1000)}M bbl`
          : '0 bbl';
    case 'gas':
      return r.gasTrillionCubicM >= 0.1
        ? `${r.gasTrillionCubicM.toFixed(1)} T m³`
        : r.gasTrillionCubicM > 0
          ? `${Math.round(r.gasTrillionCubicM * 1000)} B m³`
          : '0 m³';
    case 'gold':
      return `${Math.round(r.goldTonnes).toLocaleString('en-US')} t`;
    case 'uranium':
      return r.uraniumThousandTonnes >= 1
        ? `${Math.round(r.uraniumThousandTonnes).toLocaleString('en-US')} Kt`
        : '0 Kt';
    case 'lithiumRareEarths':
      return `${r.lithiumRareEarthsScore} / 100`;
  }
}

// Historical 2000->2026 & Projected 2030/2050 anchors for major economies (Nominal USD Billions)
// [gdp2000, gdp2010, gdp2020, gdp2030, gdp2050, pop2000M, pop2050M]
type CuratedTrajectory = [number, number, number, number, number, number, number];

const CURATED_TRAJECTORIES: Record<string, CuratedTrajectory> = {
  USA: [10251, 15049, 21323, 33900, 52100, 282.2, 375.0],
  CHN: [1211, 6087, 14688, 24100, 46500, 1262.6, 1260.0],
  IND: [468, 1676, 2672, 6250, 26800, 1056.6, 1670.0],
  DEU: [1948, 3399, 3889, 5210, 7650, 82.2, 79.0],
  JPN: [4968, 5759, 5055, 4480, 6200, 126.8, 104.0],
  GBR: [1665, 2485, 2704, 4280, 6950, 58.9, 73.5],
  FRA: [1366, 2645, 2639, 3620, 5650, 60.9, 69.5],
  ITA: [1147, 2136, 1897, 2640, 3850, 56.9, 52.0],
  BRA: [655, 2209, 1476, 2820, 7450, 175.8, 218.0],
  CAN: [745, 1617, 1647, 2710, 4850, 30.7, 48.0],
  RUS: [260, 1525, 1493, 2480, 4250, 146.6, 134.0],
  MEX: [708, 1058, 1090, 2320, 5650, 98.9, 144.0],
  IDN: [165, 755, 1059, 2120, 9850, 211.5, 317.0],
  KOR: [576, 1144, 1644, 2260, 3650, 47.0, 45.8],
  AUS: [415, 1148, 1330, 2150, 3950, 19.0, 34.5],
  ESP: [598, 1422, 1277, 2040, 3250, 40.6, 46.5],
  TUR: [274, 777, 720, 1740, 4650, 64.1, 91.5],
  SAU: [189, 528, 734, 1420, 3450, 20.7, 43.0],
  NLD: [417, 847, 914, 1410, 2350, 15.9, 18.8],
  CHE: [279, 599, 742, 1080, 1820, 7.2, 9.8],
  POL: [172, 479, 599, 1160, 2450, 38.3, 33.0],
  TWN: [331, 444, 673, 980, 1780, 22.3, 20.5],
  VNM: [31, 147, 346, 730, 3150, 79.9, 107.0],
  PHL: [81, 208, 362, 680, 2950, 78.0, 148.0],
  BGD: [53, 115, 374, 650, 2650, 127.7, 204.0],
  PAK: [82, 177, 300, 520, 2400, 154.4, 345.0],
  NGA: [69, 366, 432, 440, 3250, 122.9, 359.0],
  EGY: [100, 219, 384, 540, 2350, 71.4, 159.0],
  ZAF: [152, 417, 338, 490, 1450, 46.8, 73.5],
  ETH: [8, 30, 108, 255, 1380, 66.2, 212.0],
  ARE: [104, 290, 349, 690, 1680, 3.1, 13.5],
  SGP: [96, 240, 348, 680, 1340, 4.0, 6.4],
  MYS: [94, 255, 337, 575, 1650, 23.2, 41.0],
  THA: [126, 341, 500, 660, 1520, 63.0, 66.0],
  ARG: [284, 424, 386, 770, 1750, 37.1, 51.5],
  COL: [100, 287, 270, 520, 1480, 39.6, 57.0],
  CHL: [78, 218, 254, 410, 980, 15.3, 21.0],
  ISR: [136, 238, 413, 665, 1520, 6.3, 13.8],
  IRN: [110, 487, 240, 540, 1550, 65.5, 98.0],
};

const YEARS = [2000, 2005, 2010, 2015, 2020, 2026, 2030, 2040, 2050];

export function buildProjectionsRaw(
  iso3: string,
  region: Region,
  gdp2026: number,
  gdpGrowth: number,
  pop2026M: number
): ProjectionsProfile {
  const exact = CURATED_TRAJECTORIES[iso3];

  let gdp2000: number;
  let gdp2010: number;
  let gdp2020: number;
  let gdp2030: number;
  let gdp2050: number;
  let pop2000: number;
  let pop2050: number;

  if (exact) {
    [gdp2000, gdp2010, gdp2020, gdp2030, gdp2050, pop2000, pop2050] = exact;
  } else {
    const clampedGrowth = Math.max(0.5, Math.min(7.0, gdpGrowth > 0 ? gdpGrowth : 2.0));
    const histRate = Math.max(0.025, Math.min(0.075, clampedGrowth / 100 + 0.018));
    gdp2000 = Number(Math.max(0.03, gdp2026 / Math.pow(1 + histRate, 26)).toFixed(2));
    gdp2010 = Number(Math.max(gdp2000, gdp2026 / Math.pow(1 + histRate, 16)).toFixed(2));
    gdp2020 = Number(Math.max(gdp2010, gdp2026 / Math.pow(1 + histRate * 0.9, 6)).toFixed(2));

    const nearRate = Math.max(0.015, Math.min(0.075, (clampedGrowth + 1.4) / 100));
    const longRate = Math.max(0.018, Math.min(0.062, nearRate * 0.86));
    gdp2030 = Number((gdp2026 * Math.pow(1 + nearRate, 4)).toFixed(2));
    gdp2050 = Number((gdp2030 * Math.pow(1 + longRate, 20)).toFixed(2));

    const popGrowthHist =
      region === 'Africa' ? 0.025 : region === 'Middle East' ? 0.021 : region === 'Europe' ? 0.001 : 0.012;
    const popGrowthFut =
      region === 'Africa' ? 0.02 : region === 'Middle East' ? 0.013 : region === 'Europe' ? -0.002 : 0.005;
    pop2000 = Number(Math.max(0.001, pop2026M / Math.pow(1 + popGrowthHist, 26)).toFixed(2));
    pop2050 = Number(Math.max(0.001, pop2026M * Math.pow(1 + popGrowthFut, 24)).toFixed(2));
  }

  const gdp2005 = Number((gdp2000 + (gdp2010 - gdp2000) * 0.45).toFixed(2));
  const gdp2015 = Number((gdp2010 + (gdp2020 - gdp2010) * 0.52).toFixed(2));
  const gdp2040 = Number((gdp2030 * Math.pow(gdp2050 / Math.max(0.01, gdp2030), 0.46)).toFixed(2));

  const gdpByYear: Record<number, number> = {
    2000: gdp2000,
    2005: gdp2005,
    2010: gdp2010,
    2015: gdp2015,
    2020: gdp2020,
    2026: gdp2026,
    2030: gdp2030,
    2040: gdp2040,
    2050: gdp2050,
  };

  const interpPop = (year: number): number => {
    if (year <= 2026) {
      const t = (year - 2000) / 26;
      return Number((pop2000 + (pop2026M - pop2000) * t).toFixed(2));
    }
    const t = (year - 2026) / 24;
    return Number((pop2026M + (pop2050 - pop2026M) * t).toFixed(2));
  };

  const series: HistoricalPoint[] = YEARS.map((year) => ({
    year,
    gdpBillions: gdpByYear[year],
    populationM: interpPop(year),
    isProjected: year > 2026,
  }));

  const cagr2000to2026 = Number(
    ((Math.pow(Math.max(0.01, gdp2026) / Math.max(0.01, gdp2000), 1 / 26) - 1) * 100).toFixed(1)
  );
  const cagr2026to2050 = Number(
    ((Math.pow(Math.max(0.01, gdp2050) / Math.max(0.01, gdp2026), 1 / 24) - 1) * 100).toFixed(1)
  );

  return {
    series,
    gdp2030Billions: gdp2030,
    gdp2050Billions: gdp2050,
    rank2026: 0,
    rank2030: 0,
    rank2050: 0,
    cagr2000to2026,
    cagr2026to2050,
  };
}
