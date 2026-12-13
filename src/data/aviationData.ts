import { AviationHub, AviationProfile, FlightCorridor, Region } from '../types';

export const TOP_AVIATION_HUBS: AviationHub[] = [
  {
    iata: 'ATL',
    name: 'Hartsfield-Jackson Atlanta International',
    city: 'Atlanta',
    iso3: 'USA',
    coordinates: [-84.4277, 33.6407],
    annualPassengersM: 108.1,
    globalRank: 1,
    flagCarriers: ['Delta Air Lines', 'Southwest Airlines'],
    directDestinations: 225,
    strategicRole: 'World’s busiest passenger airport by total volume and premier North American connecting hub.',
  },
  {
    iata: 'DXB',
    name: 'Dubai International Airport',
    city: 'Dubai',
    iso3: 'ARE',
    coordinates: [55.3657, 25.2532],
    annualPassengersM: 92.3,
    globalRank: 2,
    flagCarriers: ['Emirates', 'flydubai'],
    directDestinations: 268,
    strategicRole: 'World #1 hub for international passenger traffic, linking Europe, Asia, Africa, and Oceania.',
  },
  {
    iata: 'DFW',
    name: 'Dallas/Fort Worth International',
    city: 'Dallas–Fort Worth',
    iso3: 'USA',
    coordinates: [-97.0403, 32.8998],
    annualPassengersM: 87.8,
    globalRank: 3,
    flagCarriers: ['American Airlines'],
    directDestinations: 254,
    strategicRole: 'Central North American mega-hub bridging US domestic corridors with Latin America and the Pacific.',
  },
  {
    iata: 'HND',
    name: 'Tokyo Haneda Airport',
    city: 'Tokyo',
    iso3: 'JPN',
    coordinates: [139.7798, 35.5494],
    annualPassengersM: 85.9,
    globalRank: 4,
    flagCarriers: ['All Nippon Airways (ANA)', 'Japan Airlines (JAL)'],
    directDestinations: 112,
    strategicRole: 'Japan’s primary metropolitan gateway and Asia’s highest-volume urban aviation terminal.',
  },
  {
    iata: 'LHR',
    name: 'London Heathrow Airport',
    city: 'London',
    iso3: 'GBR',
    coordinates: [-0.4543, 51.47],
    annualPassengersM: 83.9,
    globalRank: 5,
    flagCarriers: ['British Airways', 'Virgin Atlantic'],
    directDestinations: 234,
    strategicRole: 'Europe’s busiest aviation hub and the primary transatlantic bridge between Europe and North America.',
  },
  {
    iata: 'IST',
    name: 'Istanbul Airport',
    city: 'Istanbul',
    iso3: 'TUR',
    coordinates: [28.7519, 41.2753],
    annualPassengersM: 80.1,
    globalRank: 6,
    flagCarriers: ['Turkish Airlines'],
    directDestinations: 309,
    strategicRole: 'World #1 airport by number of countries served directly, anchoring the Europe–Asia–Africa crossroads.',
  },
  {
    iata: 'DEL',
    name: 'Indira Gandhi International Airport',
    city: 'New Delhi',
    iso3: 'IND',
    coordinates: [77.1025, 28.5562],
    annualPassengersM: 77.8,
    globalRank: 7,
    flagCarriers: ['Air India', 'IndiGo'],
    directDestinations: 152,
    strategicRole: 'South Asia’s largest aviation hub and fastest-growing major international gateway.',
  },
  {
    iata: 'PVG',
    name: 'Shanghai Pudong International',
    city: 'Shanghai',
    iso3: 'CHN',
    coordinates: [121.8083, 31.1443],
    annualPassengersM: 76.8,
    globalRank: 8,
    flagCarriers: ['China Eastern Airlines', 'Air China'],
    directDestinations: 218,
    strategicRole: 'China’s premier international commercial and air-cargo gateway on the Pacific rim.',
  },
  {
    iata: 'LAX',
    name: 'Los Angeles International Airport',
    city: 'Los Angeles',
    iso3: 'USA',
    coordinates: [-118.4085, 33.9416],
    annualPassengersM: 76.6,
    globalRank: 9,
    flagCarriers: ['Delta Air Lines', 'United Airlines', 'American Airlines'],
    directDestinations: 175,
    strategicRole: 'America’s flagship trans-Pacific gateway connecting North America with East Asia and Oceania.',
  },
  {
    iata: 'CAN',
    name: 'Guangzhou Baiyun International',
    city: 'Guangzhou',
    iso3: 'CHN',
    coordinates: [113.2988, 23.3924],
    annualPassengersM: 76.4,
    globalRank: 10,
    flagCarriers: ['China Southern Airlines'],
    directDestinations: 205,
    strategicRole: 'Southern China’s dominant aviation hub serving the Greater Bay Area and Southeast Asia.',
  },
  {
    iata: 'ICN',
    name: 'Incheon International Airport',
    city: 'Seoul',
    iso3: 'KOR',
    coordinates: [126.4407, 37.4602],
    annualPassengersM: 71.2,
    globalRank: 11,
    flagCarriers: ['Korean Air', 'Asiana Airlines'],
    directDestinations: 183,
    strategicRole: 'Northeast Asia’s top transit and semiconductor air-freight mega-hub.',
  },
  {
    iata: 'CDG',
    name: 'Paris Charles de Gaulle Airport',
    city: 'Paris',
    iso3: 'FRA',
    coordinates: [2.5479, 49.0097],
    annualPassengersM: 70.3,
    globalRank: 12,
    flagCarriers: ['Air France'],
    directDestinations: 282,
    strategicRole: 'Continental Europe’s premier long-haul gateway linking Europe, Africa, and the Americas.',
  },
  {
    iata: 'SIN',
    name: 'Singapore Changi Airport',
    city: 'Singapore',
    iso3: 'SGP',
    coordinates: [103.9915, 1.3644],
    annualPassengersM: 67.7,
    globalRank: 13,
    flagCarriers: ['Singapore Airlines', 'Scoot'],
    directDestinations: 165,
    strategicRole: 'Southeast Asia’s top-ranked global transit nexus connecting Europe, Asia, and Australia.',
  },
  {
    iata: 'PEK',
    name: 'Beijing Capital International',
    city: 'Beijing',
    iso3: 'CHN',
    coordinates: [116.5975, 40.0799],
    annualPassengersM: 67.4,
    globalRank: 14,
    flagCarriers: ['Air China'],
    directDestinations: 196,
    strategicRole: 'China’s diplomatic and northern flagship international aviation hub.',
  },
  {
    iata: 'AMS',
    name: 'Amsterdam Airport Schiphol',
    city: 'Amsterdam',
    iso3: 'NLD',
    coordinates: [4.7683, 52.3105],
    annualPassengersM: 66.8,
    globalRank: 15,
    flagCarriers: ['KLM Royal Dutch Airlines'],
    directDestinations: 301,
    strategicRole: 'Europe’s high-efficiency transfer hub with top-3 global direct city connectivity.',
  },
  {
    iata: 'MAD',
    name: 'Adolfo Suárez Madrid-Barajas',
    city: 'Madrid',
    iso3: 'ESP',
    coordinates: [-3.5676, 40.4983],
    annualPassengersM: 66.2,
    globalRank: 16,
    flagCarriers: ['Iberia', 'Air Europa'],
    directDestinations: 214,
    strategicRole: 'Primary aviation bridge connecting Europe with South and Central America.',
  },
  {
    iata: 'JFK',
    name: 'John F. Kennedy International',
    city: 'New York',
    iso3: 'USA',
    coordinates: [-73.7781, 40.6413],
    annualPassengersM: 63.3,
    globalRank: 17,
    flagCarriers: ['Delta Air Lines', 'JetBlue', 'American Airlines'],
    directDestinations: 198,
    strategicRole: 'United States #1 international passenger gateway and flagship transatlantic portal.',
  },
  {
    iata: 'FRA',
    name: 'Frankfurt Airport',
    city: 'Frankfurt',
    iso3: 'DEU',
    coordinates: [8.5622, 50.0379],
    annualPassengersM: 61.6,
    globalRank: 18,
    flagCarriers: ['Lufthansa', 'Condor'],
    directDestinations: 295,
    strategicRole: 'Central Europe’s leading intercontinental transfer and air-cargo powerhouse.',
  },
  {
    iata: 'BKK',
    name: 'Suvarnabhumi Airport',
    city: 'Bangkok',
    iso3: 'THA',
    coordinates: [100.7501, 13.69],
    annualPassengersM: 60.0,
    globalRank: 19,
    flagCarriers: ['Thai Airways', 'Bangkok Airways'],
    directDestinations: 162,
    strategicRole: 'Mainland Southeast Asia’s tourism and long-haul leisure aviation gateway.',
  },
  {
    iata: 'HKG',
    name: 'Hong Kong International Airport',
    city: 'Hong Kong',
    iso3: 'HKG',
    coordinates: [113.9185, 22.308],
    annualPassengersM: 53.1,
    globalRank: 20,
    flagCarriers: ['Cathay Pacific'],
    directDestinations: 178,
    strategicRole: 'World #1 air-cargo airport and major financial gateway into East Asia.',
  },
  {
    iata: 'DOH',
    name: 'Hamad International Airport',
    city: 'Doha',
    iso3: 'QAT',
    coordinates: [51.6081, 25.2731],
    annualPassengersM: 52.7,
    globalRank: 21,
    flagCarriers: ['Qatar Airways'],
    directDestinations: 192,
    strategicRole: 'Ultra-long-haul Gulf super-connector linking 6 continents via one-stop routes.',
  },
  {
    iata: 'YYZ',
    name: 'Toronto Pearson International',
    city: 'Toronto',
    iso3: 'CAN',
    coordinates: [-79.6248, 43.6777],
    annualPassengersM: 46.8,
    globalRank: 22,
    flagCarriers: ['Air Canada', 'WestJet'],
    directDestinations: 185,
    strategicRole: 'Canada’s largest international gateway bridging North America with Europe and Asia.',
  },
  {
    iata: 'MEX',
    name: 'Benito Juárez International',
    city: 'Mexico City',
    iso3: 'MEX',
    coordinates: [-99.0721, 19.4361],
    annualPassengersM: 45.4,
    globalRank: 23,
    flagCarriers: ['Aeroméxico', 'Volaris'],
    directDestinations: 108,
    strategicRole: 'Latin America’s highest-volume capital hub connecting North and South America.',
  },
  {
    iata: 'GRU',
    name: 'São Paulo/Guarulhos International',
    city: 'São Paulo',
    iso3: 'BRA',
    coordinates: [-46.4731, -23.4356],
    annualPassengersM: 43.6,
    globalRank: 24,
    flagCarriers: ['LATAM Brasil', 'GOL', 'Azul'],
    directDestinations: 105,
    strategicRole: 'South America’s dominant intercontinental hub with direct links to Europe, North America, and Africa.',
  },
  {
    iata: 'SYD',
    name: 'Sydney Kingsford Smith Airport',
    city: 'Sydney',
    iso3: 'AUS',
    coordinates: [151.1772, -33.9461],
    annualPassengersM: 41.4,
    globalRank: 25,
    flagCarriers: ['Qantas', 'Virgin Australia'],
    directDestinations: 98,
    strategicRole: 'Oceania’s flagship long-haul gateway anchoring Kangaroo Route and trans-Pacific flights.',
  },
];

