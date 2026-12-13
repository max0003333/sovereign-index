import { LandCorridor, LandCorridorMode, LandTransportProfile, Region } from '../types';

export const MAJOR_LAND_CORRIDORS: LandCorridor[] = [
  {
    id: 'trans-siberian',
    name: 'Trans-Siberian Railway',
    shortName: 'Trans-Siberian Rail',
    mode: 'Transcontinental Rail',
    region: 'Eurasia',
    lengthKm: 9289,
    maxSpeedKmh: 140,
    endpoints: 'Moscow ↔ Vladivostok',
    focusCoords: [88, 55],
    coordinates: [
      [37.6, 55.8], // Moscow
      [44.0, 56.3], // Nizhny Novgorod
      [60.6, 56.8], // Yekaterinburg
      [73.4, 55.0], // Omsk
      [82.9, 55.0], // Novosibirsk
      [92.9, 56.0], // Krasnoyarsk
      [104.3, 52.3], // Irkutsk
      [113.5, 52.0], // Chita
      [135.1, 48.5], // Khabarovsk
      [131.9, 43.1], // Vladivostok
    ],
    connectedIsos: ['RUS', 'MNG', 'CHN'],
    strategicImportance:
      'World’s longest continuous single-nation railway spanning eight time zones, anchoring Eurasian overland freight between Europe, Siberia, and the Pacific.',
  },
  {
    id: 'china-europe-rail',
    name: 'China–Europe Rail Express (New Eurasian Land Bridge)',
    shortName: 'China–Europe Rail',
    mode: 'Transcontinental Rail',
    region: 'Asia – Europe',
    lengthKm: 11500,
    maxSpeedKmh: 120,
    endpoints: 'Chongqing / Yiwu ↔ Duisburg / Madrid',
    focusCoords: [65, 48],
    coordinates: [
      [120.1, 29.3], // Yiwu
      [108.9, 34.3], // Xi'an
      [94.7, 40.1], // Dunhuang / Hexi
      [87.6, 43.8], // Urumqi
      [76.9, 43.2], // Almaty
      [71.4, 51.2], // Astana
      [55.1, 51.8], // Orenburg
      [37.6, 55.8], // Moscow
      [27.6, 53.9], // Minsk
      [21.0, 52.2], // Warsaw
      [13.4, 52.5], // Berlin
      [6.8, 51.4], // Duisburg
    ],
    connectedIsos: ['CHN', 'KAZ', 'RUS', 'BLR', 'POL', 'DEU'],
    strategicImportance:
      'Primary overland container rail bridge linking East Asian manufacturing hubs to Western Europe in 14–18 days, roughly half the time of maritime shipping.',
  },
  {
    id: 'pan-american-highway',
    name: 'Pan-American Highway',
    shortName: 'Pan-American Hwy',
    mode: 'Continental Highway',
    region: 'Americas',
    lengthKm: 30000,
    endpoints: 'Prudhoe Bay (Alaska) ↔ Ushuaia (Argentina)',
    focusCoords: [-82, 4],
    coordinates: [
      [-148.4, 70.2], // Prudhoe Bay
      [-147.7, 64.8], // Fairbanks
      [-123.1, 49.3], // Vancouver
      [-118.2, 34.1], // Los Angeles
      [-103.3, 20.7], // Guadalajara
      [-99.1, 19.4], // Mexico City
      [-90.5, 14.6], // Guatemala City
      [-79.5, 9.0], // Panama City
      [-74.1, 4.7], // Bogota
      [-78.5, -0.2], // Quito
      [-77.0, -12.0], // Lima
      [-70.7, -33.4], // Santiago
      [-58.4, -34.6], // Buenos Aires
      [-68.3, -54.8], // Ushuaia
    ],
    connectedIsos: ['USA', 'CAN', 'MEX', 'GTM', 'PAN', 'COL', 'ECU', 'PER', 'CHL', 'ARG'],
    strategicImportance:
      'World’s longest motorable highway network stretching across North, Central, and South America, broken only by the 106 km Darién Gap rainforest.',
  },
  {
    id: 'trans-african-north-south',
    name: 'Trans-African Highway 4 (Cairo–Cape Town)',
    shortName: 'Cairo–Cape Town Hwy',
    mode: 'Continental Highway',
    region: 'Africa',
    lengthKm: 10228,
    endpoints: 'Cairo ↔ Nairobi ↔ Cape Town',
    focusCoords: [32, -4],
    coordinates: [
      [31.2, 30.0], // Cairo
      [32.5, 15.6], // Khartoum
      [38.7, 9.0], // Addis Ababa
      [36.8, -1.3], // Nairobi
      [35.7, -6.2], // Dodoma
      [28.3, -15.4], // Lusaka
      [25.9, -24.6], // Gaborone
      [28.0, -26.2], // Johannesburg
      [18.4, -33.9], // Cape Town
    ],
    connectedIsos: ['EGY', 'SDN', 'ETH', 'KEN', 'TZA', 'ZMB', 'ZWE', 'BWA', 'ZAF'],
    strategicImportance:
      'Backbone north-south corridor linking Mediterranean Egypt through East African trade hubs to South Africa’s industrial ports under AfCFTA.',
  },
  {
    id: 'trans-african-east-west',
    name: 'Trans-African Highway 8 (Lagos–Mombasa)',
    shortName: 'Lagos–Mombasa Hwy',
    mode: 'Continental Highway',
    region: 'Africa',
    lengthKm: 6259,
    endpoints: 'Lagos ↔ Yaoundé ↔ Kampala ↔ Mombasa',
    focusCoords: [20, 2],
    coordinates: [
      [3.4, 6.5], // Lagos
      [11.5, 3.9], // Yaounde
      [18.6, 4.4], // Bangui
      [25.2, 0.5], // Kisangani
      [32.6, 0.3], // Kampala
      [36.8, -1.3], // Nairobi
      [39.7, -4.0], // Mombasa
    ],
    connectedIsos: ['NGA', 'CMR', 'CAF', 'COD', 'UGA', 'KEN'],
    strategicImportance:
      'Equatorial Atlantic-to-Indian Ocean highway connecting West Africa’s largest commercial hub to East Africa’s primary deep-water seaport.',
  },
  {
    id: 'european-hsr',
    name: 'European High-Speed Rail Network (TEN-T)',
    shortName: 'Europe High-Speed Rail',
    mode: 'High-Speed Rail',
    region: 'Europe',
    lengthKm: 11800,
    maxSpeedKmh: 320,
    endpoints: 'London · Madrid · Paris · Frankfurt · Milan',
    focusCoords: [5, 47],
    coordinates: [
      [-3.7, 40.4], // Madrid
      [2.2, 41.4], // Barcelona
      [4.8, 45.8], // Lyon
      [2.3, 48.9], // Paris
      [-0.1, 51.5], // London
      [2.3, 48.9], // Paris hub
      [4.4, 50.8], // Brussels
      [4.9, 52.4], // Amsterdam
      [8.7, 50.1], // Frankfurt
      [11.6, 48.1], // Munich
      [8.5, 47.4], // Zurich
      [9.2, 45.5], // Milan
      [12.5, 41.9], // Rome
    ],
    connectedIsos: ['ESP', 'FRA', 'GBR', 'BEL', 'NLD', 'DEU', 'CHE', 'ITA'],
    strategicImportance:
      'Interconnected cross-border TGV, AVE, ICE, Eurostar, and Frecciarossa network uniting Europe’s core capitals at up to 320 km/h.',
  },
  {
    id: 'india-golden-quadrilateral',
    name: 'India Golden Quadrilateral & Dedicated Freight Corridors',
    shortName: 'India GQ & DFC',
    mode: 'Rail & Highway Corridor',
    region: 'South Asia',
    lengthKm: 8689,
    maxSpeedKmh: 160,
    endpoints: 'Delhi ↔ Mumbai ↔ Chennai ↔ Kolkata',
    focusCoords: [79, 21],
    coordinates: [
      [77.2, 28.6], // Delhi
      [72.6, 23.0], // Ahmedabad
      [72.9, 19.1], // Mumbai
      [77.6, 13.0], // Bengaluru
      [80.3, 13.1], // Chennai
      [83.3, 17.7], // Visakhapatnam
      [88.4, 22.6], // Kolkata
      [83.0, 25.3], // Varanasi
      [77.2, 28.6], // Delhi loop
    ],
    connectedIsos: ['IND'],
    strategicImportance:
      'India’s 5,846 km four-to-six-lane expressway loop paired with 2,843 km of double-stack electrified Dedicated Freight Corridors linking its four mega-metros.',
  },
  {
    id: 'china-hsr-backbone',
    name: 'China National High-Speed Rail Backbone (Eight Vertical & Horizontal)',
    shortName: 'China HSR Grid',
    mode: 'High-Speed Rail',
    region: 'East Asia',
    lengthKm: 46000,
    maxSpeedKmh: 350,
    endpoints: 'Beijing ↔ Shanghai · Guangzhou ↔ Hong Kong',
    focusCoords: [114, 31],
    coordinates: [
      [116.4, 39.9], // Beijing
      [117.0, 36.7], // Jinan
      [118.8, 32.1], // Nanjing
      [121.5, 31.2], // Shanghai
      [120.2, 30.3], // Hangzhou
      [114.3, 30.6], // Wuhan
      [113.3, 23.1], // Guangzhou
      [114.1, 22.5], // Shenzhen / HK
      [104.1, 30.7], // Chengdu
    ],
    connectedIsos: ['CHN'],
    strategicImportance:
      'Accounts for over two-thirds of the world’s high-speed rail trackage, moving over 3 billion annual rail passengers at up to 350 km/h.',
  },
  {
    id: 'us-transcontinental-interstate',
    name: 'US Interstate & Transcontinental Freight Rail Spine',
    shortName: 'US Interstate & Rail',
    mode: 'Rail & Highway Corridor',
    region: 'North America',
    lengthKm: 4850,
    maxSpeedKmh: 240,
    endpoints: 'New York ↔ Chicago ↔ Denver ↔ Los Angeles',
    focusCoords: [-96, 39],
    coordinates: [
      [-74.0, 40.7], // New York
      [-77.0, 38.9], // Washington DC
      [-83.0, 42.3], // Detroit
      [-87.6, 41.9], // Chicago
      [-95.9, 41.3], // Omaha
      [-105.0, 39.7], // Denver
      [-111.9, 40.8], // Salt Lake City
      [-118.2, 34.1], // Los Angeles
      [-122.4, 37.8], // San Francisco
    ],
    connectedIsos: ['USA', 'CAN'],
    strategicImportance:
      'Combines the world’s largest Class I freight rail network (220,000+ km) and 78,000 km Interstate Highway System moving continental North American commerce.',
  },
  {
    id: 'japan-shinkansen',
    name: 'Japan Shinkansen High-Speed Spine',
    shortName: 'Japan Shinkansen',
    mode: 'High-Speed Rail',
    region: 'East Asia',
    lengthKm: 3123,
    maxSpeedKmh: 320,
    endpoints: 'Fukuoka ↔ Osaka ↔ Tokyo ↔ Sapporo',
    focusCoords: [138, 36],
    coordinates: [
      [130.4, 33.6], // Fukuoka
      [132.5, 34.4], // Hiroshima
      [135.5, 34.7], // Osaka
      [136.9, 35.2], // Nagoya
      [139.7, 35.7], // Tokyo
      [140.9, 38.3], // Sendai
      [140.7, 41.8], // Hakodate
      [141.3, 43.1], // Sapporo
    ],
    connectedIsos: ['JPN'],
    strategicImportance:
      'Global pioneer of high-speed bullet trains (since 1964) renowned for near-zero delay reliability and 320 km/h earthquake-protected operations.',
  },
  {
    id: 'gcc-middle-east-corridor',
    name: 'Arabian Peninsula–Mediterranean Multimodal Corridor (GCC / IMEC)',
    shortName: 'GCC–Med Corridor',
    mode: 'Rail & Highway Corridor',
    region: 'Middle East',
    lengthKm: 2950,
    maxSpeedKmh: 300,
    endpoints: 'Abu Dhabi ↔ Riyadh ↔ Amman ↔ Istanbul',
    focusCoords: [42, 29],
    coordinates: [
      [54.4, 24.5], // Abu Dhabi
      [50.1, 26.4], // Dammam
      [46.7, 24.7], // Riyadh
      [39.2, 21.5], // Jeddah / Haramain
      [35.9, 31.9], // Amman
      [34.9, 32.8], // Haifa
      [32.9, 39.9], // Ankara
      [29.0, 41.0], // Istanbul
    ],
    connectedIsos: ['ARE', 'SAU', 'JOR', 'ISR', 'TUR'],
    strategicImportance:
      'Emerging rail and expressway bridge connecting Persian Gulf ports and Saudi Arabia’s Haramain HSR to the Eastern Mediterranean and Europe.',
  },
  {
    id: 'trans-australian-corridor',
    name: 'Trans-Australian Railway & National Highway 1',
    shortName: 'Trans-Australian',
    mode: 'Rail & Highway Corridor',
    region: 'Oceania',
    lengthKm: 4352,
    endpoints: 'Perth ↔ Adelaide ↔ Melbourne ↔ Sydney',
    focusCoords: [134, -31],
    coordinates: [
      [115.9, -32.0], // Perth
      [121.5, -30.7], // Kalgoorlie
      [138.6, -34.9], // Adelaide
      [145.0, -37.8], // Melbourne
      [151.2, -33.9], // Sydney
    ],
    connectedIsos: ['AUS'],
    strategicImportance:
      'Spans the Nullarbor Plain with the world’s longest straight railway track (478 km), linking Western Australia’s resource heartland to east-coast metros.',
  },
];

