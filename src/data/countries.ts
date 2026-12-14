import { CountryRecord, InfluenceType, Region } from '../types';
import { getMilitaryBreakdown } from './militaryAssets';
import { buildLeadershipProfile, buildLivingStandardsRaw } from './countryProfiles';
import { buildTradeProfile } from './tradeData';
import { buildProjectionsRaw, buildResourceProfile } from './resourcesAndTrends';
import { buildSoftPowerBreakdown } from './softPowerData';
import { buildAviationProfileRaw } from './aviationData';
import { buildDemographicsProfileRaw } from './demographicsData';
import { buildSpaceTechProfileRaw } from './spaceTechData';
import { buildLandTransportProfileRaw } from './landTransportData';
import { buildGlobalIndicesProfile } from './globalIndicesData';
import { buildSecurityRiskProfile } from './securityWatchlistData';

type RawCountryTuple = [
  iso3: string,
  iso2: string,
  numericId: string,
  name: string,
  region: Region,
  capital: string,
  populationM: number,
  gdpBillions: number,
  gdpGrowth: number,
  perCapitaUsd: number,
  militaryScore: number,
  defenseBudgetB: number,
  activePersonnelK: number,
  nuclearCapable: boolean,
  softPowerScore: number,
  diplomacy: number,
  culture: number,
  education: number,
  trade: number,
  influenceType: InfluenceType,
];

const COUNTRY_DRIVERS: Record<string, string[]> = {
  USA: ['Global reserve currency & tech ecosystem', 'Entertainment, cinema & elite universities', 'Global alliance network & maritime reach'],
  CHN: ['Manufacturing backbone & Belt and Road trade', 'Infrastructure diplomacy & deep tech scale', 'Ancient heritage & expanding global media'],
  DEU: ['Precision engineering & industrial exports', 'European Union fiscal & diplomatic anchor', 'Tuition-free research universities'],
  JPN: ['Global pop culture, anime & culinary influence', 'Advanced robotics, automotive & electronics', 'Development finance & diplomatic stability'],
  IND: ['Digital public infrastructure & global IT talent', 'Bollywood, yoga, cricket & diaspora network', 'Non-aligned diplomacy & space exploration'],
  GBR: ['Global financial hub & English language reach', 'BBC, Premier League, literature & universities', 'Commonwealth & UN Security Council diplomacy'],
  FRA: ['Luxury, gastronomy, fashion & tourism leader', 'UN Security Council & EU strategic autonomy', 'Aerospace, nuclear energy & Francophonie'],
  ITA: ['Design, fashion, cuisine & UNESCO heritage', 'G7 manufacturing & Mediterranean trade', 'Cultural diplomacy & tourism appeal'],
  BRA: ['Global agricultural & renewable energy giant', 'Football, music, carnival & biodiversity', 'BRICS & Latin American diplomatic leadership'],
  CAN: ['Multilateral diplomacy & global immigration hub', 'Natural resources, clean energy & AI research', 'High quality of life & international education'],
  RUS: ['Strategic deterrence & energy commodities', 'Classical literature, ballet & space heritage', 'Eurasian geopolitical & security influence'],
  MEX: ['North American manufacturing integration', 'Global culinary, film & cultural reach', 'Latin American trade & diplomatic bridge'],
  AUS: ['Indo-Pacific security & resource exports', 'Higher education & livable coastal cities', 'Global sports & scientific research'],
  KOR: ['K-pop, cinema, gaming & global cultural wave', 'Semiconductors, shipbuilding & consumer tech', 'High-tech defense exports & trade reach'],
  ESP: ['Spanish language global cultural network', 'World-leading tourism & high-speed transit', 'Football clubs & renewable engineering'],
  IDN: ['ASEAN leadership & maritime chokepoint hub', 'Critical minerals & fast-growing digital market', 'Moderate diplomacy & cultural tourism'],
  NLD: ['Semiconductor lithography & maritime logistics', 'International law courts in The Hague', 'Agri-tech innovation & open trade'],
  TUR: ['Eurasian strategic bridge & NATO flank', 'Global television drama exports & aviation hub', 'Autonomous defense systems & regional mediation'],
  SAU: ['Global energy markets & sovereign capital', 'Custodianship of Islamic heritage sites', 'Vision 2030 mega-projects & regional mediation'],
  CHE: ['Neutrality, Geneva institutions & diplomacy', 'Global wealth management & pharma leadership', 'Precision watchmaking & scientific research'],
  POL: ['Central European industrial & defense pillar', 'Rapid EU economic convergence & tech talent', 'Eastern flank security & logistics hub'],
  TWN: ['Global foundry & advanced chip ecosystem', 'Democratic resilience & electronics supply chain', 'Vibrant night-market cuisine & civic tech'],
  BEL: ['Seat of EU institutions & NATO headquarters', 'Pharmaceuticals, diamonds & logistics hubs', 'Multilateral trade & diplomacy'],
  SWE: ['Clean-tech startups, music & global design', 'Nobel Prize heritage & scientific R&D', 'Nordic governance & defense aerospace'],
  ARG: ['Global football icon & literary culture', 'Agribusiness, lithium & shale energy', 'Higher education & Southern Cone diplomacy'],
  IRL: ['European tech & pharmaceutical headquarters', 'Global diaspora & literary heritage', 'Pro-trade English-speaking EU gateway'],
  AUT: ['Classical music, arts & alpine tourism', 'Vienna multilateral diplomacy & OSCE hub', 'Central European banking & precision industry'],
  ISR: ['Cybersecurity, AI & venture startup density', 'Advanced defense R&D & water-tech', 'Global scientific & medical innovation'],
  ARE: ['Global aviation, trade & financial crossroads', 'Space exploration, architecture & luxury tourism', 'Sovereign capital & diplomatic convening'],
  THA: ['Global culinary & hospitality powerhouse', 'Southeast Asian automotive & electronics base', 'Buddhist heritage & wellness tourism'],
  SGP: ['Premier Asian financial & maritime nexus', 'Governance efficiency & urban planning model', 'World-ranked universities & trade neutrality'],
  NOR: ['Sovereign wealth fund & peace mediation', 'Clean hydro-energy & maritime engineering', 'Nordic welfare & environmental leadership'],
  PHL: ['Global English-speaking services & maritime talent', 'Vibrant diaspora & ASEAN growth market', 'Indo-Pacific strategic maritime geography'],
  VNM: ['High-growth electronics & apparel manufacturing', 'Strategic Indo-Pacific trade agreements', 'Rich culinary & heritage tourism'],
  BGD: ['Global apparel & textile supply backbone', 'UN peacekeeping leadership & microfinance model', 'Rapidly expanding South Asian consumer market'],
  MYS: ['Semiconductor assembly & Islamic finance hub', 'Multicultural culinary & eco-tourism appeal', 'ASEAN trade & Strait of Malacca gateway'],
  IRN: ['Regional strategic reach & energy reserves', 'Persian literary, architectural & cinema heritage', 'Scientific engineering & regional corridors'],
  EGY: ['Suez Canal maritime artery & Arab leadership', 'Ancient civilization & global archaeological allure', 'Regional diplomatic & cultural broadcasting hub'],
  ZAF: ['African financial, mining & industrial hub', 'BRICS & continental diplomatic voice', 'Biodiversity tourism & rugby/cricket culture'],
  DNK: ['Green wind energy & pharmaceutical innovation', 'Nordic architecture, cuisine & design ethos', 'Maritime shipping & high social trust'],
  HKG: ['International capital & trade gateway', 'Cinema heritage & culinary excellence', 'Rule-of-law commercial infrastructure'],
  PAK: ['Strategic nuclear deterrence & South Asian pivot', 'Global cricket passion & UN peacekeeping', 'Large young workforce & regional transit corridor'],
  COL: ['Biodiversity, coffee & Latin music exports', 'Pacific-Caribbean trade positioning', 'Growing tech & creative economy'],
  CHL: ['Copper, lithium & clean solar transition', 'Stable macroeconomic governance & wine exports', 'Astronomical observatories & Pacific trade'],
  FIN: ['Education benchmark, gaming & telecom R&D', 'Nordic sustainability & Arctic expertise', 'High civic trust & NATO northern security'],
  ROU: ['Black Sea NATO logistics & EU tech talent', 'Automotive manufacturing & digital services', 'Carpathian heritage & regional energy'],
  CZE: ['Central European automotive & industrial precision', 'Prague architectural & cultural tourism', 'Engineering education & defense manufacturing'],
  PRT: ['Atlantic maritime heritage & renewable grid', 'Global tech summit & digital nomad appeal', 'Lusophone cultural ties & tourism'],
  NZL: ['Environmental stewardship & film production', 'Pacific diplomacy & agri-science exports', 'High institutional trust & adventure tourism'],
  PER: ['World-renowned gastronomy & Incan heritage', 'Copper & precious metals global supply', 'Andean trade & Pacific Alliance'],
  GRC: ['Global maritime shipping fleet leadership', 'Classical philosophy, heritage & island tourism', 'Eastern Mediterranean energy & EU gateway'],
  QAT: ['Global LNG leader & sovereign investment', 'International broadcasting & sports diplomacy', 'Conflict mediation & aviation connectivity'],
  KAZ: ['Central Asian energy, uranium & transit hub', 'Multi-vector diplomacy between East and West', 'Digital banking & Eurasian logistics'],
  DZA: ['North African gas exports & strategic territory', 'Regional security & African Union influence', 'Mediterranean energy corridor'],
  NGA: ['Nollywood cinema, Afrobeats & cultural wave', 'Africa’s largest population & fintech hubs', 'West African diplomatic & energy weight'],
  UKR: ['Global grain basket & resilient tech sector', 'Battlefield drone & defense innovation', 'European security & cultural resilience'],
  MAR: ['Atlantic-Mediterranean trade & renewable solar', 'Automotive & aerospace manufacturing', 'Tourism, heritage & African diplomacy'],
  KEN: ['East African fintech, mobile money & hub', 'Global athletics dominance & safari conservation', 'UN Nairobi headquarters & regional diplomacy'],
  ETH: ['African Union headquarters & aviation hub', 'Coffee heritage & hydropower expansion', 'Horn of Africa demographic & diplomatic scale'],
};