const HUB_BY_IATA = new Map<string, AviationHub>(TOP_AVIATION_HUBS.map((h) => [h.iata, h]));

const RAW_CORRIDORS: [from: string, to: string, name: string, paxM: number, hrs: string][] = [
  ['JFK', 'LHR', 'North Atlantic Flagship', 4.1, '7.0h'],
  ['JFK', 'CDG', 'New York – Paris Corridor', 2.4, '7.5h'],
  ['ATL', 'AMS', 'Atlanta – Amsterdam SkyTeam Bridge', 1.8, '8.5h'],
  ['YYZ', 'FRA', 'Toronto – Frankfurt Atlantic Link', 1.4, '7.8h'],
  ['LHR', 'DXB', 'London – Dubai Super-Trunk', 3.4, '7.0h'],
  ['FRA', 'DXB', 'Frankfurt – Gulf Corridor', 2.1, '6.5h'],
  ['CDG', 'IST', 'Western Europe – Bosporus Trunk', 2.3, '3.5h'],
  ['IST', 'JFK', 'Istanbul – North America Bridge', 1.6, '10.8h'],
  ['IST', 'DEL', 'Eurasia – South Asia Corridor', 1.7, '6.5h'],
  ['DXB', 'DEL', 'Gulf – India High-Frequency Trunk', 3.6, '3.5h'],
  ['LHR', 'DEL', 'UK – India Commonwealth Trunk', 2.5, '8.8h'],
  ['DXB', 'SIN', 'Middle East – ASEAN Artery', 2.2, '7.3h'],
  ['DXB', 'SYD', 'Kangaroo Route (Gulf – Oceania)', 1.9, '13.8h'],
  ['DOH', 'LHR', 'Doha – London Luxury Trunk', 2.3, '7.2h'],
  ['DEL', 'SIN', 'South Asia – Southeast Asia Bridge', 2.8, '5.8h'],
  ['SIN', 'SYD', 'ASEAN – Australia Trunk', 2.4, '7.8h'],
  ['SIN', 'HND', 'Singapore – Tokyo Pacific Axis', 2.6, '6.8h'],
  ['HKG', 'LAX', 'East Asia – US West Coast Trunk', 1.9, '13.5h'],
  ['ICN', 'LAX', 'Seoul – Los Angeles Trans-Pacific', 2.2, '11.2h'],
  ['HND', 'LAX', 'Tokyo – Los Angeles Trans-Pacific', 2.5, '10.5h'],
  ['PVG', 'FRA', 'China – Europe Industrial Corridor', 1.8, '12.0h'],
  ['MAD', 'MEX', 'Iberia – Mexico Atlantic Bridge', 1.5, '11.5h'],
  ['MAD', 'GRU', 'Europe – South America Flagship', 1.7, '10.5h'],
  ['ATL', 'GRU', 'North – South America Connector', 1.4, '9.5h'],
  ['DFW', 'MEX', 'US – Mexico Cross-Border Trunk', 2.1, '2.8h'],
  ['BKK', 'HKG', 'Southeast – East Asia Leisure Trunk', 3.2, '2.8h'],
];