export const LAND_CORRIDOR_MODE_COLORS: Record<LandCorridorMode, { light: string; dark: string }> = {
  'High-Speed Rail': { light: '#D97706', dark: '#FBBF24' },
  'Transcontinental Rail': { light: '#EA580C', dark: '#FB923C' },
  'Continental Highway': { light: '#B45309', dark: '#F59E0B' },
  'Rail & Highway Corridor': { light: '#C2410C', dark: '#FDBA74' },
};

export function getLandCorridorBadgeClasses(mode: LandCorridorMode): string {
  switch (mode) {
    case 'High-Speed Rail':
      return 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    case 'Transcontinental Rail':
      return 'bg-orange-50 text-orange-900 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800';
    case 'Continental Highway':
      return 'bg-yellow-50 text-yellow-900 border-yellow-200 dark:bg-yellow-950/60 dark:text-yellow-300 dark:border-yellow-800';
    case 'Rail & Highway Corridor':
      return 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
  }
}

export function getCountryLandCorridors(iso3: string): LandCorridor[] {
  return MAJOR_LAND_CORRIDORS.filter((c) => c.connectedIsos.includes(iso3));
}

export function formatDistanceKm(km: number): string {
  if (km <= 0) return 'None';
  if (km >= 1_000_000) return `${(km / 1_000_000).toFixed(2)}M km`;
  return `${Math.round(km).toLocaleString('en-US')} km`;
}

