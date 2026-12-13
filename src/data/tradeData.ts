import { MaritimeRoute, Region, TradeChokepoint, TradeProfile } from '../types';

export const MARITIME_ROUTES: MaritimeRoute[] = [
  {
    id: 'asia-europe-suez',
    name: 'Asia–Europe Maritime Spine',
    corridor: 'East Asia → Strait of Malacca → Suez Canal → Northern Europe',
    annualValue: '$2.4T+ / yr',
    primaryCargo: 'Containers, electronics, machinery, LNG, refined fuels',
    coordinates: [
      [121.5, 31.2],  // Shanghai
      [114.2, 22.2],  // Hong Kong / Pearl River
      [104.5, 1.3],   // Singapore
      [99.8, 4.2],    // Strait of Malacca
      [80.0, 5.5],    // South of Sri Lanka
      [58.0, 14.5],   // Arabian Sea
      [43.4, 12.6],   // Bab-el-Mandeb
      [38.5, 20.5],   // Red Sea
      [32.5, 30.0],   // Suez Canal
      [18.0, 35.5],   // Central Mediterranean
      [-5.6, 36.0],   // Strait of Gibraltar
      [-9.5, 43.0],   // Atlantic Iberia
      [1.4, 51.0],    // English Channel
      [4.5, 51.9],    // Rotterdam
    ],
  },
  {
    id: 'persian-gulf-asia',
    name: 'Persian Gulf Energy Corridor',
    corridor: 'Strait of Hormuz → Arabian Sea → India & East Asia',
    annualValue: '$1.1T+ / yr',
    primaryCargo: 'Crude oil, liquefied natural gas (LNG), petrochemicals',
    coordinates: [
      [51.5, 26.2],   // Persian Gulf
      [56.4, 26.5],   // Strait of Hormuz
      [62.0, 22.0],   // Gulf of Oman
      [72.5, 18.5],   // Mumbai / West India
      [79.5, 6.0],    // Indian Ocean
      [98.0, 5.5],    // Malacca Approach
      [103.8, 1.2],   // Singapore
      [115.0, 15.0],  // South China Sea
      [130.0, 31.0],  // Korea / Japan Approach
      [139.8, 35.4],  // Tokyo Bay
    ],
  },
  {
    id: 'trans-atlantic',
    name: 'Trans-Atlantic Industrial Corridor',
    corridor: 'English Channel & Rotterdam → US East Coast',
    annualValue: '$1.3T+ / yr',
    primaryCargo: 'Pharmaceuticals, vehicles, aerospace, industrial machinery',
    coordinates: [
      [4.5, 51.9],    // Rotterdam
      [1.4, 51.0],    // English Channel
      [-10.0, 49.5],  // Celtic Sea
      [-32.0, 47.0],  // Mid-Atlantic
      [-55.0, 43.0],  // Grand Banks
      [-74.0, 40.6],  // New York / New Jersey
    ],
  },
  {
    id: 'panama-americas',
    name: 'Americas & Panama Inter-Oceanic Route',
    corridor: 'US East Coast → Panama Canal → Pacific Americas',
    annualValue: '$780B+ / yr',
    primaryCargo: 'LNG, grains, copper, containerized consumer goods',
    coordinates: [
      [-74.0, 40.6],  // New York
      [-79.5, 25.5],  // Florida Straits
      [-79.9, 9.3],   // Panama Canal Atlantic
      [-79.5, 8.9],   // Panama Canal Pacific
      [-84.0, 5.0],   // Eastern Pacific
      [-81.5, -12.0], // Callao / Peru
      [-73.5, -33.0], // Valparaíso / Chile
    ],
  },
  {
    id: 'trans-pacific-west',
    name: 'Trans-Pacific Trunk (Eastbound)',
    corridor: 'East Asia → North Pacific → US West Coast',
    annualValue: '$1.9T+ / yr',
    primaryCargo: 'Semiconductors, consumer electronics, EVs, apparel',
    coordinates: [
      [121.5, 31.2],  // Shanghai
      [139.8, 35.4],  // Tokyo
      [162.0, 42.0],  // West Pacific
      [179.0, 44.0],  // Dateline West
    ],
  },
  {
    id: 'trans-pacific-east',
    name: 'Trans-Pacific Trunk (Americas Approach)',
    corridor: 'North Pacific → Los Angeles & Panama',
    annualValue: '$1.9T+ / yr',
    primaryCargo: 'Electronics, industrial goods, agricultural exports',
    coordinates: [
      [-179.0, 44.0], // Dateline East
      [-150.0, 41.0], // Central North Pacific
      [-118.3, 33.7], // Los Angeles / Long Beach
      [-105.0, 19.0], // Manzanillo
      [-79.5, 8.9],   // Panama Pacific
    ],
  },
  {
    id: 'cape-good-hope',
    name: 'Cape of Good Hope Strategic Bypass',
    corridor: 'Indian Ocean → South Africa → Atlantic Europe',
    annualValue: '$620B+ / yr',
    primaryCargo: 'Diverted container ships, crude oil, iron ore, LNG',
    coordinates: [
      [58.0, 14.5],   // Arabian Sea
      [46.0, -10.0],  // Mozambique Channel North
      [35.0, -28.0],  // Durban Approach
      [18.4, -34.4],  // Cape of Good Hope
      [5.0, -15.0],   // South Atlantic
      [-17.5, 14.7],  // Dakar / West Africa
      [-9.5, 43.0],   // Atlantic Iberia
    ],
  },
];