// Complete 197-country global sovereign dataset (IMF / World Bank / SIPRI / UN calibrated public baselines)
const RAW_COUNTRIES: RawCountryTuple[] = [
  // NORTH AMERICA
  ['USA', 'US', '840', 'United States', 'North America', 'Washington, D.C.', 340.1, 29185, 2.8, 85810, 99.2, 916.0, 1328, true, 96.4, 95, 99, 97, 95, 'Global Superpower'],
  ['CAN', 'CA', '124', 'Canada', 'North America', 'Ottawa', 41.3, 2241, 1.3, 54260, 56.4, 27.2, 68, false, 78.5, 81, 74, 84, 75, 'Cultural & Diplomatic'],
  ['MEX', 'MX', '484', 'Mexico', 'North America', 'Mexico City', 130.9, 1852, 1.5, 14150, 52.8, 11.8, 250, false, 54.6, 56, 68, 45, 55, 'Regional Power'],
  ['GTM', 'GT', '320', 'Guatemala', 'North America', 'Guatemala City', 18.4, 113, 3.5, 6140, 21.4, 0.48, 22, false, 29.5, 31, 35, 22, 30, 'Developing Economy'],
  ['DOM', 'DO', '214', 'Dominican Republic', 'North America', 'Santo Domingo', 11.4, 124, 5.1, 10880, 24.5, 0.85, 56, false, 36.8, 35, 44, 29, 39, 'Emerging Growth Hub'],
  ['CUB', 'CU', '192', 'Cuba', 'North America', 'Havana', 11.0, 107, -1.0, 9730, 39.2, 1.1, 49, false, 34.1, 38, 52, 42, 14, 'Developing Economy'],
  ['PAN', 'PA', '591', 'Panama', 'North America', 'Panama City', 4.5, 87, 2.5, 19330, 18.2, 0.72, 26, false, 41.4, 42, 34, 32, 58, 'Emerging Growth Hub'],
  ['CRI', 'CR', '188', 'Costa Rica', 'North America', 'San José', 5.2, 95, 4.0, 18270, 9.5, 0.0, 0, false, 45.2, 51, 46, 44, 42, 'High-Income Niche'],
  ['HND', 'HN', '340', 'Honduras', 'North America', 'Tegucigalpa', 10.8, 37, 3.6, 3430, 18.9, 0.44, 16, false, 24.1, 25, 26, 20, 25, 'Developing Economy'],
  ['SLV', 'SV', '222', 'El Salvador', 'North America', 'San Salvador', 6.4, 35, 3.0, 5470, 19.6, 0.41, 24, false, 27.8, 29, 28, 23, 31, 'Developing Economy'],
  ['NIC', 'NI', '558', 'Nicaragua', 'North America', 'Managua', 7.1, 19, 3.8, 2680, 17.5, 0.12, 12, false, 21.6, 20, 25, 20, 22, 'Developing Economy'],
  ['TTO', 'TT', '780', 'Trinidad and Tobago', 'North America', 'Port of Spain', 1.5, 28, 1.6, 18670, 14.2, 0.25, 5, false, 33.4, 36, 41, 31, 33, 'High-Income Niche'],
  ['JAM', 'JM', '388', 'Jamaica', 'North America', 'Kingston', 2.8, 20, 1.8, 7140, 14.8, 0.28, 6, false, 43.7, 38, 66, 33, 32, 'Cultural & Diplomatic'],
  ['HTI', 'HT', '332', 'Haiti', 'North America', 'Port-au-Prince', 11.8, 24, -2.5, 2030, 6.2, 0.04, 2, false, 15.8, 16, 24, 11, 12, 'Developing Economy'],
  ['BHS', 'BS', '044', 'Bahamas', 'North America', 'Nassau', 0.41, 15, 2.3, 36590, 10.4, 0.12, 2, false, 37.9, 39, 43, 29, 41, 'High-Income Niche'],
  ['BRB', 'BB', '052', 'Barbados', 'North America', 'Bridgetown', 0.28, 6.9, 3.9, 24640, 8.8, 0.06, 1, false, 36.2, 42, 40, 35, 32, 'High-Income Niche'],
  ['BLZ', 'BZ', '084', 'Belize', 'North America', 'Belmopan', 0.42, 3.3, 4.2, 7860, 8.5, 0.03, 1.5, false, 24.5, 26, 28, 21, 24, 'Developing Economy'],
  ['LCA', 'LC', '662', 'Saint Lucia', 'North America', 'Castries', 0.18, 2.6, 3.1, 14440, 5.4, 0.01, 0.5, false, 26.8, 29, 31, 23, 25, 'Developing Economy'],
  ['ATG', 'AG', '028', 'Antigua and Barbuda', 'North America', "Saint John's", 0.09, 2.1, 4.5, 23330, 5.2, 0.01, 0.3, false, 27.1, 29, 30, 23, 27, 'High-Income Niche'],
  ['GRD', 'GD', '308', 'Grenada', 'North America', "Saint George's", 0.12, 1.4, 3.8, 11670, 4.8, 0.01, 0.3, false, 25.0, 27, 29, 22, 23, 'Developing Economy'],
  ['VCT', 'VC', '670', 'Saint Vincent and the Grenadines', 'North America', 'Kingstown', 0.10, 1.1, 4.2, 11000, 4.5, 0.01, 0.3, false, 23.4, 26, 26, 21, 21, 'Developing Economy'],
  ['KNA', 'KN', '659', 'Saint Kitts and Nevis', 'North America', 'Basseterre', 0.05, 1.1, 3.5, 22000, 4.6, 0.01, 0.3, false, 25.8, 28, 27, 23, 26, 'High-Income Niche'],
  ['DMA', 'DM', '212', 'Dominica', 'North America', 'Roseau', 0.07, 0.7, 4.6, 10000, 4.2, 0.01, 0.2, false, 23.2, 26, 26, 21, 20, 'Developing Economy'],

  // SOUTH AMERICA
  ['BRA', 'BR', '076', 'Brazil', 'South America', 'Brasília', 212.6, 2179, 3.0, 10250, 68.4, 22.9, 360, false, 64.8, 66, 79, 53, 61, 'Regional Power'],
  ['ARG', 'AR', '032', 'Argentina', 'South America', 'Buenos Aires', 45.7, 633, -1.8, 13850, 51.2, 3.2, 83, false, 53.9, 55, 71, 52, 42, 'Cultural & Diplomatic'],
  ['COL', 'CO', '170', 'Colombia', 'South America', 'Bogotá', 52.9, 419, 1.6, 7920, 49.6, 10.7, 293, false, 47.2, 48, 59, 41, 44, 'Regional Power'],
  ['CHL', 'CL', '152', 'Chile', 'South America', 'Santiago', 19.8, 330, 2.5, 16670, 46.8, 5.5, 80, false, 51.5, 56, 48, 50, 55, 'Emerging Growth Hub'],
  ['PER', 'PE', '604', 'Peru', 'South America', 'Lima', 34.2, 283, 3.0, 8270, 43.2, 2.8, 95, false, 44.6, 45, 58, 36, 43, 'Emerging Growth Hub'],
  ['ECU', 'EC', '218', 'Ecuador', 'South America', 'Quito', 18.1, 122, 0.3, 6740, 34.8, 2.6, 41, false, 34.8, 36, 42, 30, 32, 'Developing Economy'],
  ['VEN', 'VE', '862', 'Venezuela', 'South America', 'Caracas', 28.4, 106, 3.0, 3730, 41.5, 1.8, 123, false, 24.4, 22, 38, 22, 18, 'Developing Economy'],
  ['URY', 'UY', '858', 'Uruguay', 'South America', 'Montevideo', 3.4, 82, 3.2, 24120, 25.4, 1.3, 21, false, 48.1, 54, 51, 46, 44, 'High-Income Niche'],
  ['BOL', 'BO', '068', 'Bolivia', 'South America', 'Sucre', 12.4, 48, 1.6, 3870, 27.6, 0.62, 34, false, 28.2, 29, 36, 24, 24, 'Developing Economy'],
  ['PRY', 'PY', '600', 'Paraguay', 'South America', 'Asunción', 6.9, 45, 3.8, 6520, 24.2, 0.42, 14, false, 30.6, 32, 33, 24, 33, 'Developing Economy'],
  ['GUY', 'GY', '328', 'Guyana', 'South America', 'Georgetown', 0.83, 23, 38.0, 27710, 12.6, 0.14, 3.5, false, 32.1, 33, 26, 24, 46, 'Emerging Growth Hub'],
  ['SUR', 'SR', '740', 'Suriname', 'South America', 'Paramaribo', 0.63, 4.5, 3.0, 7140, 9.4, 0.06, 2, false, 23.8, 26, 26, 20, 23, 'Developing Economy'],

  // EUROPE
  ['DEU', 'DE', '276', 'Germany', 'Europe', 'Berlin', 84.5, 4660, 0.2, 55150, 72.4, 88.5, 182, false, 88.2, 89, 83, 91, 91, 'Economic Powerhouse'],
  ['GBR', 'GB', '826', 'United Kingdom', 'Europe', 'London', 68.7, 3644, 1.1, 53040, 81.2, 81.8, 148, true, 92.6, 93, 96, 94, 88, 'Global Superpower'],
  ['FRA', 'FR', '250', 'France', 'Europe', 'Paris', 68.4, 3162, 1.1, 46230, 80.5, 64.7, 204, true, 89.8, 92, 95, 86, 84, 'Global Superpower'],
  ['ITA', 'IT', '380', 'Italy', 'Europe', 'Rome', 58.9, 2373, 0.7, 40290, 74.1, 38.0, 165, false, 81.4, 79, 93, 74, 78, 'Cultural & Diplomatic'],
  ['RUS', 'RU', '643', 'Russia', 'Europe', 'Moscow', 143.8, 2174, 3.6, 15120, 93.8, 145.0, 1320, true, 56.2, 54, 68, 61, 44, 'Hard Power Specialist'],
  ['ESP', 'ES', '724', 'Spain', 'Europe', 'Madrid', 48.6, 1723, 2.9, 35450, 65.8, 24.6, 122, false, 78.9, 77, 89, 72, 75, 'Cultural & Diplomatic'],
  ['NLD', 'NL', '528', 'Netherlands', 'Europe', 'Amsterdam', 18.0, 1218, 0.8, 67670, 54.6, 23.2, 42, false, 79.4, 82, 74, 82, 84, 'Economic Powerhouse'],
  ['CHE', 'CH', '756', 'Switzerland', 'Europe', 'Bern', 8.9, 937, 1.3, 105280, 49.4, 6.7, 24, false, 86.1, 91, 74, 89, 90, 'High-Income Niche'],
  ['POL', 'PL', '616', 'Poland', 'Europe', 'Warsaw', 36.6, 915, 3.0, 25000, 67.2, 38.0, 216, false, 60.4, 62, 58, 60, 63, 'Regional Power'],
  ['BEL', 'BE', '056', 'Belgium', 'Europe', 'Brussels', 11.8, 665, 1.1, 56360, 43.5, 8.6, 25, false, 72.1, 83, 66, 73, 71, 'Cultural & Diplomatic'],
  ['SWE', 'SE', '752', 'Sweden', 'Europe', 'Stockholm', 10.6, 610, 0.9, 57550, 56.2, 13.4, 24, false, 81.2, 83, 78, 84, 81, 'Cultural & Diplomatic'],
  ['IRL', 'IE', '372', 'Ireland', 'Europe', 'Dublin', 5.3, 577, 0.5, 108870, 24.8, 1.4, 8.5, false, 71.4, 73, 72, 71, 76, 'High-Income Niche'],
  ['AUT', 'AT', '040', 'Austria', 'Europe', 'Vienna', 9.2, 535, 0.4, 58150, 41.2, 4.9, 23, false, 74.6, 79, 80, 72, 70, 'Cultural & Diplomatic'],
  ['NOR', 'NO', '578', 'Norway', 'Europe', 'Oslo', 5.6, 484, 1.5, 86430, 52.1, 10.4, 23, false, 77.8, 85, 68, 77, 81, 'High-Income Niche'],
  ['DNK', 'DK', '208', 'Denmark', 'Europe', 'Copenhagen', 6.0, 429, 2.4, 71500, 46.8, 9.9, 17, false, 78.2, 81, 74, 80, 79, 'High-Income Niche'],
  ['ROU', 'RO', '642', 'Romania', 'Europe', 'Bucharest', 19.0, 383, 1.9, 20160, 48.2, 8.6, 72, false, 47.4, 50, 46, 46, 49, 'Emerging Growth Hub'],
  ['CZE', 'CZ', '203', 'Czechia', 'Europe', 'Prague', 10.9, 345, 1.1, 31650, 47.5, 6.8, 28, false, 60.8, 61, 65, 60, 60, 'Economic Powerhouse'],
  ['PRT', 'PT', '620', 'Portugal', 'Europe', 'Lisbon', 10.6, 308, 1.9, 29060, 44.6, 4.6, 24, false, 68.5, 68, 76, 63, 64, 'Cultural & Diplomatic'],
  ['FIN', 'FI', '246', 'Finland', 'Europe', 'Helsinki', 5.6, 304, 0.2, 54290, 53.8, 7.3, 24, false, 74.9, 77, 67, 84, 73, 'High-Income Niche'],
  ['GRC', 'GR', '300', 'Greece', 'Europe', 'Athens', 10.4, 257, 2.3, 24710, 56.8, 7.7, 132, false, 64.2, 62, 79, 55, 58, 'Cultural & Diplomatic'],
  ['HUN', 'HU', '348', 'Hungary', 'Europe', 'Budapest', 9.6, 223, 1.5, 23230, 44.1, 4.7, 41, false, 52.8, 52, 57, 52, 52, 'Emerging Growth Hub'],
  ['UKR', 'UA', '804', 'Ukraine', 'Europe', 'Kyiv', 36.7, 190, 3.0, 5180, 74.6, 64.8, 900, false, 53.4, 62, 56, 51, 39, 'Hard Power Specialist'],
  ['SVK', 'SK', '703', 'Slovakia', 'Europe', 'Bratislava', 5.4, 141, 2.2, 26110, 37.8, 2.9, 19, false, 48.2, 50, 46, 47, 51, 'Emerging Growth Hub'],
  ['BGR', 'BG', '100', 'Bulgaria', 'Europe', 'Sofia', 6.4, 112, 2.3, 17500, 39.4, 2.3, 37, false, 44.1, 46, 45, 43, 44, 'Emerging Growth Hub'],
  ['HRV', 'HR', '191', 'Croatia', 'Europe', 'Zagreb', 3.8, 93, 3.6, 24470, 36.2, 1.6, 15, false, 54.6, 53, 64, 48, 50, 'Cultural & Diplomatic'],
  ['LUX', 'LU', '442', 'Luxembourg', 'Europe', 'Luxembourg City', 0.67, 93, 1.3, 138810, 17.4, 0.88, 1, false, 69.2, 76, 55, 67, 81, 'High-Income Niche'],
  ['SRB', 'RS', '688', 'Serbia', 'Europe', 'Belgrade', 6.6, 89, 3.9, 13480, 43.8, 2.2, 25, false, 43.2, 44, 47, 42, 40, 'Emerging Growth Hub'],
  ['LTU', 'LT', '440', 'Lithuania', 'Europe', 'Vilnius', 2.9, 85, 2.4, 29310, 34.6, 2.5, 23, false, 51.8, 55, 46, 53, 54, 'High-Income Niche'],
  ['SVN', 'SI', '705', 'Slovenia', 'Europe', 'Ljubljana', 2.1, 73, 1.6, 34760, 31.2, 1.1, 7.5, false, 55.4, 57, 54, 55, 56, 'High-Income Niche'],
  ['BLR', 'BY', '112', 'Belarus', 'Europe', 'Minsk', 9.1, 76, 3.6, 8350, 42.6, 1.4, 63, false, 29.8, 26, 34, 38, 26, 'Hard Power Specialist'],
  ['LVA', 'LV', '428', 'Latvia', 'Europe', 'Riga', 1.87, 45, 1.2, 24060, 30.8, 1.4, 17, false, 47.6, 51, 44, 49, 47, 'High-Income Niche'],
  ['EST', 'EE', '233', 'Estonia', 'Europe', 'Tallinn', 1.37, 43, 0.8, 31390, 31.4, 1.5, 7.7, false, 58.2, 59, 48, 64, 63, 'High-Income Niche'],
  ['CYP', 'CY', '196', 'Cyprus', 'Europe', 'Nicosia', 0.94, 36, 3.4, 38300, 26.8, 0.58, 12, false, 50.4, 53, 49, 47, 53, 'High-Income Niche'],
  ['ISL', 'IS', '352', 'Iceland', 'Europe', 'Reykjavik', 0.39, 33, 1.5, 84620, 11.2, 0.08, 0.3, false, 64.5, 67, 68, 63, 60, 'High-Income Niche'],
  ['BIH', 'BA', '070', 'Bosnia and Herzegovina', 'Europe', 'Sarajevo', 3.2, 29, 2.6, 9060, 23.4, 0.24, 10, false, 33.8, 34, 38, 31, 31, 'Developing Economy'],
  ['ALB', 'AL', '008', 'Albania', 'Europe', 'Tirana', 2.7, 27, 3.6, 10000, 26.2, 0.52, 8.5, false, 36.4, 38, 40, 31, 35, 'Emerging Growth Hub'],
  ['MLT', 'MT', '470', 'Malta', 'Europe', 'Valletta', 0.56, 24, 5.0, 42860, 13.8, 0.12, 1.9, false, 49.6, 52, 48, 46, 53, 'High-Income Niche'],
  ['MDA', 'MD', '498', 'Moldova', 'Europe', 'Chișinău', 2.4, 18, 2.6, 7500, 17.8, 0.11, 6.5, false, 31.2, 34, 32, 30, 28, 'Developing Economy'],
  ['MKD', 'MK', '807', 'North Macedonia', 'Europe', 'Skopje', 1.82, 16, 2.2, 8790, 21.6, 0.33, 8, false, 33.4, 36, 34, 31, 32, 'Developing Economy'],
  ['XKX', 'XK', '383', 'Kosovo', 'Europe', 'Pristina', 1.6, 11, 3.8, 6880, 16.5, 0.17, 5, false, 29.2, 30, 32, 27, 27, 'Developing Economy'],
  ['MCO', 'MC', '492', 'Monaco', 'Europe', 'Monaco', 0.04, 10, 4.0, 250000, 6.2, 0.03, 0.3, false, 57.8, 52, 68, 44, 67, 'High-Income Niche'],
  ['LIE', 'LI', '438', 'Liechtenstein', 'Europe', 'Vaduz', 0.04, 8.2, 1.8, 205000, 4.0, 0.0, 0, false, 49.2, 50, 40, 46, 61, 'High-Income Niche'],
  ['MNE', 'ME', '499', 'Montenegro', 'Europe', 'Podgorica', 0.62, 8.1, 3.7, 13060, 17.2, 0.16, 2.4, false, 37.6, 39, 41, 33, 36, 'Emerging Growth Hub'],
  ['AND', 'AD', '020', 'Andorra', 'Europe', 'Andorra la Vella', 0.08, 4.0, 2.1, 50000, 4.2, 0.0, 0, false, 38.4, 38, 42, 34, 40, 'High-Income Niche'],
  ['SMR', 'SM', '674', 'San Marino', 'Europe', 'San Marino', 0.03, 2.0, 1.5, 66670, 4.1, 0.01, 0.1, false, 35.8, 38, 39, 32, 34, 'High-Income Niche'],
  ['VAT', 'VA', '336', 'Vatican City', 'Europe', 'Vatican City', 0.001, 0.04, 1.0, 40000, 5.0, 0.01, 0.1, false, 71.5, 88, 92, 58, 24, 'Cultural & Diplomatic'],

  // ASIA
  ['CHN', 'CN', '156', 'China', 'Asia', 'Beijing', 1409.0, 18744, 4.9, 13300, 96.4, 296.0, 2035, true, 84.5, 84, 81, 85, 92, 'Global Superpower'],
  ['JPN', 'JP', '392', 'Japan', 'Asia', 'Tokyo', 123.7, 4026, 0.6, 32550, 77.8, 55.3, 247, false, 89.4, 85, 94, 88, 90, 'Economic Powerhouse'],
  ['IND', 'IN', '356', 'India', 'Asia', 'New Delhi', 1441.7, 3913, 6.8, 2710, 86.2, 83.6, 1455, true, 73.6, 75, 82, 68, 72, 'Global Superpower'],
  ['KOR', 'KR', '410', 'South Korea', 'Asia', 'Seoul', 51.7, 1870, 2.2, 36170, 79.4, 47.9, 600, false, 82.8, 76, 91, 84, 83, 'Economic Powerhouse'],
  ['IDN', 'ID', '360', 'Indonesia', 'Asia', 'Jakarta', 281.6, 1396, 5.0, 4960, 66.8, 10.6, 400, false, 56.4, 59, 60, 48, 58, 'Regional Power'],
  ['TWN', 'TW', '158', 'Taiwan', 'Asia', 'Taipei', 23.4, 790, 4.1, 33760, 62.4, 19.1, 215, false, 65.8, 54, 67, 74, 78, 'Economic Powerhouse'],
  ['SGP', 'SG', '702', 'Singapore', 'Asia', 'Singapore', 6.0, 547, 3.5, 91170, 55.2, 15.2, 51, false, 81.6, 82, 69, 85, 93, 'High-Income Niche'],
  ['THA', 'TH', '764', 'Thailand', 'Asia', 'Bangkok', 71.6, 526, 2.7, 7350, 58.6, 5.9, 360, false, 61.2, 58, 75, 51, 61, 'Cultural & Diplomatic'],
  ['PHL', 'PH', '608', 'Philippines', 'Asia', 'Manila', 115.8, 462, 5.8, 3990, 51.4, 4.9, 150, false, 47.8, 49, 56, 43, 46, 'Emerging Growth Hub'],
  ['VNM', 'VN', '704', 'Vietnam', 'Asia', 'Hanoi', 100.9, 476, 6.5, 4720, 61.8, 7.9, 482, false, 51.2, 53, 54, 45, 56, 'Emerging Growth Hub'],
  ['BGD', 'BD', '050', 'Bangladesh', 'Asia', 'Dhaka', 173.6, 451, 5.2, 2600, 49.2, 4.4, 163, false, 38.4, 42, 39, 31, 42, 'Emerging Growth Hub'],
  ['MYS', 'MY', '458', 'Malaysia', 'Asia', 'Kuala Lumpur', 34.5, 422, 5.1, 12230, 50.6, 4.2, 113, false, 57.6, 59, 57, 54, 62, 'Emerging Growth Hub'],
  ['PAK', 'PK', '586', 'Pakistan', 'Asia', 'Islamabad', 245.2, 375, 2.5, 1530, 73.4, 10.2, 654, true, 41.2, 44, 48, 32, 36, 'Hard Power Specialist'],
  ['KAZ', 'KZ', '398', 'Kazakhstan', 'Asia', 'Astana', 20.2, 288, 4.3, 14260, 45.8, 2.6, 77, false, 45.6, 51, 41, 44, 48, 'Regional Power'],
  ['UZB', 'UZ', '860', 'Uzbekistan', 'Asia', 'Tashkent', 37.2, 115, 6.0, 3090, 43.2, 2.2, 65, false, 38.2, 41, 42, 33, 37, 'Emerging Growth Hub'],
  ['LKA', 'LK', '144', 'Sri Lanka', 'Asia', 'Sri Jayawardenepura Kotte', 22.0, 94, 4.4, 4270, 35.4, 1.4, 240, false, 38.6, 40, 46, 35, 33, 'Developing Economy'],
  ['TKM', 'TM', '795', 'Turkmenistan', 'Asia', 'Ashgabat', 7.4, 84, 5.5, 11350, 34.2, 1.2, 37, false, 24.8, 24, 25, 22, 28, 'Developing Economy'],
  ['AZE', 'AZ', '031', 'Azerbaijan', 'Asia', 'Baku', 10.2, 75, 3.8, 7350, 46.4, 3.8, 67, false, 41.8, 45, 40, 36, 46, 'Regional Power'],
  ['MMR', 'MM', '104', 'Myanmar', 'Asia', 'Naypyidaw', 54.5, 65, 1.0, 1190, 47.6, 2.5, 350, false, 22.4, 20, 31, 18, 21, 'Hard Power Specialist'],
  ['KHM', 'KH', '116', 'Cambodia', 'Asia', 'Phnom Penh', 17.6, 46, 5.8, 2610, 28.4, 0.72, 124, false, 33.2, 33, 42, 24, 34, 'Emerging Growth Hub'],
  ['NPL', 'NP', '524', 'Nepal', 'Asia', 'Kathmandu', 29.7, 43, 4.2, 1450, 26.8, 0.45, 96, false, 33.6, 35, 46, 26, 26, 'Developing Economy'],
  ['GEO', 'GE', '268', 'Georgia', 'Asia', 'Tbilisi', 3.7, 34, 8.2, 9190, 31.6, 0.56, 21, false, 43.2, 45, 48, 38, 43, 'Emerging Growth Hub'],
  ['ARM', 'AM', '051', 'Armenia', 'Asia', 'Yerevan', 3.0, 26, 5.9, 8670, 32.8, 1.4, 45, false, 38.4, 40, 45, 36, 33, 'Emerging Growth Hub'],
  ['PRK', 'KP', '408', 'North Korea', 'Asia', 'Pyongyang', 26.2, 29, 1.2, 1110, 62.5, 4.5, 1280, true, 14.2, 14, 16, 18, 8, 'Hard Power Specialist'],
  ['MNG', 'MN', '496', 'Mongolia', 'Asia', 'Ulaanbaatar', 3.5, 24, 5.2, 6860, 24.6, 0.14, 10, false, 32.8, 36, 37, 29, 30, 'Developing Economy'],
  ['AFG', 'AF', '004', 'Afghanistan', 'Asia', 'Kabul', 42.6, 17, 2.0, 400, 29.8, 0.65, 150, false, 15.2, 14, 21, 12, 13, 'Developing Economy'],
  ['LAO', 'LA', '418', 'Laos', 'Asia', 'Vientiane', 7.7, 16, 4.1, 2080, 22.8, 0.08, 29, false, 26.4, 29, 30, 21, 26, 'Developing Economy'],
  ['KGZ', 'KG', '417', 'Kyrgyzstan', 'Asia', 'Bishkek', 7.2, 17, 7.2, 2360, 25.4, 0.28, 12, false, 29.8, 32, 31, 27, 29, 'Emerging Growth Hub'],
  ['BRN', 'BN', '096', 'Brunei', 'Asia', 'Bandar Seri Begawan', 0.46, 16, 2.8, 34780, 22.4, 0.48, 7.2, false, 39.2, 42, 34, 36, 45, 'High-Income Niche'],
  ['TJK', 'TJ', '762', 'Tajikistan', 'Asia', 'Dushanbe', 10.4, 14, 7.4, 1350, 24.8, 0.24, 9.5, false, 26.2, 28, 28, 23, 25, 'Developing Economy'],
  ['MDV', 'MV', '462', 'Maldives', 'Asia', 'Malé', 0.53, 7.1, 5.2, 13400, 9.6, 0.09, 3.5, false, 41.8, 39, 52, 29, 44, 'Cultural & Diplomatic'],
  ['BTN', 'BT', '064', 'Bhutan', 'Asia', 'Thimphu', 0.79, 3.2, 5.5, 4050, 10.8, 0.04, 8, false, 36.8, 38, 47, 30, 29, 'Cultural & Diplomatic'],
  ['TLS', 'TL', '626', 'Timor-Leste', 'Asia', 'Dili', 1.4, 2.1, 3.4, 1500, 9.2, 0.04, 2.2, false, 22.8, 27, 23, 19, 21, 'Developing Economy'],

  // MIDDLE EAST
  ['TUR', 'TR', '792', 'Turkey', 'Middle East', 'Ankara', 85.5, 1344, 3.2, 15720, 77.6, 25.0, 355, false, 68.4, 69, 77, 58, 68, 'Regional Power'],
  ['SAU', 'SA', '682', 'Saudi Arabia', 'Middle East', 'Riyadh', 34.0, 1100, 1.5, 32350, 67.4, 75.8, 257, false, 68.9, 71, 63, 60, 79, 'Regional Power'],
  ['ISR', 'IL', '376', 'Israel', 'Middle East', 'Jerusalem', 9.9, 540, 1.0, 54550, 74.2, 30.5, 170, true, 63.4, 56, 61, 79, 72, 'Hard Power Specialist'],
  ['ARE', 'AE', '784', 'United Arab Emirates', 'Middle East', 'Abu Dhabi', 10.6, 545, 4.0, 51420, 54.8, 23.0, 65, false, 77.4, 78, 72, 71, 88, 'Economic Powerhouse'],
  ['IRN', 'IR', '364', 'Iran', 'Middle East', 'Tehran', 90.6, 434, 3.4, 4790, 71.2, 10.3, 610, false, 41.6, 38, 51, 46, 31, 'Hard Power Specialist'],
  ['EGY', 'EG', '818', 'Egypt', 'Middle East', 'Cairo', 114.5, 380, 2.9, 3320, 69.8, 4.4, 440, false, 56.2, 60, 69, 44, 48, 'Regional Power'],
  ['IRQ', 'IQ', '368', 'Iraq', 'Middle East', 'Baghdad', 46.0, 265, 1.4, 5760, 51.8, 5.8, 193, false, 31.4, 32, 39, 25, 30, 'Developing Economy'],
  ['QAT', 'QA', '634', 'Qatar', 'Middle East', 'Doha', 3.0, 222, 2.0, 74000, 41.6, 15.4, 16, false, 67.8, 73, 64, 62, 74, 'High-Income Niche'],
  ['KWT', 'KW', '414', 'Kuwait', 'Middle East', 'Kuwait City', 4.9, 162, -1.5, 33060, 38.4, 7.8, 17, false, 49.2, 53, 44, 44, 56, 'High-Income Niche'],
  ['OMN', 'OM', '512', 'Oman', 'Middle East', 'Muscat', 5.2, 109, 1.7, 20960, 39.2, 5.9, 42, false, 48.6, 56, 45, 42, 51, 'High-Income Niche'],
  ['JOR', 'JO', '400', 'Jordan', 'Middle East', 'Amman', 11.5, 53, 2.4, 4610, 42.4, 2.5, 100, false, 45.8, 52, 50, 42, 39, 'Cultural & Diplomatic'],
  ['BHR', 'BH', '048', 'Bahrain', 'Middle East', 'Manama', 1.6, 47, 3.0, 29380, 33.8, 1.5, 8.2, false, 46.4, 48, 43, 42, 53, 'High-Income Niche'],
  ['LBN', 'LB', '422', 'Lebanon', 'Middle East', 'Beirut', 5.8, 22, -1.5, 3790, 26.8, 0.35, 60, false, 37.2, 35, 52, 41, 24, 'Developing Economy'],
  ['SYR', 'SY', '760', 'Syria', 'Middle East', 'Damascus', 24.3, 21, 1.0, 860, 38.6, 1.2, 130, false, 21.4, 19, 32, 19, 14, 'Developing Economy'],
  ['YEM', 'YE', '887', 'Yemen', 'Middle East', "Sana'a", 40.5, 19, -1.0, 470, 32.4, 0.9, 65, false, 16.8, 17, 24, 13, 13, 'Developing Economy'],
  ['PSE', 'PS', '275', 'Palestine', 'Middle East', 'Ramallah', 5.5, 14, -4.0, 2550, 11.4, 0.1, 0, false, 29.4, 34, 38, 27, 17, 'Developing Economy'],

  // AFRICA
  ['ZAF', 'ZA', '710', 'South Africa', 'Africa', 'Pretoria', 63.2, 403, 1.1, 6380, 56.4, 2.8, 70, false, 58.6, 63, 64, 52, 56, 'Regional Power'],
  ['DZA', 'DZ', '012', 'Algeria', 'Africa', 'Algiers', 46.8, 267, 3.8, 5710, 60.2, 18.3, 130, false, 40.2, 44, 41, 36, 40, 'Regional Power'],
  ['NGA', 'NG', '566', 'Nigeria', 'Africa', 'Abuja', 232.7, 252, 3.1, 1080, 54.2, 3.1, 135, false, 48.6, 51, 64, 34, 42, 'Regional Power'],
  ['ETH', 'ET', '231', 'Ethiopia', 'Africa', 'Addis Ababa', 132.1, 159, 6.5, 1200, 48.6, 1.4, 162, false, 39.8, 48, 44, 29, 36, 'Emerging Growth Hub'],
  ['MAR', 'MA', '504', 'Morocco', 'Africa', 'Rabat', 38.0, 157, 3.2, 4130, 51.2, 5.2, 195, false, 52.4, 54, 62, 41, 51, 'Regional Power'],
  ['KEN', 'KE', '404', 'Kenya', 'Africa', 'Nairobi', 56.4, 121, 5.0, 2150, 41.6, 1.1, 24, false, 46.8, 52, 54, 39, 43, 'Emerging Growth Hub'],
  ['AGO', 'AO', '024', 'Angola', 'Africa', 'Luanda', 37.9, 113, 2.8, 2980, 44.2, 1.6, 107, false, 30.8, 34, 32, 22, 35, 'Developing Economy'],
  ['CIV', 'CI', '384', "Côte d'Ivoire", 'Africa', 'Yamoussoukro', 31.9, 87, 6.4, 2730, 29.4, 0.78, 27, false, 37.4, 39, 43, 28, 39, 'Emerging Growth Hub'],
  ['TZA', 'TZ', '834', 'Tanzania', 'Africa', 'Dodoma', 68.6, 80, 5.4, 1170, 32.8, 0.96, 27, false, 36.2, 39, 43, 27, 34, 'Emerging Growth Hub'],
  ['GHA', 'GH', '288', 'Ghana', 'Africa', 'Accra', 34.4, 76, 4.2, 2210, 31.4, 0.34, 16, false, 42.6, 46, 51, 35, 38, 'Emerging Growth Hub'],
  ['COD', 'CD', '180', 'DR Congo', 'Africa', 'Kinshasa', 109.3, 73, 5.4, 670, 39.4, 0.79, 134, false, 27.6, 28, 38, 19, 27, 'Developing Economy'],
  ['UGA', 'UG', '800', 'Uganda', 'Africa', 'Kampala', 50.0, 56, 6.0, 1120, 34.2, 0.94, 45, false, 32.4, 35, 37, 26, 31, 'Emerging Growth Hub'],
  ['TUN', 'TN', '788', 'Tunisia', 'Africa', 'Tunis', 12.3, 53, 1.6, 4310, 38.6, 1.2, 36, false, 43.2, 45, 51, 39, 38, 'Developing Economy'],
  ['CMR', 'CM', '120', 'Cameroon', 'Africa', 'Yaoundé', 29.1, 53, 3.9, 1820, 32.6, 0.48, 40, false, 33.8, 35, 43, 26, 30, 'Developing Economy'],
  ['LBY', 'LY', '434', 'Libya', 'Africa', 'Tripoli', 7.4, 45, 2.4, 6080, 36.8, 2.4, 32, false, 23.4, 24, 25, 20, 25, 'Developing Economy'],
  ['ZWE', 'ZW', '716', 'Zimbabwe', 'Africa', 'Harare', 16.6, 35, 2.0, 2110, 28.4, 0.36, 29, false, 28.2, 28, 34, 27, 24, 'Developing Economy'],
  ['SEN', 'SN', '686', 'Senegal', 'Africa', 'Dakar', 18.5, 34, 6.2, 1840, 29.8, 0.49, 14, false, 40.4, 44, 48, 31, 37, 'Emerging Growth Hub'],
  ['SDN', 'SD', '729', 'Sudan', 'Africa', 'Khartoum', 50.4, 29, -8.0, 580, 41.2, 1.1, 105, false, 19.6, 20, 26, 16, 16, 'Developing Economy'],
  ['ZMB', 'ZM', '894', 'Zambia', 'Africa', 'Lusaka', 21.3, 29, 2.6, 1360, 26.8, 0.38, 15, false, 31.2, 35, 33, 25, 31, 'Developing Economy'],
  ['GIN', 'GN', '324', 'Guinea', 'Africa', 'Conakry', 14.8, 25, 5.2, 1690, 21.6, 0.25, 10, false, 24.4, 26, 28, 18, 25, 'Developing Economy'],
  ['MOZ', 'MZ', '508', 'Mozambique', 'Africa', 'Maputo', 34.6, 23, 4.3, 660, 24.8, 0.28, 11, false, 26.8, 29, 30, 20, 27, 'Developing Economy'],
  ['MLI', 'ML', '466', 'Mali', 'Africa', 'Bamako', 24.5, 22, 4.0, 900, 26.4, 0.72, 18, false, 24.8, 25, 33, 18, 22, 'Developing Economy'],
  ['BFA', 'BF', '854', 'Burkina Faso', 'Africa', 'Ouagadougou', 23.5, 22, 5.1, 940, 24.2, 0.68, 12, false, 23.2, 24, 29, 18, 21, 'Developing Economy'],
  ['BEN', 'BJ', '204', 'Benin', 'Africa', 'Porto-Novo', 14.5, 21, 6.5, 1450, 19.6, 0.14, 7.5, false, 28.4, 30, 33, 22, 28, 'Emerging Growth Hub'],
  ['GAB', 'GA', '266', 'Gabon', 'Africa', 'Libreville', 2.5, 21, 3.1, 8400, 21.8, 0.28, 4.8, false, 31.6, 34, 31, 25, 35, 'Developing Economy'],
  ['BWA', 'BW', '072', 'Botswana', 'Africa', 'Gaborone', 2.5, 20, 1.5, 8000, 27.4, 0.56, 9, false, 41.2, 46, 38, 36, 44, 'Developing Economy'],
  ['NER', 'NE', '562', 'Niger', 'Africa', 'Niamey', 27.0, 19, 8.8, 700, 24.6, 0.34, 10, false, 21.4, 23, 24, 16, 22, 'Developing Economy'],
  ['TCD', 'TD', '148', 'Chad', 'Africa', "N'Djamena", 20.3, 19, 3.2, 940, 31.8, 0.36, 33, false, 20.8, 23, 23, 15, 21, 'Developing Economy'],
  ['MDG', 'MG', '450', 'Madagascar', 'Africa', 'Antananarivo', 32.0, 17, 4.4, 530, 21.2, 0.11, 13.5, false, 26.4, 27, 34, 20, 24, 'Developing Economy'],
  ['MUS', 'MU', '480', 'Mauritius', 'Africa', 'Port Louis', 1.26, 16, 5.1, 12700, 12.4, 0.03, 2.5, false, 46.2, 48, 47, 41, 50, 'High-Income Niche'],
  ['COG', 'CG', '178', 'Republic of the Congo', 'Africa', 'Brazzaville', 6.3, 15, 2.8, 2380, 22.6, 0.31, 10, false, 24.8, 27, 27, 20, 25, 'Developing Economy'],
  ['RWA', 'RW', '646', 'Rwanda', 'Africa', 'Kigali', 14.3, 14, 7.6, 980, 30.4, 0.19, 33, false, 42.4, 48, 41, 36, 44, 'Emerging Growth Hub'],
  ['NAM', 'NA', '516', 'Namibia', 'Africa', 'Windhoek', 3.0, 13, 3.5, 4330, 23.8, 0.39, 10, false, 36.8, 40, 39, 31, 36, 'Developing Economy'],
  ['SOM', 'SO', '706', 'Somalia', 'Africa', 'Mogadishu', 19.0, 13, 3.7, 680, 18.4, 0.16, 20, false, 16.4, 18, 21, 12, 15, 'Developing Economy'],
  ['MWI', 'MW', '454', 'Malawi', 'Africa', 'Lilongwe', 21.7, 11, 1.8, 510, 18.6, 0.11, 10.7, false, 23.4, 26, 26, 19, 21, 'Developing Economy'],
  ['GNQ', 'GQ', '226', 'Equatorial Guinea', 'Africa', 'Malabo', 1.9, 13, 1.8, 6840, 16.8, 0.16, 1.5, false, 22.8, 24, 21, 18, 28, 'Developing Economy'],
  ['MRT', 'MR', '478', 'Mauritania', 'Africa', 'Nouakchott', 5.2, 11, 4.5, 2120, 22.4, 0.24, 15.8, false, 24.2, 26, 25, 19, 26, 'Developing Economy'],
  ['TGO', 'TG', '768', 'Togo', 'Africa', 'Lomé', 9.5, 10, 5.3, 1050, 19.2, 0.22, 10, false, 25.4, 28, 26, 20, 27, 'Developing Economy'],
  ['SSD', 'SS', '728', 'South Sudan', 'Africa', 'Juba', 11.9, 5.4, -2.0, 450, 24.4, 0.32, 185, false, 14.8, 17, 17, 11, 14, 'Developing Economy'],
  ['SLE', 'SL', '694', 'Sierra Leone', 'Africa', 'Freetown', 8.6, 7.5, 4.0, 870, 15.8, 0.04, 8.5, false, 22.2, 25, 25, 17, 21, 'Developing Economy'],
  ['SWZ', 'SZ', '748', 'Eswatini', 'Africa', 'Mbabane', 1.24, 5.1, 4.6, 4110, 14.2, 0.08, 3, false, 24.8, 27, 27, 21, 24, 'Developing Economy'],
  ['LBR', 'LR', '430', 'Liberia', 'Africa', 'Monrovia', 5.6, 4.7, 5.1, 840, 13.4, 0.02, 2.1, false, 22.6, 25, 24, 18, 23, 'Developing Economy'],
  ['DJI', 'DJ', '262', 'Djibouti', 'Africa', 'Djibouti', 1.17, 4.3, 6.5, 3680, 18.6, 0.04, 10.5, false, 29.4, 34, 23, 21, 38, 'Emerging Growth Hub'],
  ['BDI', 'BI', '108', 'Burundi', 'Africa', 'Gitega', 14.0, 4.1, 3.2, 290, 19.4, 0.11, 30, false, 18.4, 21, 21, 15, 16, 'Developing Economy'],
  ['CAF', 'CF', '140', 'Central African Republic', 'Africa', 'Bangui', 5.3, 2.8, 1.4, 530, 14.6, 0.06, 9, false, 16.2, 18, 19, 12, 15, 'Developing Economy'],
  ['CPV', 'CV', '132', 'Cabo Verde', 'Africa', 'Praia', 0.52, 2.7, 4.7, 5190, 11.4, 0.01, 1.2, false, 33.4, 36, 40, 26, 31, 'Developing Economy'],
  ['GMB', 'GM', '270', 'Gambia', 'Africa', 'Banjul', 2.8, 2.5, 5.8, 890, 12.6, 0.02, 4, false, 24.8, 27, 29, 19, 23, 'Developing Economy'],
  ['ERI', 'ER', '232', 'Eritrea', 'Africa', 'Asmara', 3.5, 2.6, 2.8, 740, 28.6, 0.24, 175, false, 14.4, 15, 18, 13, 12, 'Hard Power Specialist'],
  ['LSO', 'LS', '426', 'Lesotho', 'Africa', 'Maseru', 2.3, 2.4, 2.3, 1040, 12.8, 0.04, 2, false, 22.8, 25, 25, 20, 21, 'Developing Economy'],
  ['SYC', 'SC', '690', 'Seychelles', 'Africa', 'Victoria', 0.13, 2.2, 3.2, 16920, 8.6, 0.02, 0.5, false, 39.4, 41, 46, 31, 40, 'High-Income Niche'],
  ['GNB', 'GW', '624', 'Guinea-Bissau', 'Africa', 'Bissau', 2.2, 2.1, 5.0, 950, 13.8, 0.03, 4.5, false, 19.6, 22, 22, 15, 19, 'Developing Economy'],
  ['COM', 'KM', '174', 'Comoros', 'Africa', 'Moroni', 0.87, 1.4, 3.5, 1610, 7.6, 0.01, 0.6, false, 21.4, 24, 24, 17, 20, 'Developing Economy'],
  ['STP', 'ST', '678', 'São Tomé and Príncipe', 'Africa', 'São Tomé', 0.24, 0.78, 1.2, 3250, 6.8, 0.01, 0.4, false, 23.2, 26, 26, 19, 21, 'Developing Economy'],

  // OCEANIA
  ['AUS', 'AU', '036', 'Australia', 'Oceania', 'Canberra', 27.2, 1790, 1.5, 65810, 68.2, 34.4, 59, false, 81.8, 81, 80, 86, 81, 'Cultural & Diplomatic'],
  ['NZL', 'NZ', '554', 'New Zealand', 'Oceania', 'Wellington', 5.3, 258, 0.5, 48680, 38.4, 3.3, 9, false, 73.6, 75, 76, 74, 70, 'Cultural & Diplomatic'],
  ['PNG', 'PG', '598', 'Papua New Guinea', 'Oceania', 'Port Moresby', 10.6, 32, 4.5, 3020, 15.8, 0.12, 3.6, false, 24.6, 27, 28, 19, 25, 'Developing Economy'],
  ['FJI', 'FJ', '242', 'Fiji', 'Oceania', 'Suva', 0.93, 5.8, 3.1, 6240, 14.6, 0.09, 3.5, false, 35.8, 39, 43, 28, 33, 'Developing Economy'],
  ['SLB', 'SB', '090', 'Solomon Islands', 'Oceania', 'Honiara', 0.82, 1.8, 2.5, 2200, 5.8, 0.01, 0.2, false, 21.4, 24, 24, 17, 20, 'Developing Economy'],
  ['VUT', 'VU', '548', 'Vanuatu', 'Oceania', 'Port Vila', 0.33, 1.2, 1.0, 3640, 5.4, 0.01, 0.3, false, 24.2, 27, 27, 19, 23, 'Developing Economy'],
  ['WSM', 'WS', '882', 'Samoa', 'Oceania', 'Apia', 0.22, 1.1, 7.1, 5000, 4.8, 0.0, 0, false, 27.4, 29, 34, 22, 24, 'Developing Economy'],
  ['TON', 'TO', '776', 'Tonga', 'Oceania', "Nuku'alofa", 0.11, 0.58, 1.8, 5270, 6.2, 0.01, 0.5, false, 25.8, 28, 31, 21, 22, 'Developing Economy'],
  ['FSM', 'FM', '583', 'Micronesia', 'Oceania', 'Palikir', 0.11, 0.48, 1.1, 4360, 4.5, 0.0, 0, false, 22.4, 26, 24, 19, 20, 'Developing Economy'],
  ['KIR', 'KI', '296', 'Kiribati', 'Oceania', 'Tarawa', 0.13, 0.31, 4.2, 2380, 4.0, 0.0, 0, false, 20.8, 24, 22, 17, 19, 'Developing Economy'],
  ['PLW', 'PW', '585', 'Palau', 'Oceania', 'Ngerulmud', 0.02, 0.31, 8.1, 15500, 4.2, 0.0, 0, false, 27.6, 30, 30, 23, 27, 'Developing Economy'],
  ['MHL', 'MH', '584', 'Marshall Islands', 'Oceania', 'Majuro', 0.04, 0.28, 3.0, 7000, 4.2, 0.0, 0, false, 23.6, 27, 24, 19, 24, 'Developing Economy'],
  ['NRU', 'NR', '520', 'Nauru', 'Oceania', 'Yaren', 0.01, 0.16, 1.8, 16000, 3.8, 0.0, 0, false, 20.4, 23, 20, 17, 21, 'Developing Economy'],
  ['TUV', 'TV', '798', 'Tuvalu', 'Oceania', 'Funafuti', 0.01, 0.07, 3.5, 7000, 3.6, 0.0, 0, false, 22.8, 28, 24, 18, 20, 'Developing Economy'],
];