export const FLIGHT_CORRIDORS: FlightCorridor[] = RAW_CORRIDORS.map(([from, to, name, paxM, hrs]) => {
  const fromHub = HUB_BY_IATA.get(from)!;
  const toHub = HUB_BY_IATA.get(to)!;
  return {
    id: `${from}-${to}`,
    fromIata: from,
    toIata: to,
    corridorName: name,
    annualPassengersM: paxM,
    flightTimeHrs: hrs,
    fromCoords: fromHub.coordinates,
    toCoords: toHub.coordinates,
  };
});

export function getCountryMegaHubs(iso3: string): AviationHub[] {
  return TOP_AVIATION_HUBS.filter((h) => h.iso3 === iso3);
}

interface CuratedAviationEntry {
  hubName: string;
  iata: string;
  annualPaxM: number;
  airlines: string[];
  passportMobility: number; // out of 197
  connectivityScore: number; // 0-100
}

// Curated real-world aviation profiles for 68 major & regional nations
const CURATED_AVIATION: Record<string, CuratedAviationEntry> = {
  USA: { hubName: 'Hartsfield-Jackson Atlanta Int’l', iata: 'ATL', annualPaxM: 965.0, airlines: ['Delta Air Lines', 'American Airlines', 'United Airlines', 'Southwest'], passportMobility: 186, connectivityScore: 99 },
  CHN: { hubName: 'Shanghai Pudong International', iata: 'PVG', annualPaxM: 730.0, airlines: ['China Southern', 'China Eastern', 'Air China'], passportMobility: 85, connectivityScore: 96 },
  IND: { hubName: 'Indira Gandhi International (Delhi)', iata: 'DEL', annualPaxM: 228.0, airlines: ['IndiGo', 'Air India', 'Akasa Air'], passportMobility: 62, connectivityScore: 89 },
  GBR: { hubName: 'London Heathrow Airport', iata: 'LHR', annualPaxM: 182.0, airlines: ['British Airways', 'Virgin Atlantic', 'easyJet'], passportMobility: 190, connectivityScore: 97 },
  ESP: { hubName: 'Adolfo Suárez Madrid-Barajas', iata: 'MAD', annualPaxM: 165.0, airlines: ['Iberia', 'Vueling', 'Air Europa'], passportMobility: 192, connectivityScore: 93 },
  DEU: { hubName: 'Frankfurt Airport', iata: 'FRA', annualPaxM: 158.0, airlines: ['Lufthansa', 'Eurowings', 'Condor'], passportMobility: 192, connectivityScore: 96 },
  JPN: { hubName: 'Tokyo Haneda Airport', iata: 'HND', annualPaxM: 152.0, airlines: ['ANA', 'Japan Airlines (JAL)', 'Peach'], passportMobility: 193, connectivityScore: 92 },
  FRA: { hubName: 'Paris Charles de Gaulle', iata: 'CDG', annualPaxM: 146.0, airlines: ['Air France', 'Transavia France'], passportMobility: 192, connectivityScore: 95 },
  TUR: { hubName: 'Istanbul Airport', iata: 'IST', annualPaxM: 138.0, airlines: ['Turkish Airlines', 'Pegasus Airlines'], passportMobility: 116, connectivityScore: 95 },
  ITA: { hubName: 'Rome Fiumicino (Leonardo da Vinci)', iata: 'FCO', annualPaxM: 124.0, airlines: ['ITA Airways', 'Neos'], passportMobility: 192, connectivityScore: 88 },
  BRA: { hubName: 'São Paulo/Guarulhos International', iata: 'GRU', annualPaxM: 118.0, airlines: ['LATAM Brasil', 'GOL', 'Azul'], passportMobility: 171, connectivityScore: 84 },
  ARE: { hubName: 'Dubai International Airport', iata: 'DXB', annualPaxM: 115.0, airlines: ['Emirates', 'Etihad Airways', 'flydubai'], passportMobility: 185, connectivityScore: 98 },
  MEX: { hubName: 'Benito Juárez Int’l (Mexico City)', iata: 'MEX', annualPaxM: 112.0, airlines: ['Aeroméxico', 'Volaris', 'Viva Aerobus'], passportMobility: 159, connectivityScore: 85 },
  IDN: { hubName: 'Soekarno-Hatta Int’l (Jakarta)', iata: 'CGK', annualPaxM: 108.0, airlines: ['Garuda Indonesia', 'Lion Air', 'Batik Air'], passportMobility: 76, connectivityScore: 82 },
  RUS: { hubName: 'Sheremetyevo International (Moscow)', iata: 'SVO', annualPaxM: 105.0, airlines: ['Aeroflot', 'S7 Airlines', 'Pobeda'], passportMobility: 116, connectivityScore: 76 },
  KOR: { hubName: 'Incheon International Airport', iata: 'ICN', annualPaxM: 102.0, airlines: ['Korean Air', 'Asiana Airlines', 'Jeju Air'], passportMobility: 191, connectivityScore: 91 },
  CAN: { hubName: 'Toronto Pearson International', iata: 'YYZ', annualPaxM: 98.0, airlines: ['Air Canada', 'WestJet', 'Porter'], passportMobility: 188, connectivityScore: 90 },
  AUS: { hubName: 'Sydney Kingsford Smith Airport', iata: 'SYD', annualPaxM: 94.0, airlines: ['Qantas', 'Virgin Australia', 'Jetstar'], passportMobility: 189, connectivityScore: 86 },
  THA: { hubName: 'Suvarnabhumi Airport (Bangkok)', iata: 'BKK', annualPaxM: 88.0, airlines: ['Thai Airways', 'Thai AirAsia', 'Bangkok Airways'], passportMobility: 82, connectivityScore: 87 },
  SAU: { hubName: 'King Abdulaziz Int’l (Jeddah)', iata: 'JED', annualPaxM: 86.0, airlines: ['Saudia', 'flynas', 'Riyadh Air'], passportMobility: 88, connectivityScore: 86 },
  NLD: { hubName: 'Amsterdam Airport Schiphol', iata: 'AMS', annualPaxM: 71.0, airlines: ['KLM Royal Dutch Airlines', 'Transavia'], passportMobility: 191, connectivityScore: 94 },
  SGP: { hubName: 'Singapore Changi Airport', iata: 'SIN', annualPaxM: 67.7, airlines: ['Singapore Airlines', 'Scoot'], passportMobility: 195, connectivityScore: 94 },
  VNM: { hubName: 'Tan Son Nhat Int’l (Ho Chi Minh)', iata: 'SGN', annualPaxM: 66.0, airlines: ['Vietnam Airlines', 'VietJet Air'], passportMobility: 55, connectivityScore: 78 },
  MYS: { hubName: 'Kuala Lumpur International', iata: 'KUL', annualPaxM: 64.0, airlines: ['Malaysia Airlines', 'AirAsia', 'Batik Air'], passportMobility: 183, connectivityScore: 85 },
  PHL: { hubName: 'Ninoy Aquino Int’l (Manila)', iata: 'MNL', annualPaxM: 62.0, airlines: ['Philippine Airlines', 'Cebu Pacific'], passportMobility: 67, connectivityScore: 79 },
  HKG: { hubName: 'Hong Kong International Airport', iata: 'HKG', annualPaxM: 53.1, airlines: ['Cathay Pacific', 'HK Express'], passportMobility: 171, connectivityScore: 90 },
  QAT: { hubName: 'Hamad International Airport (Doha)', iata: 'DOH', annualPaxM: 52.7, airlines: ['Qatar Airways'], passportMobility: 108, connectivityScore: 92 },
  COL: { hubName: 'El Dorado International (Bogotá)', iata: 'BOG', annualPaxM: 51.0, airlines: ['Avianca', 'Wingo'], passportMobility: 135, connectivityScore: 79 },
  GRC: { hubName: 'Athens International Airport', iata: 'ATH', annualPaxM: 49.0, airlines: ['Aegean Airlines', 'SKY express'], passportMobility: 189, connectivityScore: 83 },
  PRT: { hubName: 'Humberto Delgado Airport (Lisbon)', iata: 'LIS', annualPaxM: 48.0, airlines: ['TAP Air Portugal', 'SATA Azores'], passportMobility: 190, connectivityScore: 84 },
  CHE: { hubName: 'Zurich Airport', iata: 'ZRH', annualPaxM: 47.0, airlines: ['SWISS International Air Lines', 'Edelweiss'], passportMobility: 190, connectivityScore: 89 },
  TWN: { hubName: 'Taiwan Taoyuan International', iata: 'TPE', annualPaxM: 45.0, airlines: ['EVA Air', 'China Airlines', 'STARLUX'], passportMobility: 141, connectivityScore: 84 },
  POL: { hubName: 'Warsaw Chopin Airport', iata: 'WAW', annualPaxM: 42.0, airlines: ['LOT Polish Airlines'], passportMobility: 189, connectivityScore: 82 },
  IRL: { hubName: 'Dublin Airport', iata: 'DUB', annualPaxM: 39.0, airlines: ['Aer Lingus', 'Ryanair'], passportMobility: 191, connectivityScore: 85 },
  NOR: { hubName: 'Oslo Gardermoen Airport', iata: 'OSL', annualPaxM: 38.0, airlines: ['Norwegian Air', 'Widerøe', 'SAS'], passportMobility: 191, connectivityScore: 81 },
  SWE: { hubName: 'Stockholm Arlanda Airport', iata: 'ARN', annualPaxM: 36.0, airlines: ['SAS Scandinavian Airlines'], passportMobility: 191, connectivityScore: 83 },
  AUT: { hubName: 'Vienna International Airport', iata: 'VIE', annualPaxM: 34.0, airlines: ['Austrian Airlines'], passportMobility: 191, connectivityScore: 85 },
  DNK: { hubName: 'Copenhagen Airport (Kastrup)', iata: 'CPH', annualPaxM: 33.0, airlines: ['SAS Scandinavian Airlines'], passportMobility: 191, connectivityScore: 84 },
  EGY: { hubName: 'Cairo International Airport', iata: 'CAI', annualPaxM: 32.0, airlines: ['EgyptAir', 'Air Cairo'], passportMobility: 52, connectivityScore: 80 },
  ZAF: { hubName: 'O.R. Tambo Int’l (Johannesburg)', iata: 'JNB', annualPaxM: 31.0, airlines: ['South African Airways', 'Airlink', 'FlySafair'], passportMobility: 106, connectivityScore: 80 },
  MAR: { hubName: 'Mohammed V Int’l (Casablanca)', iata: 'CMN', annualPaxM: 30.0, airlines: ['Royal Air Maroc'], passportMobility: 72, connectivityScore: 79 },
  ARG: { hubName: 'Ezeiza International (Buenos Aires)', iata: 'EZE', annualPaxM: 29.0, airlines: ['Aerolíneas Argentinas', 'Flybondi'], passportMobility: 172, connectivityScore: 76 },
  CHL: { hubName: 'Arturo Merino Benítez (Santiago)', iata: 'SCL', annualPaxM: 28.0, airlines: ['LATAM Airlines', 'Sky Airline'], passportMobility: 176, connectivityScore: 77 },
  BEL: { hubName: 'Brussels Airport (Zaventem)', iata: 'BRU', annualPaxM: 27.0, airlines: ['Brussels Airlines'], passportMobility: 191, connectivityScore: 84 },
  PER: { hubName: 'Jorge Chávez International (Lima)', iata: 'LIM', annualPaxM: 26.0, airlines: ['LATAM Perú', 'Sky Airline'], passportMobility: 142, connectivityScore: 75 },
  PAK: { hubName: 'Jinnah International (Karachi)', iata: 'KHI', annualPaxM: 25.0, airlines: ['Pakistan International Airlines (PIA)', 'Airblue'], passportMobility: 34, connectivityScore: 72 },
  NZL: { hubName: 'Auckland Airport', iata: 'AKL', annualPaxM: 24.0, airlines: ['Air New Zealand'], passportMobility: 190, connectivityScore: 78 },
  FIN: { hubName: 'Helsinki-Vantaa Airport', iata: 'HEL', annualPaxM: 22.0, airlines: ['Finnair'], passportMobility: 192, connectivityScore: 82 },
  ISR: { hubName: 'Ben Gurion Airport (Tel Aviv)', iata: 'TLV', annualPaxM: 21.0, airlines: ['El Al', 'Arkia', 'Israir'], passportMobility: 170, connectivityScore: 79 },
  PAN: { hubName: 'Tocumen International (Panama City)', iata: 'PTY', annualPaxM: 19.2, airlines: ['Copa Airlines'], passportMobility: 148, connectivityScore: 83 },
  ETH: { hubName: 'Bole International (Addis Ababa)', iata: 'ADD', annualPaxM: 18.6, airlines: ['Ethiopian Airlines'], passportMobility: 47, connectivityScore: 82 },
  CZE: { hubName: 'Václav Havel Airport Prague', iata: 'PRG', annualPaxM: 17.5, airlines: ['Smartwings'], passportMobility: 189, connectivityScore: 79 },
  ROU: { hubName: 'Henri Coandă Int’l (Bucharest)', iata: 'OTP', annualPaxM: 17.2, airlines: ['TAROM', 'HiSky'], passportMobility: 178, connectivityScore: 76 },
  HUN: { hubName: 'Budapest Ferenc Liszt Int’l', iata: 'BUD', annualPaxM: 17.0, airlines: ['Wizz Air'], passportMobility: 187, connectivityScore: 78 },
  NGA: { hubName: 'Murtala Muhammed Int’l (Lagos)', iata: 'LOS', annualPaxM: 16.5, airlines: ['Air Peace', 'Ibom Air'], passportMobility: 45, connectivityScore: 73 },
  IRN: { hubName: 'Imam Khomeini Int’l (Tehran)', iata: 'IKA', annualPaxM: 16.0, airlines: ['Iran Air', 'Mahan Air'], passportMobility: 44, connectivityScore: 66 },
  KAZ: { hubName: 'Almaty International Airport', iata: 'ALA', annualPaxM: 15.8, airlines: ['Air Astana', 'SCAT Airlines'], passportMobility: 78, connectivityScore: 73 },
  BGD: { hubName: 'Hazrat Shahjalal Int’l (Dhaka)', iata: 'DAC', annualPaxM: 14.5, airlines: ['Biman Bangladesh Airlines', 'US-Bangla'], passportMobility: 41, connectivityScore: 69 },
  KWT: { hubName: 'Kuwait International Airport', iata: 'KWI', annualPaxM: 15.4, airlines: ['Kuwait Airways', 'Jazeera Airways'], passportMobility: 100, connectivityScore: 76 },
  OMN: { hubName: 'Muscat International Airport', iata: 'MCT', annualPaxM: 14.0, airlines: ['Oman Air', 'SalamAir'], passportMobility: 88, connectivityScore: 75 },
  KEN: { hubName: 'Jomo Kenyatta Int’l (Nairobi)', iata: 'NBO', annualPaxM: 12.8, airlines: ['Kenya Airways', 'Jambojet'], passportMobility: 74, connectivityScore: 76 },
  DOM: { hubName: 'Punta Cana International', iata: 'PUJ', annualPaxM: 12.5, airlines: ['Arajet'], passportMobility: 74, connectivityScore: 74 },
  DZA: { hubName: 'Houari Boumediene (Algiers)', iata: 'ALG', annualPaxM: 11.4, airlines: ['Air Algérie', 'Tassili Airlines'], passportMobility: 55, connectivityScore: 70 },
  JOR: { hubName: 'Queen Alia International (Amman)', iata: 'AMM', annualPaxM: 9.8, airlines: ['Royal Jordanian'], passportMobility: 54, connectivityScore: 73 },
  BHR: { hubName: 'Bahrain International Airport', iata: 'BAH', annualPaxM: 9.4, airlines: ['Gulf Air'], passportMobility: 90, connectivityScore: 74 },
  ISL: { hubName: 'Keflavík International (Reykjavík)', iata: 'KEF', annualPaxM: 8.4, airlines: ['Icelandair', 'PLAY'], passportMobility: 187, connectivityScore: 77 },
  LKA: { hubName: 'Bandaranaike Int’l (Colombo)', iata: 'CMB', annualPaxM: 8.6, airlines: ['SriLankan Airlines'], passportMobility: 44, connectivityScore: 71 },
  UZB: { hubName: 'Islam Karimov Tashkent Int’l', iata: 'TAS', annualPaxM: 8.2, airlines: ['Uzbekistan Airways'], passportMobility: 62, connectivityScore: 69 },
  UKR: { hubName: 'Boryspil International (Kyiv)*', iata: 'KBP', annualPaxM: 0.5, airlines: ['SkyUp Airlines (charter ops)'], passportMobility: 148, connectivityScore: 34 },
};