export const TRADE_CHOKEPOINTS: TradeChokepoint[] = [
  {
    id: 'malacca',
    name: 'Strait of Malacca',
    region: 'Southeast Asia',
    coordinates: [101.4, 2.5],
    dailyTradeVolume: '$9.5B / day · ~16M barrels oil',
    globalShare: '~30% of global seaborne trade',
    riskLevel: 'Elevated',
    strategicImportance:
      'Primary maritime artery linking the Indian Ocean to the South China Sea and East Asia; vital energy lifeline for China, Japan, and South Korea.',
    keyCommodities: ['Crude Oil & LNG', 'Semiconductors & Electronics', 'Containerized Goods'],
    adjacentIsos: ['SGP', 'MYS', 'IDN'],
  },
  {
    id: 'suez',
    name: 'Suez Canal',
    region: 'Middle East / North Africa',
    coordinates: [32.35, 30.45],
    dailyTradeVolume: '$9.6B / day · ~50–60 vessels',
    globalShare: '~12% of total world trade',
    riskLevel: 'High',
    strategicImportance:
      'Shortest maritime link between Europe and Asia, shaving ~10–14 days off voyages around Africa; vulnerable to Red Sea security disruptions.',
    keyCommodities: ['Containerized Freight', 'Refined Petroleum', 'European Machinery'],
    adjacentIsos: ['EGY', 'ISR', 'SAU'],
  },
  {
    id: 'hormuz',
    name: 'Strait of Hormuz',
    region: 'Persian Gulf',
    coordinates: [56.3, 26.55],
    dailyTradeVolume: '$1.8B+ energy / day · ~20.5M bpd',
    globalShare: '~21% of global petroleum & 20% LNG',
    riskLevel: 'High',
    strategicImportance:
      'The world’s most critical oil and LNG transit bottleneck connecting Persian Gulf producers to global energy markets with minimal overland alternatives.',
    keyCommodities: ['Crude Oil', 'Liquefied Natural Gas (LNG)', 'Petrochemicals'],
    adjacentIsos: ['IRN', 'OMN', 'ARE', 'SAU', 'QAT'],
  },
  {
    id: 'bab-el-mandeb',
    name: 'Bab-el-Mandeb Strait',
    region: 'Red Sea / Horn of Africa',
    coordinates: [43.35, 12.6],
    dailyTradeVolume: '$3.2B / day · ~8.6M barrels oil',
    globalShare: '~10% of seaborne petroleum & Suez gateway',
    riskLevel: 'High',
    strategicImportance:
      'Narrow 29 km southern entrance to the Red Sea; missile and drone attacks from Yemen have forced major container lines to reroute around Africa.',
    keyCommodities: ['Crude Oil', 'Asia–Europe Containers', 'Grain & Fertilizers'],
    adjacentIsos: ['YEM', 'DJI', 'ERI', 'SAU'],
  },
  {
    id: 'panama',
    name: 'Panama Canal',
    region: 'Central America',
    coordinates: [-79.7, 9.1],
    dailyTradeVolume: '$750M / day · ~34–38 vessels',
    globalShare: '~5% of global maritime trade',
    riskLevel: 'Elevated',
    strategicImportance:
      'Essential Atlantic–Pacific shortcut serving ~40% of US container traffic and East Coast LNG exports to Asia; increasingly sensitive to El Niño water levels.',
    keyCommodities: ['US LNG & Grain', 'Asian Consumer Goods', 'Copper & Vehicles'],
    adjacentIsos: ['PAN', 'USA', 'COL'],
  },
  {
    id: 'english-channel',
    name: 'English Channel (Dover Strait)',
    region: 'Northern Europe',
    coordinates: [1.4, 51.05],
    dailyTradeVolume: '$4.5B+ / day · ~500 vessels',
    globalShare: 'Busiest shipping lane in the world',
    riskLevel: 'Moderate',
    strategicImportance:
      'Gateway linking North Sea mega-ports (Rotterdam, Antwerp, Hamburg) and the UK with global Atlantic and Suez trade corridors.',
    keyCommodities: ['Automotive & Machinery', 'Pharmaceuticals', 'Chemicals & Energy'],
    adjacentIsos: ['GBR', 'FRA', 'NLD', 'BEL'],
  },
  {
    id: 'bosporus',
    name: 'Turkish Straits (Bosporus)',
    region: 'Black Sea / Mediterranean',
    coordinates: [29.05, 41.15],
    dailyTradeVolume: '$680M / day · ~3M barrels oil',
    globalShare: 'Key Black Sea grain & Caspian oil exit',
    riskLevel: 'Elevated',
    strategicImportance:
      'Only maritime outlet for Black Sea states, vital for Ukrainian/Russian grain exports and Kazakh/Russian crude shipments under the Montreux Convention.',
    keyCommodities: ['Wheat & Grain', 'Crude Oil', 'Steel & Fertilizers'],
    adjacentIsos: ['TUR', 'UKR', 'RUS', 'ROU'],
  },
  {
    id: 'cape-good-hope',
    name: 'Cape of Good Hope',
    region: 'Southern Africa',
    coordinates: [18.45, -34.35],
    dailyTradeVolume: '$1.7B+ / day (surges during Red Sea crises)',
    globalShare: 'Primary global fallback route for Suez',
    riskLevel: 'Moderate',
    strategicImportance:
      'Open-ocean strategic safety valve absorbing diverted Asia–Europe shipping whenever Suez or Bab-el-Mandeb transit is threatened.',
    keyCommodities: ['Diverted Containers', 'Crude Oil & LNG', 'Iron Ore & Coal'],
    adjacentIsos: ['ZAF', 'NAM'],
  },
];