function buildDefaultDrivers(row: RawCountryTuple): string[] {
  const [, , , , region, , , , , perCapita, mil, , , , soft, dip, cult, edu, trade, type] = row;
  const drivers: string[] = [];

  if (type === 'High-Income Niche') {
    drivers.push(`High per-capita prosperity ($${perCapita.toLocaleString()}) & specialized services`);
  } else if (type === 'Emerging Growth Hub') {
    drivers.push(`Dynamic ${region} growth corridor & expanding trade links`);
  } else if (type === 'Hard Power Specialist') {
    drivers.push(`Elevated defense posture (${mil.toFixed(1)} index) & strategic deterrence`);
  } else if (type === 'Cultural & Diplomatic') {
    drivers.push(`Strong cultural resonance & active multilateral diplomacy`);
  } else {
    drivers.push(`${region} regional trade & developing market potential`);
  }

  const maxPillar = Math.max(dip, cult, edu, trade);
  if (maxPillar === cult) {
    drivers.push('Distinctive cultural heritage, tourism & international identity');
  } else if (maxPillar === trade) {
    drivers.push('Commercial openness, strategic transit & export competitiveness');
  } else if (maxPillar === dip) {
    drivers.push('Active participation in regional & United Nations diplomacy');
  } else {
    drivers.push('Human capital investment & technical education base');
  }

  if (soft >= 45) {
    drivers.push('Recognized international brand & global partnership network');
  } else {
    drivers.push('Growing diaspora links & regional cooperation initiatives');
  }

  return drivers;
}