// Real primary IATA codes for additional nations so practically all 197 countries display authentic codes
const EXTRA_IATA_MAP: Record<string, string> = {
  AFG: 'KBL', ALB: 'TIA', AND: 'LEU', AGO: 'LAD', ATG: 'ANU', ARM: 'EVN', AZE: 'GYD',
  BHS: 'NAS', BRB: 'BGI', BLR: 'MSQ', BLZ: 'BZE', BEN: 'COO', BTN: 'PBH', BOL: 'VVI',
  BIH: 'SJJ', BWA: 'GBE', BRN: 'BWN', BGR: 'SOF', BFA: 'OUA', BDI: 'BJM', CPV: 'SID',
  KHM: 'PNH', CMR: 'DLA', CAF: 'BGF', TCD: 'NDJ', COM: 'HAH', COG: 'BZV', COD: 'FIH',
  CRI: 'SJO', CIV: 'ABJ', HRV: 'ZAG', CUB: 'HAV', CYP: 'LCA', DJI: 'JIB', DMA: 'DOM',
  ECU: 'UIO', SLV: 'SAL', GNQ: 'SSG', ERI: 'ASM', EST: 'TLL', SWZ: 'SHO', FJI: 'NAN',
  GAB: 'LBV', GMB: 'BJL', GEO: 'TBS', GHA: 'ACC', GRD: 'GND', GTM: 'GUA', GIN: 'CKY',
  GNB: 'OXB', GUY: 'GEO', HTI: 'PAP', HND: 'XPL', IRQ: 'BGW', JAM: 'MBJ', KIR: 'TRW',
  PRK: 'FNJ', XKX: 'PRN', KGZ: 'FRU', LAO: 'VTE', LVA: 'RIX', LBN: 'BEY', LSO: 'MSU',
  LBR: 'ROB', LBY: 'MJI', LIE: 'ZRH', LTU: 'VNO', LUX: 'LUX', MDG: 'TNR', MWI: 'LLW',
  MDV: 'MLE', MLI: 'BKO', MLT: 'MLA', MHL: 'MAJ', MRT: 'NKC', MUS: 'MRU', FSM: 'PNI',
  MDA: 'RMO', MCO: 'MCM', MNG: 'UBN', MNE: 'TGD', MOZ: 'MPM', MMR: 'RGN', NAM: 'WDH',
  NRU: 'INU', NPL: 'KTM', NIC: 'MGA', NER: 'NIM', MKD: 'SKP', PLW: 'ROR', PSE: 'AMM',
  PNG: 'POM', PRY: 'ASU', RWA: 'KGL', KNA: 'SKB', LCA: 'UVF', VCT: 'SVD', WSM: 'APW',
  SMR: 'RMI', STP: 'TMS', SEN: 'DSS', SRB: 'BEG', SYC: 'SEZ', SLE: 'FNA', SVK: 'BTS',
  SVN: 'LJU', SLB: 'HIR', SOM: 'MGQ', SSD: 'JUB', SDN: 'PZU', SUR: 'PBM', SYR: 'DAM',
  TJK: 'DYU', TZA: 'DAR', TLS: 'DIL', TGO: 'LFW', TON: 'TBU', TTO: 'POS', TUN: 'TUN',
  TKM: 'ASB', TUV: 'FUN', UGA: 'EBB', URY: 'MVD', VUT: 'VLI', VAT: 'FCO', VEN: 'CCS',
  YEM: 'ADE', ZMB: 'LUN', ZWE: 'HRE',
};