type CuratedTradeEntry = [
  exportsB: number,
  importsB: number,
  topExports: [string, string, string],
  topImports: [string, string, string],
  topPartners: [string, string, string, string, string],
];

const CURATED_TRADE: Record<string, CuratedTradeEntry> = {
  USA: [3053, 3832, ['Refined Petroleum & LNG', 'Aerospace & Machinery', 'Pharmaceuticals & Semiconductors'], ['Consumer Electronics', 'Vehicles & Auto Parts', 'Industrial Machinery'], ['MEX', 'CAN', 'CHN', 'DEU', 'JPN']],
  CHN: [3580, 2590, ['Electronics & Smartphones', 'Industrial Machinery & EVs', 'Textiles & Solar Panels'], ['Semiconductors & Chips', 'Crude Oil & Iron Ore', 'Agricultural Soybeans'], ['USA', 'JPN', 'KOR', 'VNM', 'DEU']],
  DEU: [1688, 1462, ['Motor Vehicles & Parts', 'Industrial Machinery', 'Pharmaceuticals & Chemicals'], ['Electronics & Computers', 'Crude Oil & Natural Gas', 'Auto Components'], ['USA', 'CHN', 'NLD', 'FRA', 'POL']],
  JPN: [717, 751, ['Automobiles & Parts', 'Semiconductor Equipment', 'Precision Machinery'], ['Crude Oil & LNG', 'Integrated Circuits', 'Pharmaceuticals & Coal'], ['CHN', 'USA', 'AUS', 'KOR', 'TWN']],
  IND: [778, 854, ['IT & Digital Services', 'Refined Petroleum & Pharma', 'Electronics & Gems'], ['Crude Oil & Coal', 'Gold & Precious Metals', 'Electronic Components'], ['USA', 'CHN', 'ARE', 'RUS', 'SAU']],
  GBR: [1085, 1132, ['Financial & Business Services', 'Pharmaceuticals & Aerospace', 'Machinery & Vehicles'], ['Vehicles & Machinery', 'Refined Fuel & Gas', 'Electronics & Food'], ['USA', 'DEU', 'NLD', 'FRA', 'CHN']],
  FRA: [1012, 1094, ['Aerospace & Aircraft', 'Luxury Goods & Cosmetics', 'Pharmaceuticals & Wine'], ['Crude Oil & Gas', 'Vehicles & Auto Parts', 'Industrial Electronics'], ['DEU', 'USA', 'ITA', 'BEL', 'ESP']],
  ITA: [677, 639, ['Industrial Machinery', 'Pharmaceuticals & Fashion', 'Vehicles & Food Products'], ['Natural Gas & Crude Oil', 'Vehicles & Chemicals', 'Electronic Equipment'], ['DEU', 'FRA', 'USA', 'ESP', 'CHE']],
  NLD: [935, 842, ['Semiconductor Lithography', 'Refined Petroleum & Chemicals', 'Agri-Tech & Dairy'], ['Crude Oil & Energy', 'Electronics & Computers', 'Industrial Machinery'], ['DEU', 'BEL', 'GBR', 'USA', 'FRA']],
  KOR: [683, 632, ['Semiconductors & Memory', 'Automobiles & EVs', 'Ships & Display Panels'], ['Crude Oil & LNG', 'Semiconductor Equipment', 'Coal & Industrial Metals'], ['CHN', 'USA', 'VNM', 'JPN', 'AUS']],
  CAN: [569, 571, ['Crude Oil & Natural Gas', 'Motor Vehicles & Parts', 'Potash, Lumber & Wheat'], ['Vehicles & Auto Parts', 'Industrial Machinery', 'Consumer Electronics'], ['USA', 'CHN', 'MEX', 'GBR', 'JPN']],
  MEX: [593, 598, ['Motor Vehicles & Auto Parts', 'Electronics & Computers', 'Medical Instruments'], ['Electronic Components', 'Refined Petroleum', 'Machinery & Plastics'], ['USA', 'CHN', 'CAN', 'DEU', 'JPN']],
  BRA: [339, 241, ['Soybeans & Agricultural Goods', 'Crude Oil', 'Iron Ore & Meat'], ['Refined Fuel & Fertilizers', 'Industrial Machinery', 'Electronics & Chemicals'], ['CHN', 'USA', 'ARG', 'NLD', 'DEU']],
  RUS: [425, 304, ['Crude Oil & Refined Fuel', 'Natural Gas & Metals', 'Wheat & Fertilizers'], ['Industrial Machinery', 'Vehicles & Electronics', 'Pharmaceuticals'], ['CHN', 'IND', 'TUR', 'BLR', 'KAZ']],
  ESP: [422, 463, ['Automobiles & Components', 'Pharmaceuticals & Olive Oil', 'Refined Fuels & Tourism'], ['Crude Oil & Natural Gas', 'Auto Parts & Machinery', 'Electronics'], ['FRA', 'DEU', 'ITA', 'PRT', 'GBR']],
  AUS: [371, 294, ['Iron Ore & Lithium', 'Liquefied Natural Gas & Coal', 'Gold & Beef'], ['Passenger Vehicles', 'Refined Petroleum', 'Telecom & Electronics'], ['CHN', 'JPN', 'KOR', 'USA', 'IND']],
  SGP: [515, 456, ['Integrated Circuits', 'Refined Petroleum', 'Pharmaceuticals & Finance'], ['Electronic Components', 'Crude Petroleum', 'Industrial Machinery'], ['CHN', 'MYS', 'USA', 'TWN', 'IDN']],
  CHE: [421, 365, ['Pharmaceuticals & Vaccines', 'Precision Watches & Instruments', 'Gold & Chemicals'], ['Precious Metals & Pharma', 'Vehicles & Machinery', 'Energy & Electronics'], ['DEU', 'USA', 'ITA', 'FRA', 'CHN']],
  ARE: [598, 495, ['Crude Oil & Refined Fuels', 'Gold, Diamonds & Aluminum', 'Re-export Electronics'], ['Gold & Jewelry', 'Electronics & Vehicles', 'Machinery & Aircraft'], ['IND', 'CHN', 'SAU', 'USA', 'IRQ']],
  SAU: [322, 208, ['Crude Petroleum', 'Refined Fuels & LNG', 'Petrochemicals & Plastics'], ['Industrial Machinery', 'Vehicles & Defense Systems', 'Electronics & Food'], ['CHN', 'IND', 'JPN', 'KOR', 'USA']],
  TWN: [475, 394, ['Advanced Semiconductors', 'AI Servers & Computers', 'Petrochemicals'], ['Semiconductor Equipment', 'Crude Oil & LNG', 'Electronic Parts'], ['CHN', 'USA', 'JPN', 'SGP', 'KOR']],
  VNM: [405, 381, ['Smartphones & Electronics', 'Textiles & Footwear', 'Machinery & Furniture'], ['Integrated Circuits', 'Industrial Machinery', 'Fabrics & Plastics'], ['USA', 'CHN', 'KOR', 'JPN', 'TWN']],
  POL: [381, 369, ['Auto Parts & EV Batteries', 'Machinery & Electronics', 'Furniture & Food'], ['Crude Oil & Gas', 'Auto Components', 'Machinery & Pharmaceuticals'], ['DEU', 'CZE', 'FRA', 'GBR', 'ITA']],
  TUR: [262, 344, ['Motor Vehicles & Parts', 'Machinery & Textiles', 'Iron, Steel & Defense Tech'], ['Crude Oil & Natural Gas', 'Gold & Machinery', 'Electronics & Chemicals'], ['DEU', 'USA', 'GBR', 'ITA', 'RUS']],
  IDN: [265, 222, ['Coal & Palm Oil', 'Nickel & Processed Metals', 'Electronics & Apparel'], ['Refined Petroleum', 'Industrial Machinery', 'Electronics & Grains'], ['CHN', 'USA', 'JPN', 'IND', 'SGP']],
  THA: [298, 289, ['Electronics & Hard Drives', 'Automobiles & Pickups', 'Rubber & Processed Food'], ['Crude Oil & Gas', 'Integrated Circuits', 'Machinery & Steel'], ['USA', 'CHN', 'JPN', 'MYS', 'VNM']],
  MYS: [312, 266, ['Semiconductors & Electronics', 'Refined Petroleum & LNG', 'Palm Oil & Medical Gloves'], ['Electronic Components', 'Refined Petroleum', 'Machinery & Plastics'], ['CHN', 'SGP', 'USA', 'TWN', 'JPN']],
  BEL: [524, 512, ['Pharmaceuticals & Vaccines', 'Diamonds & Chemicals', 'Refined Petroleum & Vehicles'], ['Natural Gas & Crude Oil', 'Pharmaceuticals', 'Vehicles & Machinery'], ['DEU', 'NLD', 'FRA', 'USA', 'GBR']],
  IRL: [226, 152, ['Biopharmaceuticals', 'Software & Cloud Services', 'Medical Devices'], ['Aircraft & Leasing Assets', 'Electronics & Machinery', 'Refined Fuel'], ['USA', 'GBR', 'DEU', 'NLD', 'BEL']],
  SWE: [204, 193, ['Industrial Machinery', 'Motor Vehicles & Trucks', 'Pharmaceuticals & Paper'], ['Crude Oil & Refined Fuel', 'Auto Parts & Electronics', 'Machinery'], ['DEU', 'NOR', 'USA', 'DNK', 'NLD']],
  NOR: [176, 102, ['Natural Gas & Crude Oil', 'Seafood & Salmon', 'Aluminum & Maritime Tech'], ['Electric Vehicles', 'Machinery & Ships', 'Electronics & Food'], ['GBR', 'DEU', 'SWE', 'NLD', 'USA']],
  QAT: [98, 34, ['Liquefied Natural Gas (LNG)', 'Crude Petroleum', 'Petrochemicals & Fertilizers'], ['Machinery & Turbines', 'Aircraft & Vehicles', 'Electronics & Food'], ['CHN', 'IND', 'KOR', 'JPN', 'GBR']],
  ISR: [148, 134, ['Cybersecurity & Software', 'Semiconductors & Pharma', 'Cut Diamonds & Defense Tech'], ['Electronic Components', 'Vehicles & Machinery', 'Crude Oil & Diamonds'], ['USA', 'CHN', 'DEU', 'IRL', 'NLD']],
  EGY: [54, 83, ['Natural Gas & Petroleum', 'Fertilizers & Plastics', 'Textiles & Agricultural Produce'], ['Wheat & Corn', 'Refined Petroleum', 'Machinery & Pharmaceuticals'], ['CHN', 'SAU', 'USA', 'TUR', 'ITA']],
  ZAF: [111, 107, ['Platinum & Gold', 'Iron Ore & Coal', 'Motor Vehicles & Citrus'], ['Refined Petroleum', 'Industrial Machinery', 'Electronics & Vehicles'], ['CHN', 'USA', 'DEU', 'JPN', 'IND']],
  NGA: [59, 53, ['Crude Petroleum', 'Liquefied Natural Gas', 'Cocoa & Fertilizers'], ['Refined Fuels', 'Machinery & Vehicles', 'Wheat & Pharmaceuticals'], ['IND', 'ESP', 'USA', 'CHN', 'NLD']],
  ARG: [79, 61, ['Soybean Meal & Corn', 'Crude Oil & Lithium', 'Beef & Vehicles'], ['Auto Parts & Machinery', 'Refined Energy & LNG', 'Chemicals & Electronics'], ['BRA', 'CHN', 'USA', 'CHL', 'IND']],
  CHL: [98, 82, ['Copper & Lithium', 'Salmon & Fresh Fruit', 'Wood Pulp & Wine'], ['Refined Petroleum', 'Vehicles & Machinery', 'Consumer Electronics'], ['CHN', 'USA', 'JPN', 'BRA', 'KOR']],
  COL: [50, 62, ['Crude Petroleum & Coal', 'Coffee & Cut Flowers', 'Gold & Emeralds'], ['Refined Fuels', 'Vehicles & Machinery', 'Electronics & Plastics'], ['USA', 'CHN', 'PAN', 'MEX', 'BRA']],
  PER: [67, 51, ['Copper & Gold', 'Zinc & Natural Gas', 'Blueberries & Avocados'], ['Refined Petroleum', 'Machinery & Vehicles', 'Electronics & Plastics'], ['CHN', 'USA', 'IND', 'CAN', 'JPN']],
  PHL: [74, 126, ['Semiconductors & Wiring', 'IT-BPO Services', 'Coconut Oil & Copper'], ['Electronic Parts', 'Refined Petroleum', 'Machinery & Rice'], ['CHN', 'USA', 'JPN', 'SGP', 'KOR']],
  BGD: [55, 67, ['Ready-Made Garments', 'Knitwear & Textiles', 'Leather Goods & Jute'], ['Cotton & Fabrics', 'Refined Petroleum', 'Machinery & Grains'], ['USA', 'DEU', 'CHN', 'IND', 'GBR']],
  PAK: [31, 54, ['Textiles & Apparel', 'Basmati Rice & Sugar', 'Surgical Instruments & IT'], ['Crude Oil & LNG', 'Machinery & Chemicals', 'Palm Oil & Electronics'], ['USA', 'CHN', 'ARE', 'GBR', 'DEU']],
  IRN: [88, 66, ['Crude Petroleum', 'Petrochemicals & Polymers', 'Steel & Pistachios'], ['Industrial Machinery', 'Grain & Corn', 'Auto Parts & Electronics'], ['CHN', 'IRQ', 'TUR', 'ARE', 'RUS']],
  UKR: [42, 68, ['Wheat, Corn & Sunflower Oil', 'Iron Ore & Steel', 'IT & Software Services'], ['Refined Fuels & Energy', 'Defense & Machinery', 'Vehicles & Pharmaceuticals'], ['POL', 'CHN', 'ROU', 'DEU', 'TUR']],
  KAZ: [79, 61, ['Crude Oil & Uranium', 'Copper & Ferroalloys', 'Wheat & Natural Gas'], ['Machinery & Vehicles', 'Electronics & Telecom', 'Pharmaceuticals'], ['CHN', 'RUS', 'ITA', 'NLD', 'TUR']],
  MAR: [44, 69, ['Automobiles & Wiring', 'Phosphates & Fertilizers', 'Aerospace Parts & Textiles'], ['Refined Energy & Gas', 'Auto Components', 'Wheat & Machinery'], ['ESP', 'FRA', 'USA', 'CHN', 'DEU']],
  NZL: [44, 49, ['Dairy & Milk Powder', 'Beef, Lamb & Kiwifruit', 'Timber & Wine'], ['Vehicles & Machinery', 'Refined Petroleum', 'Electronics & Pharma'], ['CHN', 'AUS', 'USA', 'JPN', 'KOR']],
};