interface CuratedLandTransport {
  railKm: number;
  hsrKm: number;
  hsrSpeed: number;
  hsrNote?: string;
  pavedRoadKm: number;
  evMetro: number;
  transitNote: string;
  infraScore: number;
}

// Verified public baseline datasets (UIC, World Bank, CIA Factbook, IRF, WEF Infrastructure Index)
const CURATED_LAND_TRANSPORT: Record<string, CuratedLandTransport> = {
  USA: {
    railKm: 220480,
    hsrKm: 735,
    hsrSpeed: 240,
    hsrNote: 'Northeast Corridor Acela + Brightline Florida; CA HSR under construction',
    pavedRoadKm: 4410000,
    evMetro: 74,
    transitNote: 'World’s largest freight rail & Interstate highway grid; growing EV fleet & NYC/DC/SF metro networks.',
    infraScore: 89,
  },
  CHN: {
    railKm: 159000,
    hsrKm: 46000,
    hsrSpeed: 350,
    hsrNote: 'World’s #1 HSR network (>65% of global trackage) & Shanghai Maglev',
    pavedRoadKm: 4950000,
    evMetro: 95,
    transitNote: 'Global leader in EV adoption (>45% new sales), electric buses, and 50+ urban metro rail systems.',
    infraScore: 88,
  },
  IND: {
    railKm: 68584,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: '508 km Mumbai–Ahmedabad Bullet Train under construction; Vande Bharat semi-HSR',
    pavedRoadKm: 4320000,
    evMetro: 68,
    transitNote: 'World’s 4th-largest rail network (95%+ electrified), Golden Quadrilateral expressways, and 20+ city metros.',
    infraScore: 72,
  },
  RUS: {
    railKm: 85600,
    hsrKm: 650,
    hsrSpeed: 250,
    hsrNote: 'Sapsan Moscow–St. Petersburg corridor; Trans-Siberian freight backbone',
    pavedRoadKm: 1085000,
    evMetro: 64,
    transitNote: 'Extensive heavy freight rail network & dense Moscow/St. Petersburg metro transit systems.',
    infraScore: 67,
  },
  CAN: {
    railKm: 49422,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Toronto–Quebec City High-Frequency Rail in planning',
    pavedRoadKm: 418000,
    evMetro: 76,
    transitNote: 'Trans-Canada Highway, major Class I freight rail corridors, strong EV uptake in BC & Quebec.',
    infraScore: 84,
  },
  DEU: {
    railKm: 38400,
    hsrKm: 1631,
    hsrSpeed: 300,
    hsrNote: 'ICE intercity high-speed network & extensive S-Bahn/U-Bahn transit',
    pavedRoadKm: 830000,
    evMetro: 86,
    transitNote: 'Autobahn expressway network, dense electrified rail grid, and high urban transit coverage.',
    infraScore: 92,
  },
  FRA: {
    railKm: 27860,
    hsrKm: 2735,
    hsrSpeed: 320,
    hsrNote: 'TGV network connecting Paris to major European capitals',
    pavedRoadKm: 1053000,
    evMetro: 87,
    transitNote: 'Paris Grand Paris Express metro expansion, dense Autoroute network, and high EV charging density.',
    infraScore: 91,
  },
  JPN: {
    railKm: 27311,
    hsrKm: 3123,
    hsrSpeed: 320,
    hsrNote: 'Shinkansen network; Chuo Maglev (500 km/h) under construction',
    pavedRoadKm: 1018000,
    evMetro: 94,
    transitNote: 'World-benchmark Tokyo/Osaka metro punctuality, hybrid/EV leadership, and ultra-safe expressways.',
    infraScore: 95,
  },
  ESP: {
    railKm: 15650,
    hsrKm: 3974,
    hsrSpeed: 310,
    hsrNote: 'World’s 2nd-longest HSR network (AVE / Avlo / Ouigo / Iryo)',
    pavedRoadKm: 683000,
    evMetro: 81,
    transitNote: 'Europe’s largest high-speed rail grid, Madrid & Barcelona metros, and modern Autovía highways.',
    infraScore: 90,
  },
  ITA: {
    railKm: 16832,
    hsrKm: 921,
    hsrSpeed: 300,
    hsrNote: 'Frecciarossa & Italo high-speed Milan–Rome–Naples spine',
    pavedRoadKm: 487700,
    evMetro: 75,
    transitNote: 'Dense Autostrada highway grid, competitive high-speed rail, and Milan/Rome urban transit.',
    infraScore: 84,
  },
  GBR: {
    railKm: 16178,
    hsrKm: 113,
    hsrSpeed: 300,
    hsrNote: 'HS1 (Eurostar Channel Tunnel link); HS2 London–Birmingham under construction',
    pavedRoadKm: 422100,
    evMetro: 86,
    transitNote: 'London Underground & Elizabeth Line, rapid EV transition (~25%+ market share), dense motorway grid.',
    infraScore: 88,
  },
  KOR: {
    railKm: 4285,
    hsrKm: 887,
    hsrSpeed: 305,
    hsrNote: 'KTX & SRT nationwide bullet train corridors',
    pavedRoadKm: 105400,
    evMetro: 93,
    transitNote: 'Seoul Metropolitan Subway (among world’s finest), smart expressways, and global EV/battery hub.',
    infraScore: 93,
  },
  TWN: {
    railKm: 1782,
    hsrKm: 350,
    hsrSpeed: 300,
    hsrNote: 'Taiwan High Speed Rail (Taipei–Kaohsiung) west-coast spine',
    pavedRoadKm: 43200,
    evMetro: 88,
    transitNote: 'Taipei & Kaohsiung MRT systems, electric scooter/EV adoption, and modern island-ring expressways.',
    infraScore: 90,
  },
  TUR: {
    railKm: 13919,
    hsrKm: 1232,
    hsrSpeed: 250,
    hsrNote: 'YHT high-speed corridors (Istanbul–Ankara–Konya–Sivas)',
    pavedRoadKm: 248000,
    evMetro: 74,
    transitNote: 'Bosphorus rail/road tunnels linking Europe & Asia, Istanbul mega-metro, and domestic TOGG EV growth.',
    infraScore: 79,
  },
  AUS: {
    railKm: 33168,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Sydney–Newcastle HSR authority established; heavy iron-ore freight rail',
    pavedRoadKm: 365000,
    evMetro: 72,
    transitNote: 'Sydney Metro driverless expansion, Trans-Australian rail/highway links, rising urban EV adoption.',
    infraScore: 84,
  },
  BRA: {
    railKm: 30612,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'Freight-dominant rail; Rio–São Paulo HSR proposed',
    pavedRoadKm: 224000,
    evMetro: 60,
    transitNote: 'São Paulo & Rio metro systems, flex-fuel/EV transition, and major agricultural highway corridors.',
    infraScore: 63,
  },
  ARG: {
    railKm: 36917,
    hsrKm: 0,
    hsrSpeed: 120,
    pavedRoadKm: 78500,
    evMetro: 56,
    transitNote: 'Latin America’s oldest metro (Buenos Aires Subte) and southern Pan-American Highway terminus.',
    infraScore: 61,
  },
  MEX: {
    railKm: 23389,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Tren Maya & Mexico City–Toluca intercity rail',
    pavedRoadKm: 178000,
    evMetro: 62,
    transitNote: 'North American nearshoring road/rail corridors, Mexico City Metro & Cablebús transit network.',
    infraScore: 68,
  },
  POL: {
    railKm: 19393,
    hsrKm: 224,
    hsrSpeed: 200,
    hsrNote: 'Central Rail Line Pendolino; CPK Y-line HSR (300 km/h) planned',
    pavedRoadKm: 310000,
    evMetro: 74,
    transitNote: 'Rapidly expanded EU-funded expressways, Warsaw Metro, and key China–Europe rail gateway.',
    infraScore: 80,
  },
  UKR: {
    railKm: 19787,
    hsrKm: 0,
    hsrSpeed: 160,
    pavedRoadKm: 166000,
    evMetro: 58,
    transitNote: 'Resilient national rail network (Ukrzaliznytsia) and Kyiv/Kharkiv metros amid wartime repairs.',
    infraScore: 55,
  },
  ZAF: {
    railKm: 20953,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Gautrain rapid rail (Johannesburg–Pretoria)',
    pavedRoadKm: 162000,
    evMetro: 59,
    transitNote: 'Africa’s largest rail & paved highway network anchoring the southern Trans-African corridor.',
    infraScore: 66,
  },
  SAU: {
    railKm: 5590,
    hsrKm: 453,
    hsrSpeed: 300,
    hsrNote: 'Haramain High-Speed Railway (Mecca–Jeddah–Medina)',
    pavedRoadKm: 74000,
    evMetro: 79,
    transitNote: 'New Riyadh 6-line driverless metro, desert HSR, and multi-lane Gulf expressway links.',
    infraScore: 86,
  },
  ARE: {
    railKm: 900,
    hsrKm: 0,
    hsrSpeed: 200,
    hsrNote: 'Etihad Rail national network operational; Abu Dhabi–Dubai HSR planned',
    pavedRoadKm: 18500,
    evMetro: 89,
    transitNote: 'World-class Sheikh Zayed Highway, Dubai driverless Metro, and rapid EV charging infrastructure.',
    infraScore: 94,
  },
  SGP: {
    railKm: 270,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'Johor–Singapore RTS cross-border rapid transit link',
    pavedRoadKm: 3500,
    evMetro: 96,
    transitNote: 'World-benchmark MRT network, smart ERP traffic management, and 100% cleaner-energy vehicle roadmap.',
    infraScore: 98,
  },
  CHE: {
    railKm: 5317,
    hsrKm: 178,
    hsrSpeed: 250,
    hsrNote: 'Gotthard Base Tunnel (57 km, world’s longest rail tunnel)',
    pavedRoadKm: 84600,
    evMetro: 95,
    transitNote: 'World’s highest per-capita rail usage, 100% electrified rail, and top-tier Alpine tunnel engineering.',
    infraScore: 97,
  },
  NLD: {
    railKm: 3055,
    hsrKm: 120,
    hsrSpeed: 300,
    hsrNote: 'HSL-Zuid Amsterdam–Rotterdam–Brussels–Paris corridor',
    pavedRoadKm: 141000,
    evMetro: 95,
    transitNote: 'Europe’s highest EV charger density, integrated cycling/rail transit, and Rotterdam logistics highways.',
    infraScore: 96,
  },
  NOR: {
    railKm: 4208,
    hsrKm: 105,
    hsrSpeed: 210,
    hsrNote: 'Gardermoen & Follo Line high-speed corridors',
    pavedRoadKm: 78000,
    evMetro: 97,
    transitNote: 'World #1 EV market (>85% of new car sales), electrified ferries, and fjord subsea road tunnels.',
    infraScore: 89,
  },
  SWE: {
    railKm: 10912,
    hsrKm: 860,
    hsrSpeed: 205,
    hsrNote: 'Upgraded 200+ km/h intercity rail & Øresund Bridge link to Denmark',
    pavedRoadKm: 142000,
    evMetro: 92,
    transitNote: 'Very high EV adoption (>55% plug-in share), Stockholm Tunnelbana metro, and electrified rail.',
    infraScore: 90,
  },
  DNK: {
    railKm: 2448,
    hsrKm: 60,
    hsrSpeed: 250,
    hsrNote: 'Copenhagen–Ringsted HSR & Fehmarn Belt tunnel to Germany under construction',
    pavedRoadKm: 75000,
    evMetro: 93,
    transitNote: 'Driverless Copenhagen Metro, high EV adoption, and landmark Great Belt / Øresund fixed links.',
    infraScore: 92,
  },
  FIN: {
    railKm: 5926,
    hsrKm: 152,
    hsrSpeed: 220,
    hsrNote: 'Helsinki–Lahti high-speed corridor',
    pavedRoadKm: 52000,
    evMetro: 88,
    transitNote: 'All-weather electrified rail, Helsinki metro/tram network, and strong Nordic EV uptake.',
    infraScore: 88,
  },
  AUT: {
    railKm: 5600,
    hsrKm: 254,
    hsrSpeed: 250,
    hsrNote: 'Westbahn Railjet & Semmering/Brenner Alpine base tunnels',
    pavedRoadKm: 138000,
    evMetro: 91,
    transitNote: 'Vienna U-Bahn & Nightjet European sleeper rail hub with high-quality Alpine Autobahn.',
    infraScore: 93,
  },
  BEL: {
    railKm: 3607,
    hsrKm: 209,
    hsrSpeed: 300,
    hsrNote: 'Brussels Eurostar/Thalys crossroads linking UK, France, Netherlands & Germany',
    pavedRoadKm: 118000,
    evMetro: 86,
    transitNote: 'Dense illuminated motorway grid, rapid company-car EV shift, and cross-border European rail hub.',
    infraScore: 89,
  },
  IDN: {
    railKm: 7032,
    hsrKm: 142,
    hsrSpeed: 350,
    hsrNote: 'Whoosh Jakarta–Bandung HSR (Southeast Asia’s first 350 km/h line)',
    pavedRoadKm: 342000,
    evMetro: 65,
    transitNote: 'Trans-Java Toll Road, Jakarta MRT/LRT expansion, and rapid nickel-backed EV ecosystem.',
    infraScore: 71,
  },
  MYS: {
    railKm: 2783,
    hsrKm: 57,
    hsrSpeed: 160,
    hsrNote: 'KLIA Ekspres & East Coast Rail Link under construction',
    pavedRoadKm: 195000,
    evMetro: 76,
    transitNote: 'North–South Expressway, Kuala Lumpur MRT/LRT network, and growing ASEAN EV incentives.',
    infraScore: 82,
  },
  THA: {
    railKm: 4431,
    hsrKm: 0,
    hsrSpeed: 250,
    hsrNote: 'Bangkok–Nakhon Ratchasima HSR (China–Laos–Thailand link) under construction',
    pavedRoadKm: 185000,
    evMetro: 73,
    transitNote: 'Bangkok BTS Skytrain & MRT expansion plus Southeast Asia’s fastest-growing EV manufacturing hub.',
    infraScore: 76,
  },
  VNM: {
    railKm: 3143,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'North–South Express Railway (350 km/h) approved for construction',
    pavedRoadKm: 215000,
    evMetro: 67,
    transitNote: 'Rapid North–South Expressway buildout, Hanoi & Ho Chi Minh City metros, and VinFast EV rollout.',
    infraScore: 71,
  },
  MAR: {
    railKm: 2295,
    hsrKm: 200,
    hsrSpeed: 320,
    hsrNote: 'Al Boraq (Tangier–Kenitra) — Africa’s first high-speed railway',
    pavedRoadKm: 44000,
    evMetro: 66,
    transitNote: 'Africa’s only 320 km/h bullet train, modern Autoroute grid, and Casablanca/Rabat tramways.',
    infraScore: 75,
  },
  EGY: {
    railKm: 5500,
    hsrKm: 0,
    hsrSpeed: 230,
    hsrNote: '2,000 km Red Sea–Mediterranean High-Speed Electric Rail under construction',
    pavedRoadKm: 125000,
    evMetro: 63,
    transitNote: 'Cairo Metro & Monorail network plus northern gateway of the Trans-African Cairo–Cape Town highway.',
    infraScore: 70,
  },
  KAZ: {
    railKm: 16061,
    hsrKm: 0,
    hsrSpeed: 140,
    hsrNote: 'Core transit backbone of the China–Europe Rail Express',
    pavedRoadKm: 86000,
    evMetro: 58,
    transitNote: 'Critical Khorgos & Dostyk Eurasian dry-port rail hubs and Western Europe–Western China highway.',
    infraScore: 69,
  },
  UZB: {
    railKm: 4735,
    hsrKm: 600,
    hsrSpeed: 250,
    hsrNote: 'Afrosiyob Talgo HSR (Tashkent–Samarkand–Bukhara)',
    pavedRoadKm: 75000,
    evMetro: 62,
    transitNote: 'Central Asia’s only operational high-speed rail line and ornate Tashkent Metro system.',
    infraScore: 68,
  },
  IRN: {
    railKm: 14900,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Tehran–Isfahan HSR under construction; INSTC rail corridor',
    pavedRoadKm: 195000,
    evMetro: 60,
    transitNote: 'Extensive Tehran/Mashhad/Shiraz metros and International North–South Transport Corridor rail.',
    infraScore: 64,
  },
  PAK: {
    railKm: 7791,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'ML-1 Karachi–Peshawar rail modernization & CPEC motorway spine',
    pavedRoadKm: 192000,
    evMetro: 52,
    transitNote: 'Expanded Motorway (M-network) under CPEC, Lahore Orange Line Metro, and Islamabad/Lahore BRT.',
    infraScore: 58,
  },
  NGA: {
    railKm: 3798,
    hsrKm: 0,
    hsrSpeed: 150,
    hsrNote: 'Lagos–Ibadan & Abuja–Kaduna standard-gauge rail lines',
    pavedRoadKm: 64000,
    evMetro: 48,
    transitNote: 'Lagos Blue & Red Line urban rail launched; western anchor of Lagos–Mombasa Trans-African Highway.',
    infraScore: 51,
  },
  KEN: {
    railKm: 3819,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'Mombasa–Nairobi Standard Gauge Railway (SGR)',
    pavedRoadKm: 24500,
    evMetro: 54,
    transitNote: 'East Africa’s premier SGR freight/passenger rail, Nairobi Expressway, and growing e-mobility startups.',
    infraScore: 61,
  },
  ETH: {
    railKm: 756,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'Addis Ababa–Djibouti electrified standard-gauge railway',
    pavedRoadKm: 22000,
    evMetro: 52,
    transitNote: 'Sub-Saharan Africa’s first light-rail transit (Addis Ababa) and bold EV import policy.',
    infraScore: 53,
  },
  ISR: {
    railKm: 1510,
    hsrKm: 56,
    hsrSpeed: 160,
    hsrNote: 'Tel Aviv–Jerusalem electrified fast line & Tel Aviv Light Rail',
    pavedRoadKm: 20200,
    evMetro: 82,
    transitNote: 'High EV adoption (~25% of new cars), modern Highway 6 corridor, and expanding light-rail networks.',
    infraScore: 84,
  },
  QAT: {
    railKm: 85,
    hsrKm: 0,
    hsrSpeed: 100,
    hsrNote: 'Doha driverless Metro & Lusail Tram; GCC Rail link planned',
    pavedRoadKm: 9800,
    evMetro: 85,
    transitNote: 'Ultra-modern Doha Metro, electric World Cup bus fleet, and newly rebuilt expressway grid.',
    infraScore: 91,
  },
  PRT: {
    railKm: 2527,
    hsrKm: 0,
    hsrSpeed: 220,
    hsrNote: 'Alfa Pendular tilting trains; Lisbon–Porto HSR (300 km/h) underway',
    pavedRoadKm: 72000,
    evMetro: 83,
    transitNote: 'Top-rated European motorway network, Lisbon/Porto metros, and strong EV market share.',
    infraScore: 87,
  },
  GRC: {
    railKm: 2240,
    hsrKm: 0,
    hsrSpeed: 200,
    hsrNote: 'Athens–Thessaloniki electrified rail upgrade',
    pavedRoadKm: 108000,
    evMetro: 72,
    transitNote: 'Athens & new Thessaloniki driverless metros plus modern trans-Balkan motorways.',
    infraScore: 77,
  },
  CZE: {
    railKm: 9523,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Europe’s densest rail network; Prague–Brno HSR in design',
    pavedRoadKm: 130000,
    evMetro: 80,
    transitNote: 'Prague Metro & tram network ranked among Europe’s best, dense Central European rail links.',
    infraScore: 84,
  },
  HUN: {
    railKm: 7889,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Budapest–Belgrade 200 km/h rail modernization',
    pavedRoadKm: 92000,
    evMetro: 76,
    transitNote: 'Budapest Metro (continental Europe’s oldest), dense motorways, and EV battery manufacturing hub.',
    infraScore: 79,
  },
  IRL: {
    railKm: 2400,
    hsrKm: 0,
    hsrSpeed: 160,
    pavedRoadKm: 96000,
    evMetro: 79,
    transitNote: 'Modern inter-city motorway grid, Dublin Luas/DART rail, and steady EV charging expansion.',
    infraScore: 83,
  },
  NZL: {
    railKm: 4128,
    hsrKm: 0,
    hsrSpeed: 110,
    pavedRoadKm: 64000,
    evMetro: 76,
    transitNote: 'Auckland City Rail Link, strong clean-energy EV uptake, and well-maintained state highways.',
    infraScore: 82,
  },
  CHL: {
    railKm: 7282,
    hsrKm: 0,
    hsrSpeed: 160,
    hsrNote: 'Santiago–Chillán 160 km/h fast trains (South America’s fastest)',
    pavedRoadKm: 24000,
    evMetro: 78,
    transitNote: 'Santiago Metro & world’s largest electric bus fleet outside China; Pan-American Highway spine.',
    infraScore: 78,
  },
  COL: {
    railKm: 3304,
    hsrKm: 0,
    hsrSpeed: 100,
    pavedRoadKm: 36000,
    evMetro: 64,
    transitNote: 'Medellín Metro & cable cars, Bogotá TransMilenio e-buses, and 4G Andean highway tunnels.',
    infraScore: 67,
  },
  PER: {
    railKm: 1939,
    hsrKm: 0,
    hsrSpeed: 100,
    pavedRoadKm: 27000,
    evMetro: 57,
    transitNote: 'Lima Metro Line 2 underground expansion and Pacific coastal Pan-American Highway corridor.',
    infraScore: 62,
  },
  PHL: {
    railKm: 532,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'North–South Commuter Railway & Metro Manila Subway under construction',
    pavedRoadKm: 168000,
    evMetro: 58,
    transitNote: 'Expanded Luzon expressway network and large-scale Metro Manila elevated & subway rail buildout.',
    infraScore: 63,
  },
  BGD: {
    railKm: 3093,
    hsrKm: 0,
    hsrSpeed: 120,
    hsrNote: 'Padma Bridge Rail Link & Dhaka MRT Line 6 operational',
    pavedRoadKm: 115000,
    evMetro: 55,
    transitNote: 'New Dhaka Metro Rail and Padma Multipurpose Bridge dramatically cutting river-crossing travel times.',
    infraScore: 59,
  },
  ISL: {
    railKm: 0,
    hsrKm: 0,
    hsrSpeed: 0,
    pavedRoadKm: 5600,
    evMetro: 88,
    transitNote: 'No national rail; Ring Road (Route 1) & world #2 EV adoption powered by 100% renewable electricity.',
    infraScore: 86,
  },
  CYP: {
    railKm: 0,
    hsrKm: 0,
    hsrSpeed: 0,
    pavedRoadKm: 9200,
    evMetro: 65,
    transitNote: 'No railway network; modern multi-lane island motorways connecting Nicosia, Limassol, and Larnaca.',
    infraScore: 78,
  },
  MLT: {
    railKm: 0,
    hsrKm: 0,
    hsrSpeed: 0,
    pavedRoadKm: 2800,
    evMetro: 68,
    transitNote: 'Compact paved road network with free public bus transit and growing EV incentives.',
    infraScore: 76,
  },
  BTN: {
    railKm: 0,
    hsrKm: 0,
    hsrSpeed: 0,
    hsrNote: 'Cross-border rail link with India planned',
    pavedRoadKm: 8200,
    evMetro: 58,
    transitNote: 'Mountain highway network with hydro-powered EV taxi initiatives.',
    infraScore: 56,
  },
};