const BASE_COUNTRIES: CountryRecord[] = RAW_COUNTRIES.map((row) => {
  const leadership = buildLeadershipProfile(row[0], row[3], row[4], row[9], row[10]);
  const livingRaw = buildLivingStandardsRaw(row[0], row[9], row[17], leadership.conflictStatus);
  const softPowerBreakdown = buildSoftPowerBreakdown(
    row[0],
    row[3],
    row[4],
    row[14],
    {
      diplomacy: row[15],
      culture: row[16],
      education: row[17],
      trade: row[18],
    },
    row[9]
  );

  const demographics = buildDemographicsProfileRaw(
    row[0],
    row[4],
    row[9],
    livingRaw.lifeExpectancy
  );

  const aviation = buildAviationProfileRaw(
    row[0],
    row[3],
    row[5],
    row[4],
    row[7],
    row[6],
    row[9],
    row[14],
    softPowerBreakdown.tourismAppeal.annualVisitorsM
  );
  const resources = buildResourceProfile(row[0], row[4], row[7], row[9]);
  const spaceTech = buildSpaceTechProfileRaw(
    row[0],
    row[3],
    row[4],
    row[7],
    row[9],
    row[10],
    row[17]
  );
  const securityRisk = buildSecurityRiskProfile({
    iso3: row[0],
    region: row[4],
    perCapitaUsd: row[9],
    leadership,
    living: livingRaw,
  });
  const globalIndices = buildGlobalIndicesProfile({
    iso3: row[0],
    region: row[4],
    perCapitaUsd: row[9],
    gdpBillions: row[7],
    softPowerScore: row[14],
    educationPillar: row[17],
    living: livingRaw,
    leadership,
    aviation,
    spaceTech,
    resources,
    securityRisk,
  });

  return {
    iso3: row[0],
    iso2: row[1],
    numericId: row[2],
    name: row[3],
    region: row[4],
    capital: row[5],
    populationM: row[6],
    gdpBillions: row[7],
    gdpGrowth: row[8],
    perCapitaUsd: row[9],
    militaryScore: row[10],
    defenseBudgetB: row[11],
    activePersonnelK: row[12],
    nuclearCapable: row[13],
    militaryBreakdown: getMilitaryBreakdown(row[0], row[10], row[11], row[12], row[13]),
    leadership,
    livingStandards: {
      ...livingRaw,
      peaceSafetyRank: 0,
    },
    demographics,
    trade: buildTradeProfile(row[0], row[4], row[7], row[9]),
    aviation,
    landTransport: buildLandTransportProfileRaw(
      row[0],
      row[4],
      row[7],
      row[6],
      row[9],
      demographics.urbanPct
    ),
    resources,
    spaceTech,
    projections: buildProjectionsRaw(row[0], row[4], row[7], row[8], row[6]),
    globalIndices,
    securityRisk,
    softPowerScore: row[14],
    softPowerPillars: {
      diplomacy: row[15],
      culture: row[16],
      education: row[17],
      trade: row[18],
    },
    softPowerBreakdown,
    influenceType: row[19],
    influenceDrivers: COUNTRY_DRIVERS[row[0]] ?? buildDefaultDrivers(row),
  };
});