const REGION_DEFAULTS: Record<
  Region,
  {
    exports: [string, string, string];
    imports: [string, string, string];
    partners: [string, string, string, string, string];
  }
> = {
  Europe: {
    exports: ['Industrial Machinery & Parts', 'Pharmaceuticals & Chemicals', 'Processed Foods & Services'],
    imports: ['Refined Energy & Gas', 'Vehicles & Electronics', 'Industrial Equipment'],
    partners: ['DEU', 'FRA', 'ITA', 'NLD', 'USA'],
  },
  Asia: {
    exports: ['Manufactured Goods & Textiles', 'Electronics & Commodities', 'Agricultural Products'],
    imports: ['Refined Fuels & Energy', 'Industrial Machinery', 'Electronic Components'],
    partners: ['CHN', 'USA', 'JPN', 'SGP', 'IND'],
  },
  'North America': {
    exports: ['Agricultural Produce & Tourism', 'Light Manufacturing', 'Minerals & Fuels'],
    imports: ['Refined Petroleum', 'Vehicles & Machinery', 'Consumer Electronics'],
    partners: ['USA', 'MEX', 'CAN', 'CHN', 'BRA'],
  },
  'South America': {
    exports: ['Agricultural Commodities', 'Minerals & Energy', 'Processed Foods'],
    imports: ['Refined Fuels', 'Industrial Machinery', 'Vehicles & Electronics'],
    partners: ['CHN', 'USA', 'BRA', 'ARG', 'DEU'],
  },
  'Middle East': {
    exports: ['Hydrocarbons & Petrochemicals', 'Minerals & Fertilizers', 'Logistics & Services'],
    imports: ['Industrial Machinery', 'Food & Grains', 'Vehicles & Electronics'],
    partners: ['CHN', 'ARE', 'SAU', 'IND', 'USA'],
  },
  Africa: {
    exports: ['Energy & Raw Minerals', 'Cocoa, Coffee & Agriculture', 'Gold & Metals'],
    imports: ['Refined Petroleum', 'Machinery & Vehicles', 'Food Grains & Medicine'],
    partners: ['CHN', 'IND', 'ZAF', 'FRA', 'USA'],
  },
  Oceania: {
    exports: ['Seafood & Agriculture', 'Minerals & Timber', 'Tourism Services'],
    imports: ['Refined Fuels', 'Machinery & Vehicles', 'Packaged Foods'],
    partners: ['AUS', 'CHN', 'NZL', 'JPN', 'USA'],
  },
};