const NO_RAIL_ISOS = new Set([
  'ISL', 'CYP', 'MLT', 'AND', 'SMR', 'BTN', 'BRN', 'KWT', 'OMN', 'BHR', 'YEM',
  'LBY', 'TCD', 'CAF', 'NER', 'GNB', 'GMB', 'GNQ', 'STP', 'CPV', 'SYC', 'MUS',
  'COM', 'MDV', 'TLS', 'PNG', 'SLB', 'VUT', 'WSM', 'TON', 'KIR', 'FSM', 'MHL',
  'PLW', 'NRU', 'TUV', 'BHS', 'BRB', 'ATG', 'DMA', 'GRD', 'KNA', 'LCA', 'VCT',
  'TTO', 'BLZ', 'HTI', 'SUR', 'GUY', 'RWA', 'BDI', 'SOM', 'SSD', 'LSO', 'PSE',
]);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function buildLandTransportProfileRaw(
  iso3: string,
  region: Region,
  gdpBillions: number,
  populationM: number,
  perCapitaUsd: number,
  urbanPct: number
): LandTransportProfile {
  const curated = CURATED_LAND_TRANSPORT[iso3];
  if (curated) {
    return {
      railNetworkKm: curated.railKm,
      highSpeedRailKm: curated.hsrKm,
      hsrTopSpeedKmh: curated.hsrSpeed,
      hsrStatusNote: curated.hsrNote,
      pavedRoadNetworkKm: curated.pavedRoadKm,
      evMetroTransitScore: curated.evMetro,
      transitHighlights: curated.transitNote,
      infrastructureQualityScore: curated.infraScore,
      infrastructureQualityRank: 0,
    };
  }

  const hasRail = !NO_RAIL_ISOS.has(iso3) && (populationM >= 1.2 || gdpBillions >= 25);
  const regionRailFactor =
    region === 'Europe'
      ? 1.5
      : region === 'Asia'
        ? 0.9
        : region === 'South America'
          ? 0.75
          : region === 'North America'
            ? 0.7
            : region === 'Middle East'
              ? 0.45
              : region === 'Africa'
                ? 0.4
                : 0.35;

  const railNetworkKm = hasRail
    ? Math.round(
        clamp(
          Math.pow(Math.max(populationM, 0.5), 0.72) * 280 * regionRailFactor +
            Math.sqrt(Math.max(gdpBillions, 1)) * 22 * regionRailFactor,
          85,
          12500
        )
      )
    : 0;

  const wealthFactor = clamp(Math.log10(Math.max(perCapitaUsd, 400) / 400) / 2.2, 0.15, 1.35);
  const pavedRoadNetworkKm = Math.round(
    clamp(
      (Math.pow(Math.max(populationM, 0.05), 0.78) * 1450 + Math.sqrt(Math.max(gdpBillions, 0.2)) * 420) *
        wealthFactor,
      120,
      260000
    )
  );

  const evMetroTransitScore = Math.round(
    clamp(
      24 +
        wealthFactor * 36 +
        (urbanPct / 100) * 16 +
        (region === 'Europe' ? 10 : region === 'Asia' ? 4 : region === 'Middle East' ? 5 : 0),
      20,
      86
    )
  );

  const infrastructureQualityScore = Math.round(
    clamp(
      26 +
        wealthFactor * 44 +
        (urbanPct / 100) * 10 +
        (region === 'Europe' ? 8 : region === 'Middle East' ? 6 : 0),
      22,
      87
    )
  );

  const transitHighlights =
    !hasRail
      ? `Road-led national transport network (${formatDistanceKm(pavedRoadNetworkKm)} paved) serving urban corridors and regional ports.`
      : evMetroTransitScore >= 68
        ? `Modern paved highway grid paired with electrified regional rail and expanding urban EV transit.`
        : `National freight & passenger rail backbone complemented by primary intercity paved highway corridors.`;

  return {
    railNetworkKm,
    highSpeedRailKm: 0,
    hsrTopSpeedKmh: 0,
    pavedRoadNetworkKm,
    evMetroTransitScore,
    transitHighlights,
    infrastructureQualityScore,
    infrastructureQualityRank: 0,
  };
}