// Assign global Infrastructure Quality rank (1 = highest quality rail, road & transit infrastructure)
[...BASE_COUNTRIES]
  .sort(
    (a, b) =>
      b.landTransport.infrastructureQualityScore - a.landTransport.infrastructureQualityScore ||
      b.landTransport.evMetroTransitScore - a.landTransport.evMetroTransitScore ||
      b.gdpBillions - a.gdpBillions
  )
  .forEach((country, idx) => {
    country.landTransport.infrastructureQualityRank = idx + 1;
  });

// Assign global AI & Tech Innovation rank (1 = highest AI & Tech innovation score)
[...BASE_COUNTRIES]
  .sort(
    (a, b) =>
      b.spaceTech.aiTechScore - a.spaceTech.aiTechScore ||
      b.gdpBillions - a.gdpBillions
  )
  .forEach((country, idx) => {
    country.spaceTech.aiTechRank = idx + 1;
  });

// Assign global LGBTQ+ Legal & Social Equality rank (1 = highest legal & social equality)
[...BASE_COUNTRIES]
  .sort(
    (a, b) =>
      b.demographics.lgbtqEqualityScore - a.demographics.lgbtqEqualityScore ||
      b.livingStandards.peaceSafetyScore - a.livingStandards.peaceSafetyScore
  )
  .forEach((country, idx) => {
    country.demographics.lgbtqEqualityRank = idx + 1;
  });