export function buildTradeProfile(
  iso3: string,
  region: Region,
  gdpBillions: number,
  perCapitaUsd: number
): TradeProfile {
  const exact = CURATED_TRADE[iso3];
  if (exact) {
    return {
      exportsBillions: exact[0],
      importsBillions: exact[1],
      tradeBalanceBillions: Number((exact[0] - exact[1]).toFixed(1)),
      topExports: exact[2],
      topImports: exact[3],
      topPartners: exact[4],
    };
  }

  const regional = REGION_DEFAULTS[region];
  const openness = perCapitaUsd > 25000 ? 0.44 : perCapitaUsd > 8000 ? 0.34 : 0.26;
  const exportRatio = perCapitaUsd > 25000 ? 1.04 : 0.88;
  const exportsBillions = Number(Math.max(0.05, gdpBillions * openness * exportRatio).toFixed(2));
  const importsBillions = Number(Math.max(0.06, gdpBillions * openness).toFixed(2));
  const partners = regional.partners.filter((p) => p !== iso3);
  if (partners.length < 5) {
    const fallback = ['USA', 'CHN', 'DEU', 'GBR', 'JPN', 'IND'].find(
      (p) => p !== iso3 && !partners.includes(p)
    );
    if (fallback) partners.push(fallback);
  }

  return {
    exportsBillions,
    importsBillions,
    tradeBalanceBillions: Number((exportsBillions - importsBillions).toFixed(2)),
    topExports: regional.exports,
    topImports: regional.imports,
    topPartners: partners.slice(0, 5),
  };
}