const MEGA_HUB_ISOS = new Set(TOP_AVIATION_HUBS.map((h) => h.iso3));

export function buildAviationProfileRaw(
  iso3: string,
  name: string,
  capital: string,
  region: Region,
  gdpBillions: number,
  populationM: number,
  perCapitaUsd: number,
  softPowerScore: number,
  tourismVisitorsM: number
): AviationProfile {
  const curated = CURATED_AVIATION[iso3];
  if (curated) {
    return {
      primaryHubName: curated.hubName,
      primaryHubIata: curated.iata,
      annualPassengersM: curated.annualPaxM,
      majorAirlines: curated.airlines,
      passportMobilityScore: curated.passportMobility,
      connectivityScore: curated.connectivityScore,
      connectivityRank: 1, // Computed globally across all 197 nations in countries.ts
      isMegaHubNation: MEGA_HUB_ISOS.has(iso3),
    };
  }

  const iata = EXTRA_IATA_MAP[iso3] ?? iso3;
  const primaryHubName = `${capital} International Airport`;

  // Realistic national annual air passenger traffic estimate
  const gdpFactor = Math.pow(Math.max(0.2, gdpBillions), 0.56) * 0.28;
  const tourismFactor = tourismVisitorsM * 1.45;
  const popFactor = Math.sqrt(Math.max(0.05, populationM)) * 0.25;
  const rawPax = Math.max(0.06, Math.min(28, gdpFactor + tourismFactor + popFactor));
  const annualPassengersM = Number(rawPax.toFixed(rawPax >= 10 ? 1 : 2));

  // Region & income calibrated passport mobility (visa-free / VOA out of 197)
  const regionBaseMobility: Record<Region, number> = {
    Europe: 162,
    'North America': 122,
    'South America': 134,
    Oceania: 112,
    'Middle East': 68,
    Asia: 64,
    Africa: 58,
  };
  const wealthBoost =
    perCapitaUsd >= 40000
      ? 24
      : perCapitaUsd >= 18000
        ? 16
        : perCapitaUsd >= 8000
          ? 8
          : perCapitaUsd >= 3000
            ? 0
            : -10;
  const passportMobilityScore = Math.round(
    Math.max(28, Math.min(189, regionBaseMobility[region] + wealthBoost + (softPowerScore - 35) * 0.3))
  );

  // Direct global connectivity score (0-100)
  const paxScore = Math.min(48, (Math.log10(annualPassengersM + 1) / Math.log10(120)) * 48);
  const softFactor = softPowerScore * 0.32;
  const mobilityFactor = (passportMobilityScore / 197) * 20;
  const connectivityScore = Math.round(Math.max(12, Math.min(78, paxScore + softFactor + mobilityFactor)));

  const majorAirlines = [
    `${name} Airlines`,
    region === 'Europe'
      ? 'Regional EU Carriers'
      : region === 'Asia'
        ? 'Regional Asian Carriers'
        : `${capital} Regional Express`,
  ];

  return {
    primaryHubName,
    primaryHubIata: iata,
    annualPassengersM,
    majorAirlines,
    passportMobilityScore,
    connectivityScore,
    connectivityRank: 1, // Computed globally across all 197 nations in countries.ts
    isMegaHubNation: MEGA_HUB_ISOS.has(iso3),
  };
}

export function formatAirPassengers(millions: number): string {
  if (millions >= 100) return `${Math.round(millions)}M / yr`;
  if (millions >= 10) return `${millions.toFixed(1)}M / yr`;
  if (millions >= 1) return `${millions.toFixed(2)}M / yr`;
  return `${Math.round(millions * 1000)}K / yr`;
}

export function getPassportMobilityTier(score: number): {
  label: string;
  badgeClass: string;
} {
  if (score >= 175) {
    return {
      label: 'Top-Tier Global Mobility',
      badgeClass:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    };
  }
  if (score >= 130) {
    return {
      label: 'Strong Mobility',
      badgeClass:
        'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
    };
  }
  if (score >= 75) {
    return {
      label: 'Moderate Mobility',
      badgeClass:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    };
  }
  return {
    label: 'Limited Visa-Free Access',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };
}