// Assign global Direct Aviation Connectivity rank (1 = most connected)
[...BASE_COUNTRIES]
  .sort(
    (a, b) =>
      b.aviation.connectivityScore - a.aviation.connectivityScore ||
      b.aviation.annualPassengersM - a.aviation.annualPassengersM
  )
  .forEach((country, idx) => {
    country.aviation.connectivityRank = idx + 1;
  });

// Assign global Peace & Safety rank (1 = safest / most peaceful)
const peaceSorted = [...BASE_COUNTRIES].sort(
  (a, b) =>
    b.livingStandards.peaceSafetyScore - a.livingStandards.peaceSafetyScore ||
    b.livingStandards.lifeExpectancy - a.livingStandards.lifeExpectancy
);
peaceSorted.forEach((country, idx) => {
  country.livingStandards.peaceSafetyRank = idx + 1;
});

// Assign global 2026, 2030, and 2050 projected GDP rankings
[...BASE_COUNTRIES]
  .sort((a, b) => b.gdpBillions - a.gdpBillions)
  .forEach((country, idx) => {
    country.projections.rank2026 = idx + 1;
  });

[...BASE_COUNTRIES]
  .sort((a, b) => b.projections.gdp2030Billions - a.projections.gdp2030Billions)
  .forEach((country, idx) => {
    country.projections.rank2030 = idx + 1;
  });

[...BASE_COUNTRIES]
  .sort((a, b) => b.projections.gdp2050Billions - a.projections.gdp2050Billions)
  .forEach((country, idx) => {
    country.projections.rank2050 = idx + 1;
  });

export const COUNTRIES: CountryRecord[] = BASE_COUNTRIES;

export const REGIONS: Region[] = [
  'Asia',
  'Europe',
  'North America',
  'South America',
  'Middle East',
  'Africa',
  'Oceania',
];

export const INFLUENCE_TYPES: InfluenceType[] = [
  'Global Superpower',
  'Economic Powerhouse',
  'Cultural & Diplomatic',
  'Regional Power',
  'Hard Power Specialist',
  'High-Income Niche',
  'Emerging Growth Hub',
  'Developing Economy',
];
