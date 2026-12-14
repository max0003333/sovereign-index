import { ComputedCountry, Region } from '../types';
import { getCountryAlliances } from './alliances';

export type ImpactPillar = 'economic' | 'security' | 'techResource' | 'cultural';

export type PrimarySphere =
  | 'Global Superpower'
  | 'Regional Hegemon'
  | 'Tech & Trade Hub'
  | 'Resource Anchor'
  | 'Cultural & Diplomatic Hub'
  | 'Strategic Regional Anchor'
  | 'Emerging Connectivity Partner';

export interface ImpactPillarMeta {
  id: ImpactPillar;
  label: string;
  shortLabel: string;
  description: string;
  strokeLight: string;
  strokeDark: string;
  glowLight: string;
  glowDark: string;
  badgeClasses: string;
  barClasses: string;
  activeChipClasses: string;
}

export const IMPACT_PILLARS: ImpactPillarMeta[] = [
  {
    id: 'economic',
    label: 'Economic & Trade Impact',
    shortLabel: 'Economic & Trade',
    description: 'Top export/import partners, capital flows, and supply-chain dependencies',
    strokeLight: '#0F766E',
    strokeDark: '#2DD4BF',
    glowLight: '#14B8A6',
    glowDark: '#5EEAD4',
    badgeClasses:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
    barClasses: 'bg-teal-600 dark:bg-teal-400',
    activeChipClasses:
      'bg-teal-700 dark:bg-teal-600 text-white border-teal-700 dark:border-teal-600',
  },
  {
    id: 'security',
    label: 'Security & Defense Reach',
    shortLabel: 'Security & Defense',
    description: 'Military alliances, defense pacts, arms partnerships, and strategic bases',
    strokeLight: '#BE123C',
    strokeDark: '#FB7185',
    glowLight: '#F43F5E',
    glowDark: '#FDA4AF',
    badgeClasses:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    barClasses: 'bg-rose-600 dark:bg-rose-400',
    activeChipClasses:
      'bg-rose-700 dark:bg-rose-600 text-white border-rose-700 dark:border-rose-600',
  },
  {
    id: 'techResource',
    label: 'Tech, Energy & Resource Leverage',
    shortLabel: 'Tech & Resources',
    description: 'Semiconductors, oil & LNG, rare earths, and digital/AI infrastructure',
    strokeLight: '#B45309',
    strokeDark: '#FBBF24',
    glowLight: '#F59E0B',
    glowDark: '#FDE68A',
    badgeClasses:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    barClasses: 'bg-amber-600 dark:bg-amber-400',
    activeChipClasses:
      'bg-amber-700 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-600',
  },
  {
    id: 'cultural',
    label: 'Cultural & Soft Power Reach',
    shortLabel: 'Cultural & Soft Power',
    description: 'Global diaspora, cinema & media, tourism corridors, and diplomatic leadership',
    strokeLight: '#6D28D9',
    strokeDark: '#A78BFA',
    glowLight: '#8B5CF6',
    glowDark: '#C4B5FD',
    badgeClasses:
      'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
    barClasses: 'bg-violet-600 dark:bg-violet-400',
    activeChipClasses:
      'bg-violet-700 dark:bg-violet-600 text-white border-violet-700 dark:border-violet-600',
  },
];

export const IMPACT_PILLAR_MAP: Record<ImpactPillar, ImpactPillarMeta> = IMPACT_PILLARS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ImpactPillar, ImpactPillarMeta>
);

export interface ImpactPartnerLink {
  partnerIso3: string;
  pillar: ImpactPillar;
  intensity: number; // 1..100
  relationshipLabel: string;
  channelSummary: string;
}

export interface TopImpactedNation {
  partnerIso3: string;
  combinedIntensity: number; // 1..100
  primaryPillar: ImpactPillar;
  pillars: ImpactPillar[];
  reason: string;
}

export interface GlobalImpactFootprint {
  originIso3: string;
  globalImpactScore: number; // 0..100
  primarySphere: PrimarySphere;
  sphereSummary: string;
  pillarScores: Record<ImpactPillar, number>; // 0..100
  linksByPillar: Record<ImpactPillar, ImpactPartnerLink[]>;
  allLinks: ImpactPartnerLink[];
  topImpactedNations: TopImpactedNation[]; // Always up to 5 unique nations
}

interface CuratedLinkSeed {
  iso: string;
  intensity: number;
  label: string;
  summary: string;
}

interface CuratedFootprintSeed {
  sphere?: PrimarySphere;
  sphereSummary: string;
  economic: CuratedLinkSeed[];
  security: CuratedLinkSeed[];
  techResource: CuratedLinkSeed[];
  cultural: CuratedLinkSeed[];
}

const CURATED_FOOTPRINTS: Record<string, CuratedFootprintSeed> = {
  USA: {
    sphere: 'Global Superpower',
    sphereSummary:
      'Projects unmatched reserve-currency liquidity, treaty defense umbrellas, frontier AI/cloud stacks, and global entertainment across every continent.',
    economic: [
      { iso: 'MEX', intensity: 98, label: 'USMCA Supply Chain Anchor', summary: 'Largest bilateral goods corridor integrating North American autos, electronics, and nearshoring.' },
      { iso: 'CAN', intensity: 96, label: 'Integrated Continental Market', summary: 'Deep cross-border energy grids, manufacturing supply chains, and capital flows.' },
      { iso: 'CHN', intensity: 94, label: 'Trans-Pacific Trade Pivot', summary: 'Massive bilateral consumer, industrial, and treasury reserve interdependence.' },
      { iso: 'DEU', intensity: 88, label: 'Transatlantic Industrial Axis', summary: 'Leading export market for European precision engineering, pharma, and capital.' },
      { iso: 'GBR', intensity: 87, label: 'NY–London Financial Corridor', summary: 'Deepest bilateral FDI, services, and capital-markets integration worldwide.' },
      { iso: 'JPN', intensity: 85, label: 'Indo-Pacific Capital Partner', summary: 'Major treasury investor and advanced industrial co-production partner.' },
    ],
    security: [
      { iso: 'GBR', intensity: 96, label: 'Five Eyes & AUKUS Core', summary: 'Nuclear submarine co-development, intelligence sharing, and joint expeditionary bases.' },
      { iso: 'JPN', intensity: 95, label: 'Indo-Pacific Treaty Shield', summary: 'Forward-deployed Seventh Fleet, air bases, and integrated missile defense.' },
      { iso: 'DEU', intensity: 92, label: 'NATO European Command Hub', summary: 'Ramstein & EUCOM logistics hubs anchoring transatlantic Article 5 deterrence.' },
      { iso: 'KOR', intensity: 91, label: 'Combined Forces Defense Pact', summary: 'Extended deterrence, Camp Humphreys presence, and joint semiconductor-defense security.' },
      { iso: 'AUS', intensity: 89, label: 'AUKUS & QUAD Security Pillar', summary: 'Indo-Pacific submarine pact, joint space surveillance, and maritime deterrence.' },
      { iso: 'POL', intensity: 86, label: 'NATO Eastern Flank Deterrence', summary: 'Forward armored rotational brigades, Aegis Ashore, and major defense modernization.' },
    ],
    techResource: [
      { iso: 'TWN', intensity: 97, label: 'AI Chip Design–Foundry Nexus', summary: 'US EDA, GPU, and hyperscaler silicon designs fabricated on leading-edge nodes.' },
      { iso: 'NLD', intensity: 91, label: 'EUV Lithography & Cloud Stack', summary: 'Export-control coordination and deep semiconductor equipment interdependence.' },
      { iso: 'IND', intensity: 90, label: 'Cloud, AI & Digital Services', summary: 'Global capability centers, iCET defense-tech initiative, and hyperscale software engineering.' },
      { iso: 'GBR', intensity: 88, label: 'LNG & Frontier AI Ecosystem', summary: 'Transatlantic LNG supply bridge and shared frontier AI research laboratories.' },
      { iso: 'DEU', intensity: 86, label: 'LNG & Enterprise Cloud Backbone', summary: 'Critical post-2022 LNG energy bridge and enterprise cloud/software infrastructure.' },
    ],
    cultural: [
      { iso: 'GBR', intensity: 95, label: 'Anglosphere Media & Universities', summary: 'Shared film production, streaming platforms, literature, and elite research networks.' },
      { iso: 'CAN', intensity: 94, label: 'Cross-Border Media & Sports', summary: 'Shared pro leagues, cinema, music charts, and seamless educational exchange.' },
      { iso: 'JPN', intensity: 88, label: 'Pop Culture & Tourism Exchange', summary: 'High-volume bilateral tourism, gaming ecosystems, and culinary/entertainment crossover.' },
      { iso: 'IND', intensity: 87, label: 'Diaspora & Higher-Ed Bridge', summary: 'Over 5M Indian-American diaspora, top STEM student flows, and streaming media reach.' },
      { iso: 'BRA', intensity: 84, label: 'Americas Cinema & Digital Reach', summary: 'Dominant box-office, streaming, music, and social-platform cultural footprint.' },
    ],
  },
  CHN: {
    sphere: 'Global Superpower',
    sphereSummary:
      'Anchors global manufacturing supply chains, clean-tech and rare-earth processing, Belt & Road infrastructure, and Indo-Pacific strategic reach.',
    economic: [
      { iso: 'USA', intensity: 95, label: 'Global Manufacturing Export Axis', summary: 'Primary supplier of consumer electronics, machinery, and intermediate industrial goods.' },
      { iso: 'VNM', intensity: 93, label: 'ASEAN Assembly Supply Chain', summary: 'Critical upstream supplier of industrial components, textiles, and electronics inputs.' },
      { iso: 'DEU', intensity: 91, label: 'Eurasian Auto & Industrial Market', summary: 'Top export and manufacturing market for German machinery, EVs, and chemicals.' },
      { iso: 'AUS', intensity: 90, label: 'Bulk Commodity Demand Engine', summary: 'Primary buyer of Australian iron ore, coal, LNG, and agricultural exports.' },
      { iso: 'BRA', intensity: 89, label: 'Agri-Commodity & Belt Trade', summary: 'Largest destination for Brazilian soybeans, iron ore, and crude oil.' },
      { iso: 'IDN', intensity: 87, label: 'Nickel & Industrial Corridors', summary: 'Major industrial park investor, EV battery supply chain, and high-speed rail partner.' },
    ],
    security: [
      { iso: 'RUS', intensity: 92, label: 'Strategic Partnership & Drills', summary: 'Joint naval/air patrols, Arctic coordination, and dual-use industrial resilience.' },
      { iso: 'PAK', intensity: 91, label: 'All-Weather Defense & CPEC', summary: 'Co-produced fighter jets, naval frigates, and Gwadar maritime access.' },
      { iso: 'KHM', intensity: 84, label: 'Southeast Asian Naval Access', summary: 'Ream Naval Base upgrades and bilateral defense modernization support.' },
      { iso: 'DJI', intensity: 83, label: 'Horn of Africa Logistics Base', summary: 'First overseas PLA logistics support base overlooking Bab el-Mandeb.' },
      { iso: 'IRN', intensity: 80, label: 'Gulf Diplomatic & Strategic Tie', summary: '25-year strategic cooperation agreement and Gulf maritime engagement.' },
    ],
    techResource: [
      { iso: 'IDN', intensity: 93, label: 'EV Battery & Nickel Refining', summary: 'Dominant smelting, cathode refining, and EV battery ecosystem investment.' },
      { iso: 'DEU', intensity: 91, label: 'Solar, EV & Rare-Earth Supply', summary: 'Primary supplier of solar wafers, battery cells, and processed critical minerals.' },
      { iso: 'COD', intensity: 90, label: 'Cobalt & Copper Extraction', summary: 'Controls majority of refining pipeline for Congolese cobalt powering global EVs.' },
      { iso: 'CHL', intensity: 86, label: 'Lithium Processing Chain', summary: 'Major buyer and refining partner for Chilean lithium carbonate and copper.' },
      { iso: 'SAU', intensity: 85, label: 'Crude Energy & Telecom Infra', summary: 'Largest crude oil customer plus 5G, solar, and cloud infrastructure partnerships.' },
    ],
    cultural: [
      { iso: 'SGP', intensity: 92, label: 'Diaspora, Cuisine & Business Hub', summary: 'Deep linguistic, culinary, tourism, and cross-border corporate ties.' },
      { iso: 'MYS', intensity: 89, label: 'Heritage & Tourism Corridor', summary: 'Large Chinese-Malaysian community, visa-free travel, and cultural media exchange.' },
      { iso: 'THA', intensity: 88, label: 'Premier Outbound Tourism Market', summary: 'Top source of international tourism, cuisine exchange, and e-commerce platforms.' },
      { iso: 'JPN', intensity: 84, label: 'East Asian Cultural & Gaming Tie', summary: 'Deep historical cultural roots, tourism flows, and mobile gaming crossover.' },
      { iso: 'USA', intensity: 82, label: 'Global Platform & Student Flows', summary: 'Large overseas student body, diaspora communities, and short-form video reach.' },
    ],
  },
  IND: {
    sphere: 'Regional Hegemon',
    sphereSummary:
      'Combines rapid economic scale, global IT & pharmaceutical leadership, Indian Ocean security reach, and one of the world’s most influential cultural & diaspora footprints.',
    economic: [
      { iso: 'USA', intensity: 94, label: 'Top Export & Services Partner', summary: 'Largest destination for Indian software, pharmaceuticals, gems, and electronics exports.' },
      { iso: 'ARE', intensity: 92, label: 'CEPA Trade & Remittance Axis', summary: 'Premier Gulf trade gateway, energy supplier, and financial/remittance corridor.' },
      { iso: 'SGP', intensity: 88, label: 'ASEAN Capital & UPI Gateway', summary: 'Top source of FDI inflows and real-time UPI–PayNow fintech linkage.' },
      { iso: 'SAU', intensity: 86, label: 'Energy & IMEC Trade Corridor', summary: 'Major energy, food security, and India–Middle East–Europe Corridor partner.' },
      { iso: 'DEU', intensity: 83, label: 'EU Engineering & Trade Anchor', summary: 'Leading European partner for machinery, chemicals, and skilled tech mobility.' },
      { iso: 'BGD', intensity: 82, label: 'South Asian Rail & Power Grid', summary: 'Integrated cross-border textiles, rail transit, and electricity trade.' },
    ],
    security: [
      { iso: 'USA', intensity: 91, label: 'QUAD & Defense-Tech Co-Production', summary: 'Jet-engine tech transfer, maritime domain awareness, and Malabar naval drills.' },
      { iso: 'FRA', intensity: 89, label: 'Strategic Fighter & Naval Partner', summary: 'Rafale & Scorpène defense ecosystem plus western Indian Ocean patrols.' },
      { iso: 'RUS', intensity: 87, label: 'Legacy Defense & Missile Co-Dev', summary: 'BrahMos co-production and long-standing air-defense and naval platforms.' },
      { iso: 'JPN', intensity: 85, label: 'QUAD Indo-Pacific Security', summary: 'Joint maritime exercises, reciprocal logistics pact, and supply-chain security.' },
      { iso: 'AUS', intensity: 83, label: 'Indian Ocean Maritime Axis', summary: 'Bilateral logistics agreement and eastern Indian Ocean surveillance cooperation.' },
      { iso: 'LKA', intensity: 82, label: 'Indian Ocean First Responder', summary: 'Regional maritime security net-provider, hydrography, and crisis stabilization.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 95, label: 'Global IT, AI & Pharma Backbone', summary: 'Powers enterprise software, R&D centers, and ~40% of US generic drug supply.' },
      { iso: 'GBR', intensity: 89, label: 'Enterprise Tech & Bio-Pharma', summary: 'Major provider of IT services, vaccines, and NHS generic pharmaceuticals.' },
      { iso: 'NGA', intensity: 85, label: 'Generic Medicines & Digital DPI', summary: 'Crucial supplier of affordable pharmaceuticals, vaccines, and fintech systems.' },
      { iso: 'ARE', intensity: 84, label: 'Refined Fuels & UPI Fintech', summary: 'Digital public infrastructure export, refined petroleum, and AI data-center ties.' },
      { iso: 'SGP', intensity: 83, label: 'Semiconductor & Fintech Corridor', summary: 'Cross-border payment rails, data centers, and semiconductor ecosystem cooperation.' },
    ],
    cultural: [
      { iso: 'ARE', intensity: 94, label: '3.5M+ Diaspora & Bollywood Hub', summary: 'Largest expatriate community, premier cinema market, and cricket/culinary hub.' },
      { iso: 'USA', intensity: 93, label: 'Tech Diaspora, Yoga & Cinema', summary: 'High-impact diaspora leadership, yoga/wellness culture, and box-office reach.' },
      { iso: 'GBR', intensity: 92, label: 'Historic Diaspora & Cricket Tie', summary: 'Deep culinary, literary, cinematic, cricket, and academic cultural bridge.' },
      { iso: 'CAN', intensity: 89, label: 'Fast-Growing Diaspora & Education', summary: 'Major international student destination, Punjabi music, and cultural festivals.' },
      { iso: 'AUS', intensity: 86, label: 'Cricket, Diaspora & Higher-Ed', summary: 'Vibrant Indian-Australian diaspora, cricket diplomacy, and tourism growth.' },
    ],
  },
  DEU: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Serves as Europe’s industrial and precision-engineering powerhouse, anchoring EU monetary stability, manufacturing supply chains, and NATO logistics.',
    economic: [
      { iso: 'USA', intensity: 93, label: 'Top Export Market', summary: 'Premier destination for German autos, precision machinery, and pharmaceuticals.' },
      { iso: 'FRA', intensity: 92, label: 'Eurozone Industrial Core', summary: 'Twin engine of EU single market, Airbus integration, and cross-border energy.' },
      { iso: 'CHN', intensity: 90, label: 'Auto & Machinery Corridor', summary: 'Critical manufacturing base and export market for industrial robotics and autos.' },
      { iso: 'NLD', intensity: 89, label: 'Rotterdam–Rhine Trade Spine', summary: 'Seamless maritime port, logistics, and chemical pipeline integration.' },
      { iso: 'POL', intensity: 88, label: 'Central European Supply Chain', summary: 'Deeply integrated automotive, electronics, and nearshored manufacturing network.' },
    ],
    security: [
      { iso: 'POL', intensity: 90, label: 'NATO Central & Eastern Defense', summary: 'Joint armored defense, Baltic air policing, and European Sky Shield.' },
      { iso: 'FRA', intensity: 89, label: 'Franco-German Defense Axis', summary: 'Eurocorps, next-gen tank/fighter programs, and EU defense policy coordination.' },
      { iso: 'UKR', intensity: 88, label: 'Major European Defense Supporter', summary: 'Air defense systems, armored vehicles, and long-term security reconstruction.' },
      { iso: 'LTU', intensity: 85, label: 'Permanent NATO Forward Brigade', summary: 'First permanent post-Cold War German armored brigade stationed on eastern flank.' },
      { iso: 'USA', intensity: 84, label: 'Transatlantic Logistics Anchor', summary: 'Hosts major NATO command hubs and joint missile-defense integration.' },
    ],
    techResource: [
      { iso: 'NLD', intensity: 91, label: 'Zeiss Optics for EUV Chips', summary: 'Indispensable precision optics powering global ASML lithography machines.' },
      { iso: 'FRA', intensity: 88, label: 'Cross-Border Power & Aerospace', summary: 'Interconnected European electricity grid, hydrogen corridors, and Airbus tech.' },
      { iso: 'NOR', intensity: 87, label: 'North Sea Gas & Clean Hydrogen', summary: 'Primary pipeline gas supplier and offshore wind/hydrogen corridor partner.' },
      { iso: 'AUT', intensity: 86, label: 'Alpine Industrial Tech Belt', summary: 'Integrated precision engineering, semiconductor fabs, and alpine hydro storage.' },
      { iso: 'USA', intensity: 85, label: 'Industrial Automation & Pharma', summary: 'Leading supplier of factory automation, medical tech, and specialty chemicals.' },
    ],
    cultural: [
      { iso: 'AUT', intensity: 93, label: 'Shared Language & Media Space', summary: 'Seamless German-language literature, broadcasting, classical music, and academia.' },
      { iso: 'CHE', intensity: 91, label: 'DACH Cultural & Research Belt', summary: 'Deep scientific, architectural, design, and cross-border academic mobility.' },
      { iso: 'ESP', intensity: 86, label: 'Premier Tourism & Lifestyle Link', summary: 'Top European tourism corridor, university exchanges, and cultural institutions.' },
      { iso: 'ITA', intensity: 85, label: 'European Design & Heritage Axis', summary: 'High bilateral tourism, automotive heritage, and classical arts exchange.' },
      { iso: 'TUR', intensity: 84, label: '3M+ Cultural & Diaspora Bridge', summary: 'Historic diaspora community shaping cuisine, cinema, football, and civic ties.' },
    ],
  },
  GBR: {
    sphere: 'Cultural & Diplomatic Hub',
    sphereSummary:
      'Projects outsized global reach via London’s financial markets, Five Eyes/AUKUS nuclear-submarine defense, elite universities, and worldwide English-language media.',
    economic: [
      { iso: 'USA', intensity: 94, label: 'Transatlantic Capital & Services', summary: 'Largest single-country partner for financial services, FDI, and pharmaceuticals.' },
      { iso: 'DEU', intensity: 89, label: 'European Industrial & Trade Link', summary: 'Major automotive, machinery, and financial clearing relationship.' },
      { iso: 'IRL', intensity: 88, label: 'Integrated Isles Supply Chain', summary: 'Deep agri-food, energy interconnector, and common travel area trade.' },
      { iso: 'NLD', intensity: 86, label: 'North Sea Maritime & Energy Hub', summary: 'Rotterdam logistics, subsea cables, and North Sea offshore wind integration.' },
      { iso: 'CHE', intensity: 83, label: 'Global Finance & Pharma Axis', summary: 'High-value banking, insurance, gold clearing, and life-sciences trade.' },
    ],
    security: [
      { iso: 'USA', intensity: 95, label: 'Special Relationship & Trident', summary: 'Shared nuclear deterrent maintenance, Five Eyes intelligence, and joint ops.' },
      { iso: 'AUS', intensity: 92, label: 'AUKUS Submarine & Indo-Pacific', summary: 'Joint SSN-AUKUS nuclear-powered submarine design and Pacific defense.' },
      { iso: 'UKR', intensity: 90, label: 'Strategic Security & Training', summary: 'Operation Interflex troop training, Storm Shadow missiles, and maritime defense.' },
      { iso: 'NOR', intensity: 87, label: 'North Atlantic GIUK Gap Guard', summary: 'Joint Expeditionary Force and subsea infrastructure protection in North Sea.' },
      { iso: 'FRA', intensity: 86, label: 'Lancaster House Nuclear Allies', summary: 'Europe’s two nuclear powers cooperating on missiles and expeditionary forces.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 92, label: 'ARM Chip IP & Frontier AI', summary: 'UK-origin ARM architecture and London AI labs underpin global mobile/cloud tech.' },
      { iso: 'NOR', intensity: 88, label: 'North Sea Gas & Power Grid', summary: 'Primary natural gas pipeline and subsea renewable electricity interconnectors.' },
      { iso: 'JPN', intensity: 85, label: 'GCAP Fighter & Quantum Tech', summary: 'Joint sixth-generation combat aircraft avionics and semiconductor R&D.' },
      { iso: 'IND', intensity: 84, label: 'FinTech, Pharma & Clean-Tech', summary: 'Biopharma research, London fintech bridges, and green-finance capital.' },
      { iso: 'SGP', intensity: 82, label: 'Digital Economy & Green Finance', summary: 'UK–Singapore Digital Economy Agreement and Asia-Pacific capital hub.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 95, label: 'Global Music, Film & Broadcasting', summary: 'Premier League, BBC, British cinema/music, and elite university partnerships.' },
      { iso: 'IND', intensity: 91, label: 'Commonwealth, Sports & Higher-Ed', summary: 'Cricket, top university destination, and deep cultural/diaspora links.' },
      { iso: 'AUS', intensity: 90, label: 'Shared Heritage & Sporting Ties', summary: 'Deep migration, broadcasting, Ashes cricket, and cultural exchange.' },
      { iso: 'NGA', intensity: 86, label: 'Afrobeats, Diaspora & Education', summary: 'London as global Afrobeats hub, major diaspora community, and education flows.' },
      { iso: 'CAN', intensity: 85, label: 'Commonwealth & Academic Bridge', summary: 'Shared constitutional heritage, literature, media, and scientific networks.' },
    ],
  },
  FRA: {
    sphere: 'Cultural & Diplomatic Hub',
    sphereSummary:
      'Combines UN Security Council & nuclear strategic autonomy with aerospace/nuclear energy leadership and the world’s #1 tourism, luxury, and Francophone diplomatic network.',
    economic: [
      { iso: 'DEU', intensity: 93, label: 'EU Twin Economic Engine', summary: 'Deeply integrated aerospace, banking, rail, and industrial supply chains.' },
      { iso: 'ITA', intensity: 88, label: 'Mediterranean Industrial & Luxury', summary: 'Major bilateral trade in luxury goods, optics, shipbuilding, and pharma.' },
      { iso: 'ESP', intensity: 87, label: 'Iberian Rail & Auto Corridor', summary: 'Tightly linked automotive assembly, agriculture, and clean-energy grids.' },
      { iso: 'USA', intensity: 86, label: 'Aerospace, Luxury & Wines', summary: 'Top extra-EU destination for French luxury houses, Airbus, and spirits.' },
      { iso: 'BEL', intensity: 85, label: 'Cross-Border Services & Energy', summary: 'Dense commuter, logistics, nuclear power, and financial integration.' },
    ],
    security: [
      { iso: 'DEU', intensity: 90, label: 'European Defense Pillar', summary: 'Joint European defense capability, FCAS combat air, and EU security leadership.' },
      { iso: 'IND', intensity: 89, label: 'Indo-Pacific Rafale & Naval Axis', summary: 'Major arms co-production and joint Indian Ocean naval presence via Réunion.' },
      { iso: 'GBR', intensity: 87, label: 'European Nuclear Deterrence Pair', summary: 'Joint cruise-missile development and combined expeditionary readiness.' },
      { iso: 'ARE', intensity: 85, label: 'Persian Gulf Base & Rafale Deal', summary: 'Permanent naval/air base in Abu Dhabi and landmark defense aircraft ties.' },
      { iso: 'GRC', intensity: 84, label: 'Eastern Med Defense Pact', summary: 'Mutual defense assistance agreement, frigates, and Rafale air deterrence.' },
    ],
    techResource: [
      { iso: 'DEU', intensity: 90, label: 'Nuclear Power & Airbus Aerospace', summary: 'Europe’s largest low-carbon electricity exporter and joint aerospace leader.' },
      { iso: 'ITA', intensity: 87, label: 'Clean Power & Satellite Tech', summary: 'Cross-border nuclear electricity exports and Franco-Italian space systems.' },
      { iso: 'GBR', intensity: 86, label: 'Channel Nuclear Power & Hinkley', summary: 'Major subsea electricity supplier and nuclear reactor engineering partner.' },
      { iso: 'USA', intensity: 85, label: 'Open-Weight AI, Space & Aviation', summary: 'Mistral AI, Ariane space heritage, and Safran/GE jet-engine joint ventures.' },
      { iso: 'KAZ', intensity: 82, label: 'Nuclear Fuel Supply Chain', summary: 'Strategic uranium sourcing supporting France’s civilian nuclear fleet.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 93, label: 'Luxury, Gastronomy & Cinema', summary: 'Premier global market for French couture, Cannes cinema, and Paris tourism.' },
      { iso: 'MAR', intensity: 90, label: 'Francophone & Diaspora Bridge', summary: 'Deep educational, linguistic, artistic, and tourism ties across the Med.' },
      { iso: 'CAN', intensity: 89, label: 'Francophonie & Quebec Cultural Hub', summary: 'Shared French-language literature, cinema, universities, and diplomacy.' },
      { iso: 'JPN', intensity: 87, label: 'High Fashion, Gastronomy & Art', summary: 'Mutual cultural fascination across luxury, patisserie, anime, and museums.' },
      { iso: 'SEN', intensity: 84, label: 'West African Francophone Network', summary: 'Cultural institutes, academic exchange, and diplomatic ties across Francophonie.' },
    ],
  },
  JPN: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Drives global precision manufacturing, robotics, semiconductor materials, Indo-Pacific maritime security, and iconic anime, gaming, and culinary soft power.',
    economic: [
      { iso: 'USA', intensity: 94, label: 'Top FDI & Auto-Tech Partner', summary: 'Largest foreign investor in US manufacturing and core capital-markets anchor.' },
      { iso: 'CHN', intensity: 91, label: 'East Asian Components & Machinery', summary: 'Massive bilateral flow of robotics, precision tools, and electronics parts.' },
      { iso: 'THA', intensity: 88, label: 'ASEAN Automotive Hub', summary: 'Backbone of Southeast Asian auto assembly and industrial supply chains.' },
      { iso: 'KOR', intensity: 86, label: 'Northeast Asian Industrial Link', summary: 'Tightly intertwined semiconductor materials, displays, and electronics trade.' },
      { iso: 'AUS', intensity: 85, label: 'Energy & Resource Security Axis', summary: 'Long-term buyer of Australian LNG, coal, iron ore, and green hydrogen.' },
    ],
    security: [
      { iso: 'USA', intensity: 96, label: 'Cornerstone Indo-Pacific Alliance', summary: 'Integrated command structure, naval interoperability, and missile defense.' },
      { iso: 'AUS', intensity: 90, label: 'Reciprocal Access & QUAD Axis', summary: 'Joint Indo-Pacific exercises, intelligence sharing, and maritime patrol.' },
      { iso: 'PHL', intensity: 87, label: 'South China Sea Maritime Partner', summary: 'Coast guard vessels, coastal radar systems, and reciprocal defense access.' },
      { iso: 'IND', intensity: 85, label: 'QUAD & Indian Ocean Logistics', summary: 'Joint naval drills and resilient Indo-Pacific infrastructure security.' },
      { iso: 'GBR', intensity: 84, label: 'GCAP Sixth-Gen Fighter Pact', summary: 'Trilateral next-generation fighter jet co-development with UK and Italy.' },
    ],
    techResource: [
      { iso: 'TWN', intensity: 94, label: 'Chip Chemicals & Fab Equipment', summary: 'Supplies critical photoresists, silicon wafers, and TSMC Kumamoto fabs.' },
      { iso: 'KOR', intensity: 91, label: 'Semiconductor Materials & Optics', summary: 'Essential upstream precision equipment and specialty gases for memory fabs.' },
      { iso: 'USA', intensity: 90, label: 'Robotics, Batteries & Chip Tools', summary: 'World-leading industrial robotics, EV battery tech, and Rapidus chip tie-up.' },
      { iso: 'AUS', intensity: 86, label: 'LNG & Clean Hydrogen Corridor', summary: 'Co-developing hydrogen liquefaction and critical mineral supply chains.' },
      { iso: 'IND', intensity: 84, label: 'Shinkansen HSR & Metro Tech', summary: 'High-speed rail technology transfer and clean infrastructure financing.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 95, label: 'Anime, Gaming & Cuisine Boom', summary: 'Nintendo, PlayStation, anime streaming, and Japanese gastronomy mainstream reach.' },
      { iso: 'KOR', intensity: 89, label: 'High-Volume Tourism & Pop Culture', summary: 'Top bilateral tourism flow and shared East Asian youth/gaming culture.' },
      { iso: 'TWN', intensity: 88, label: 'Deep Cultural & Tourism Affinity', summary: 'Premier outbound tourism destination and pervasive culinary/design influence.' },
      { iso: 'FRA', intensity: 86, label: 'Global Manga & Art Center', summary: 'World’s second-largest manga market plus deep art and culinary exchange.' },
      { iso: 'THA', intensity: 85, label: 'ASEAN Pop Culture & Tourism', summary: 'Strong affinity for Japanese anime, fashion, cuisine, and inbound travel.' },
    ],
  },
  KOR: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Commands global DRAM/HBM memory chips, advanced shipbuilding, rapidly rising defense exports, and the worldwide K-pop, K-drama, and beauty cultural wave.',
    economic: [
      { iso: 'CHN', intensity: 92, label: 'Semiconductor & Display Corridor', summary: 'Largest trade volume in memory chips, petrochemicals, and electronics.' },
      { iso: 'USA', intensity: 91, label: 'EV, Battery & Chip Investment', summary: 'Massive Korean EV, battery, and semiconductor fab investments in US states.' },
      { iso: 'VNM', intensity: 89, label: 'Smartphones & Electronics Base', summary: 'Primary global smartphone assembly hub anchored by Samsung & LG.' },
      { iso: 'JPN', intensity: 85, label: 'Precision Materials & Trade', summary: 'High-tech industrial materials, tourism, and supply-chain coordination.' },
      { iso: 'AUS', intensity: 82, label: 'Critical Minerals & LNG Partner', summary: 'Key energy and battery-mineral supplier for Korean industry.' },
    ],
    security: [
      { iso: 'USA', intensity: 95, label: 'Ironclad Mutual Defense Treaty', summary: 'Joint deterrence, Washington Declaration, and integrated naval-air drills.' },
      { iso: 'POL', intensity: 91, label: 'Landmark Defense Export Partner', summary: 'Multi-billion K2 tanks, K9 howitzers, and FA-50 fighter co-production.' },
      { iso: 'AUS', intensity: 86, label: 'Redback IFV & Indo-Pacific Link', summary: 'Armored vehicle exports, K9 artillery, and maritime security cooperation.' },
      { iso: 'ARE', intensity: 84, label: 'Cheongung Air Defense & Nuclear', summary: 'Missile defense exports and strategic defense/nuclear energy partnership.' },
      { iso: 'PHL', intensity: 82, label: 'Naval Frigates & FA-50 Fleet', summary: 'Key supplier of modern corvettes, frigates, and light combat aircraft.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 95, label: 'HBM AI Memory & EV Batteries', summary: 'Supplies SK Hynix/Samsung HBM chips essential for global AI data centers.' },
      { iso: 'TWN', intensity: 92, label: 'AI Packaging & Memory Nexus', summary: 'Critical HBM memory integration alongside Taiwanese logic foundries.' },
      { iso: 'POL', intensity: 87, label: 'European EV Battery & Nuclear', summary: 'Largest European EV battery manufacturing base and nuclear plant bids.' },
      { iso: 'ARE', intensity: 86, label: 'Barakah Nuclear Power Export', summary: 'Built the Arab world’s first commercial nuclear power plant network.' },
      { iso: 'VNM', intensity: 85, label: 'Global Electronics Manufacturing', summary: 'Transfers advanced electronics assembly and R&D hubs into ASEAN.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 94, label: 'K-Pop, K-Drama & K-Beauty Wave', summary: 'Chart-topping music, global streaming dramas, cinema, and skincare brands.' },
      { iso: 'JPN', intensity: 92, label: 'Premier Hallyu & Tourism Hub', summary: 'Largest K-pop touring market, beauty trends, and dense bilateral tourism.' },
      { iso: 'IDN', intensity: 90, label: 'Southeast Asia Hallyu Powerhouse', summary: 'Massive K-pop fandom, Korean drama streaming, and food/beauty adoption.' },
      { iso: 'PHL', intensity: 88, label: 'K-Drama & Youth Culture Reach', summary: 'Top global engagement with Korean entertainment, esports, and fashion.' },
      { iso: 'THA', intensity: 87, label: 'Cross-Border Pop & Tourism Link', summary: 'Deep entertainment talent crossover, culinary trends, and high travel volume.' },
    ],
  },
  TWN: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Holds the single most critical chokepoint in global computing, fabricating the vast majority of the world’s leading-edge AI and smartphone semiconductors.',
    economic: [
      { iso: 'USA', intensity: 95, label: 'AI Server & Tech Export Axis', summary: 'Primary supplier of AI servers, GPUs, and advanced networking hardware.' },
      { iso: 'CHN', intensity: 92, label: 'Cross-Strait Electronics Chain', summary: 'Massive intermediate chip and electronics assembly interdependence.' },
      { iso: 'JPN', intensity: 88, label: 'Semiconductor Tooling & Trade', summary: 'Close industrial synergy in fab equipment, materials, and Kumamoto expansion.' },
      { iso: 'SGP', intensity: 85, label: 'ASEAN Tech & Financial Bridge', summary: 'Major semiconductor distribution, wafer fab, and capital link.' },
      { iso: 'NLD', intensity: 84, label: 'Lithography Supply Backbone', summary: 'Top global customer for Dutch extreme-ultraviolet lithography systems.' },
    ],
    security: [
      { iso: 'USA', intensity: 94, label: 'Taiwan Relations Act Deterrence', summary: 'Primary arms supplier, F-16V modernization, and First Island Chain focus.' },
      { iso: 'JPN', intensity: 88, label: 'First Island Chain Stability', summary: 'Shared maritime security stake in Bashi Channel and East China Sea.' },
      { iso: 'PHL', intensity: 82, label: 'Luzon Strait Maritime Proximity', summary: 'Adjacent maritime corridor critical to Indo-Pacific shipping lanes.' },
      { iso: 'AUS', intensity: 79, label: 'Indo-Pacific Stability Stake', summary: 'Diplomatic and economic resilience alignment across Pacific trade routes.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 99, label: 'Leading-Edge AI & Mobile Silicon', summary: 'Fabricates >90% of sub-5nm chips powering NVIDIA, Apple, and AMD.' },
      { iso: 'JPN', intensity: 92, label: 'Joint Advanced Foundry Expansion', summary: 'TSMC fabs in Kyushu strengthening East Asian semiconductor resilience.' },
      { iso: 'DEU', intensity: 89, label: 'European Auto-Chip Foundry Hub', summary: 'Dresden ESMC fab anchoring European automotive and industrial chips.' },
      { iso: 'KOR', intensity: 88, label: 'HBM–Logic Co-Packaging Link', summary: 'CoWoS advanced packaging uniting Taiwanese logic with Korean HBM.' },
      { iso: 'NLD', intensity: 87, label: 'Co-Evolution of EUV Nodes', summary: 'Deep technical co-engineering driving Moore’s Law scaling worldwide.' },
    ],
    cultural: [
      { iso: 'JPN', intensity: 91, label: 'Tourism, Night Markets & Design', summary: 'Strong mutual travel affinity, cuisine, and creative design exchange.' },
      { iso: 'USA', intensity: 86, label: 'Tech Diaspora & Bubble Tea Wave', summary: 'Influential Silicon Valley founder diaspora and global culinary exports.' },
      { iso: 'SGP', intensity: 83, label: 'Mandarin Media & Culinary Link', summary: 'Shared Mandopop music, cinema, dining, and business networks.' },
      { iso: 'KOR', intensity: 81, label: 'Youth Travel & Pop Exchange', summary: 'High bilateral tourism and shared gaming/streaming culture.' },
    ],
  },
  RUS: {
    sphere: 'Regional Hegemon',
    sphereSummary:
      'Wields nuclear superpower deterrence, vast Arctic hydrocarbon, grain, and uranium reserves, and deep strategic alignment across Eurasia and the Global South.',
    economic: [
      { iso: 'CHN', intensity: 94, label: 'Eurasian Energy & Goods Pivot', summary: 'Primary export market for piped gas/oil and supplier of industrial goods.' },
      { iso: 'IND', intensity: 91, label: 'Discounted Crude & Fertilizer Hub', summary: 'Major supplier of seaborne crude oil, coal, and agricultural fertilizers.' },
      { iso: 'TUR', intensity: 86, label: 'Black Sea Energy & Trade Bridge', summary: 'Key transit corridor for gas pipelines, wheat, and regional commerce.' },
      { iso: 'KAZ', intensity: 85, label: 'EAEU Customs & Transit Corridor', summary: 'Integrated rail, pipeline, and Eurasian Economic Union trade ties.' },
      { iso: 'BLR', intensity: 84, label: 'Union State Integrated Market', summary: 'Deeply linked industrial, agricultural, and energy supply network.' },
    ],
    security: [
      { iso: 'BLR', intensity: 94, label: 'Union State & Tactical Nuclear', summary: 'Integrated air defense, joint exercises, and forward strategic posture.' },
      { iso: 'CHN', intensity: 90, label: 'Eurasian Strategic Partnership', summary: 'Joint Pacific/Arctic patrols and multilateral SCO security coordination.' },
      { iso: 'IRN', intensity: 87, label: 'Defense & Aerospace Cooperation', summary: 'Military-technical transfers, Caspian corridor, and regional alignment.' },
      { iso: 'IND', intensity: 85, label: 'Legacy Fleet & Missile Co-Dev', summary: 'Long-standing supplier of S-400, aircraft, and joint BrahMos systems.' },
      { iso: 'PRK', intensity: 83, label: 'Mutual Defense Treaty Pact', summary: 'Strategic defense pact and munitions/space-tech cooperation.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 94, label: 'Power of Siberia Gas & Crude', summary: 'Pipeline natural gas, Arctic LNG, and vast mineral feedstock supply.' },
      { iso: 'IND', intensity: 92, label: 'Crude Oil, Nuclear & Fertilizers', summary: 'Kudankulam nuclear reactors, seaborne oil, and potash/nitrogen supply.' },
      { iso: 'EGY', intensity: 88, label: 'Wheat Security & El Dabaa Nuclear', summary: 'Major grain exporter and builder of Egypt’s flagship nuclear power plant.' },
      { iso: 'TUR', intensity: 87, label: 'TurkStream Gas & Akkuyu Nuclear', summary: 'Direct Black Sea gas pipelines and Rosatom nuclear power construction.' },
      { iso: 'USA', intensity: 82, label: 'Enriched Uranium & Space ISS', summary: 'Legacy nuclear fuel enrichment capacity and International Space Station ops.' },
    ],
    cultural: [
      { iso: 'KAZ', intensity: 89, label: 'Shared Language & Media Space', summary: 'Wide Russian-language reach, academic heritage, and cross-border diaspora.' },
      { iso: 'BLR', intensity: 88, label: 'Slavic Linguistic & Cultural Union', summary: 'Shared broadcasting, classical arts, education, and family networks.' },
      { iso: 'ARE', intensity: 82, label: 'Tourism & Diaspora Hub', summary: 'Major hub for outbound tourism, business relocation, and cultural events.' },
      { iso: 'TUR', intensity: 81, label: 'Mediterranean Tourism Corridor', summary: 'Top outbound leisure travel destination and cultural exchange bridge.' },
    ],
  },
  SAU: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Anchors global crude oil pricing via OPEC+, deploys sovereign wealth capital worldwide, and serves as the spiritual focal point for nearly 2 billion Muslims.',
    economic: [
      { iso: 'CHN', intensity: 93, label: 'Top Energy & Vision 2030 Partner', summary: 'Largest crude oil customer and major infrastructure/clean-tech investor.' },
      { iso: 'IND', intensity: 89, label: 'Energy, Diaspora & IMEC Corridor', summary: 'Key oil/LPG supplier, agri-trade, and planned rail-sea corridor partner.' },
      { iso: 'JPN', intensity: 87, label: 'Long-Term Crude & Ammonia Link', summary: 'Supplies over a third of Japan’s crude imports plus clean-hydrogen projects.' },
      { iso: 'KOR', intensity: 85, label: 'Petrochemicals & Construction', summary: 'Major buyer of crude and premier partner for NEOM and industrial EPC.' },
      { iso: 'USA', intensity: 84, label: 'PIF Capital & Aerospace Ties', summary: 'Major sovereign wealth investments, tech funds, and aviation procurement.' },
    ],
    security: [
      { iso: 'USA', intensity: 91, label: 'Gulf Defense & Air Shield Pact', summary: 'Patriot/THAAD missile defense, F-15 fleet, and Red Sea security coordination.' },
      { iso: 'ARE', intensity: 88, label: 'GCC Strategic Core', summary: 'Coordinated Gulf security architecture and maritime chokepoint monitoring.' },
      { iso: 'PAK', intensity: 86, label: 'Historic Defense & Training Tie', summary: 'Long-standing military advisory, joint exercises, and strategic backing.' },
      { iso: 'EGY', intensity: 85, label: 'Red Sea Security Axis', summary: 'Joint Red Sea naval security and Bab el-Mandeb corridor stability.' },
      { iso: 'GBR', intensity: 82, label: 'Typhoon Fleet & Defense Cooperation', summary: 'Major defense aviation maintenance and security training partnership.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 95, label: 'Swing Crude & Petrochemicals', summary: 'Cornerstone of China’s energy security and joint refinery complexes.' },
      { iso: 'JPN', intensity: 92, label: 'Primary Crude & Blue Ammonia', summary: 'Vital oil supply lifeline plus pioneering clean ammonia shipments.' },
      { iso: 'KOR', intensity: 90, label: 'Refining & Energy Backbone', summary: 'Aramco refining equity and stable crude supply for Korean industry.' },
      { iso: 'IND', intensity: 89, label: 'Strategic Oil & LPG Reserves', summary: 'Key pillar of India’s energy basket and refinery expansion.' },
      { iso: 'USA', intensity: 84, label: 'Global Oil Price Stabilization & AI', summary: 'OPEC+ swing producer capacity and multi-billion AI infrastructure capital.' },
    ],
    cultural: [
      { iso: 'IDN', intensity: 95, label: 'Largest Hajj & Umrah Corridor', summary: 'Spiritual focal point for the world’s largest Muslim-majority nation.' },
      { iso: 'PAK', intensity: 92, label: 'Pilgrimage & 2.5M+ Diaspora', summary: 'Deep religious, remittance, and cultural exchange across millions of workers.' },
      { iso: 'EGY', intensity: 90, label: 'Pan-Arab Media & Entertainment', summary: 'Riyadh Season, Arab cinema/music investment, and deep diaspora ties.' },
      { iso: 'IND', intensity: 88, label: 'Pilgrimage & Expat Bridge', summary: 'Over 2.4M Indian residents and major annual pilgrimage/cultural travel.' },
      { iso: 'GBR', intensity: 83, label: 'Global Sports & Tourism Diplomacy', summary: 'Premier sports investments, motorsport, and growing leisure tourism.' },
    ],
  },
  ARE: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Operates as the premier aviation, port logistics, sovereign capital, and AI investment crossroads linking Europe, Asia, the Middle East, and Africa.',
    economic: [
      { iso: 'IND', intensity: 93, label: 'CEPA Trade & Gold/Tech Axis', summary: 'Top non-oil trade partner, financial hub, and real-time trade corridor.' },
      { iso: 'SAU', intensity: 91, label: 'GCC Logistics & Re-Export Spine', summary: 'Jebel Ali port and regional headquarters anchoring Gulf commerce.' },
      { iso: 'CHN', intensity: 89, label: 'MENA Re-Export & Belt Hub', summary: 'Premier Middle East distribution center for Chinese goods and finance.' },
      { iso: 'GBR', intensity: 86, label: 'Sovereign Capital & Aviation', summary: 'Heavy sovereign wealth investment in UK infrastructure and London flights.' },
      { iso: 'EGY', intensity: 85, label: 'Ras El-Hekma & Suez Capital', summary: 'Landmark $35B+ coastal development and Mediterranean port investments.' },
    ],
    security: [
      { iso: 'USA', intensity: 90, label: 'Major Defense Partner & Al Dhafra', summary: 'Hosts coalition air assets, THAAD air defense, and joint intelligence.' },
      { iso: 'FRA', intensity: 87, label: 'Rafale Fleet & Naval Presence', summary: 'Permanent French naval base and flagship defense-industrial partnership.' },
      { iso: 'SAU', intensity: 86, label: 'Gulf Security Coordination', summary: 'Shared GCC air/maritime defense posture across Strait of Hormuz.' },
      { iso: 'ISR', intensity: 82, label: 'Abraham Accords Security & Tech', summary: 'Normalized diplomatic, air-defense, and cybersecurity cooperation.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 92, label: 'G42 AI & Sovereign Tech Capital', summary: 'Multi-billion AI compute, Microsoft/chip partnerships, and venture funds.' },
      { iso: 'JPN', intensity: 88, label: 'Crude Oil, LNG & Space Mission', summary: 'Top Gulf oil supplier to Japan plus Hope Mars probe launch cooperation.' },
      { iso: 'IND', intensity: 87, label: 'Energy, Data Centers & Clean Power', summary: 'ADNOC crude supply, Masdar solar capital, and subsea cables.' },
      { iso: 'DEU', intensity: 84, label: 'LNG & Green Hydrogen Deals', summary: 'Direct LNG shipments and Masdar European renewable investments.' },
    ],
    cultural: [
      { iso: 'IND', intensity: 94, label: 'Diaspora, Cricket & Cinema Hub', summary: 'Dubai as second home for Indian diaspora, ICC headquarters, and events.' },
      { iso: 'GBR', intensity: 90, label: 'Luxury Tourism & Expat Hub', summary: 'Top long-haul leisure and business destination for UK travelers.' },
      { iso: 'FRA', intensity: 86, label: 'Louvre Abu Dhabi & Cultural Hub', summary: 'Flagship museum diplomacy, Sorbonne Abu Dhabi, and luxury tourism.' },
      { iso: 'EGY', intensity: 85, label: 'Arab Media, Talent & Diaspora', summary: 'Regional media headquarters and vibrant professional diaspora link.' },
    ],
  },
  AUS: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Supplies the iron ore, LNG, lithium, and uranium powering Indo-Pacific industry while anchoring AUKUS/QUAD maritime security and global higher education.',
    economic: [
      { iso: 'CHN', intensity: 93, label: 'Iron Ore & Bulk Export Engine', summary: 'Supplies over 60% of China’s iron ore imports plus agricultural goods.' },
      { iso: 'JPN', intensity: 90, label: 'LNG, Coal & Capital Partner', summary: 'Cornerstone energy supplier and long-standing investment ally.' },
      { iso: 'KOR', intensity: 87, label: 'Steel Inputs & Battery Minerals', summary: 'Vital iron ore, coal, LNG, and lithium feedstock for Korean industry.' },
      { iso: 'USA', intensity: 85, label: 'Capital Markets & Tech Services', summary: 'Largest two-way investment partner and defense-industrial ally.' },
      { iso: 'IND', intensity: 83, label: 'ECTA Trade, Coal & Education', summary: 'Rapidly growing metallurgical coal, critical minerals, and services link.' },
    ],
    security: [
      { iso: 'USA', intensity: 95, label: 'ANZUS, AUKUS & Pine Gap', summary: 'Nuclear submarine pact, joint space intelligence, and rotational Marines.' },
      { iso: 'GBR', intensity: 91, label: 'AUKUS & Five Eyes Core', summary: 'Joint SSN-AUKUS submarine architecture and intelligence integration.' },
      { iso: 'JPN', intensity: 88, label: 'QUAD & Reciprocal Defense Access', summary: 'Close Indo-Pacific maritime exercises and defense-tech cooperation.' },
      { iso: 'PNG', intensity: 85, label: 'Southwest Pacific Security Anchor', summary: 'Bilateral security treaty, policing support, and maritime surveillance.' },
      { iso: 'NZL', intensity: 84, label: 'Trans-Tasman ANZAC Alliance', summary: 'Integrated Pacific disaster response and regional security partnership.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 94, label: 'World’s #1 Lithium & Iron Ore', summary: 'Dominates global hard-rock spodumene lithium and iron ore shipments.' },
      { iso: 'JPN', intensity: 91, label: 'LNG & Clean Hydrogen Lifeline', summary: 'Primary LNG supplier and co-developer of liquid hydrogen exports.' },
      { iso: 'KOR', intensity: 88, label: 'Critical Minerals & Rare Earths', summary: 'Strategic non-China supply of lithium and rare earths for EV batteries.' },
      { iso: 'USA', intensity: 86, label: 'Critical Minerals & Uranium Shield', summary: 'Defense Production Act partner for rare-earth processing and uranium.' },
    ],
    cultural: [
      { iso: 'GBR', intensity: 91, label: 'Diaspora, Sports & Media Bridge', summary: 'Shared film/TV talent, Ashes cricket, and deep migration corridor.' },
      { iso: 'IND', intensity: 88, label: 'Higher-Ed & Cricket Diplomacy', summary: 'Top destination for Indian university students and booming diaspora.' },
      { iso: 'NZL', intensity: 87, label: 'Trans-Tasman Open Cultural Space', summary: 'Free movement, shared sporting leagues, and arts/media ecosystem.' },
      { iso: 'CHN', intensity: 85, label: 'International Education & Tourism', summary: 'Leading destination for Chinese university students and leisure travel.' },
    ],
  },
  BRA: {
    sphere: 'Regional Hegemon',
    sphereSummary:
      'Leads Latin America’s economy, serves as a global breadbasket and biodiversity/climate custodian, and radiates worldwide football, music, and diplomatic soft power.',
    economic: [
      { iso: 'CHN', intensity: 93, label: 'Global Soy, Iron & Crude Corridor', summary: 'Primary food and mineral supplier powering Chinese agriculture and steel.' },
      { iso: 'USA', intensity: 88, label: 'Americas Aerospace & Energy Trade', summary: 'Major trade in Embraer jets, crude oil, steel, and industrial machinery.' },
      { iso: 'ARG', intensity: 87, label: 'Mercosur Industrial Spine', summary: 'Deeply integrated South American automotive and manufacturing corridor.' },
      { iso: 'NLD', intensity: 83, label: 'European Agri-Port Gateway', summary: 'Primary European entry hub for Brazilian soy, coffee, juice, and ore.' },
      { iso: 'CHL', intensity: 80, label: 'South American Services & Trade', summary: 'Major regional investment, aviation, and manufactured-goods partner.' },
    ],
    security: [
      { iso: 'ARG', intensity: 86, label: 'South Atlantic & Nuclear Trust', summary: 'ABACC nuclear verification model and South Atlantic maritime security.' },
      { iso: 'FRA', intensity: 84, label: 'PROSUB Submarine & Amazon Border', summary: 'Scorpène & nuclear submarine co-development plus French Guiana border ties.' },
      { iso: 'SWE', intensity: 82, label: 'Gripen Fighter Co-Production', summary: 'Technology transfer and domestic assembly of Gripen E combat jets.' },
      { iso: 'USA', intensity: 80, label: 'Major Non-NATO Ally Cooperation', summary: 'Hemispheric maritime exercises, counter-narcotics, and space tracking.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 93, label: 'Food, Iron Ore & Pre-Salt Oil', summary: 'World’s top soybean, beef, and sugar exporter plus deep-water crude.' },
      { iso: 'USA', intensity: 87, label: 'Embraer Aviation & Biofuels', summary: 'Global leader in regional jets, ethanol biofuels, and niobium supply.' },
      { iso: 'DEU', intensity: 85, label: 'Amazon Climate & Green Hydrogen', summary: 'Global climate stabilization anchor and clean-energy partnership.' },
      { iso: 'SAU', intensity: 82, label: 'Halal Protein & Food Security', summary: 'Leading poultry and beef supplier anchoring Middle East food security.' },
    ],
    cultural: [
      { iso: 'PRT', intensity: 93, label: 'Lusophone Media, Music & Diaspora', summary: 'Shared Portuguese language, telenovelas, music, and large migration ties.' },
      { iso: 'USA', intensity: 88, label: 'Football, Music & Carnival Reach', summary: 'Global sports icons, Bossa Nova/funk music, and Brazilian diaspora.' },
      { iso: 'ESP', intensity: 85, label: 'Football & Ibero-American Culture', summary: 'Star football exports, music tours, and strong cultural/tourism links.' },
      { iso: 'ARG', intensity: 84, label: 'South American Tourism & Sports', summary: 'Highest regional tourist flows and iconic football/cultural rivalry.' },
    ],
  },
  CAN: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Supplies critical energy, potash, uranium, and hydropower to North America while projecting G7 diplomacy, AI research leadership, and multicultural soft power.',
    economic: [
      { iso: 'USA', intensity: 97, label: 'Largest Bilateral Trade Corridor', summary: 'Integrated auto, energy, lumber, and food supply chains across 8,891 km border.' },
      { iso: 'CHN', intensity: 84, label: 'Pacific Grain & Mineral Export', summary: 'Major canola, potash, copper, and wood-pulp export corridor.' },
      { iso: 'MEX', intensity: 83, label: 'USMCA Tri-Lateral Value Chain', summary: 'Integrated North American manufacturing, mining, and agricultural trade.' },
      { iso: 'GBR', intensity: 81, label: 'Commonwealth Finance & Gold', summary: 'Strong precious metals, pension-fund capital, and services links.' },
    ],
    security: [
      { iso: 'USA', intensity: 96, label: 'NORAD Continental Air Defense', summary: 'Bi-national aerospace warning, Arctic radar, and Five Eyes intelligence.' },
      { iso: 'LVA', intensity: 88, label: 'NATO Baltic Battle Group Lead', summary: 'Leads multinational NATO brigade safeguarding Latvia’s eastern border.' },
      { iso: 'GBR', intensity: 86, label: 'Five Eyes & North Atlantic', summary: 'Deep intelligence, naval, and NATO expeditionary interoperability.' },
      { iso: 'UKR', intensity: 84, label: 'Operation UNIFIER & Security Aid', summary: 'Sustained military training, armored vehicles, and diplomatic backing.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 96, label: 'Crude, Hydro, Uranium & Potash', summary: 'Supplies ~60% of US crude imports, Quebec hydropower, and deep-learning AI talent.' },
      { iso: 'DEU', intensity: 84, label: 'Critical Minerals & Clean Hydrogen', summary: 'Transatlantic hydrogen and EV battery mineral supply-chain pact.' },
      { iso: 'IND', intensity: 83, label: 'Potash Fertilizer & Uranium', summary: 'Key supplier of potash underpinning global agricultural yields.' },
      { iso: 'JPN', intensity: 82, label: 'Pacific LNG & Critical Minerals', summary: 'LNG Canada export terminal and battery-mineral investment ties.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 93, label: 'North American Music & Film Hub', summary: 'Top global pop artists, Toronto/Vancouver film hubs, and NHL sports.' },
      { iso: 'IND', intensity: 88, label: 'Education & Diaspora Corridor', summary: 'Major higher-education destination and vibrant Indo-Canadian community.' },
      { iso: 'FRA', intensity: 86, label: 'Francophonie Cinema & Arts', summary: 'Deep Quebec–France cultural, literary, and artistic co-production.' },
      { iso: 'GBR', intensity: 84, label: 'Commonwealth Arts & Academia', summary: 'Shared publishing, comedy, television, and research exchanges.' },
    ],
  },
  NLD: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Controls Europe’s largest maritime gateway (Rotterdam), the world’s sole EUV semiconductor lithography monopoly (ASML), and powerhouse agri-tech exports.',
    economic: [
      { iso: 'DEU', intensity: 95, label: 'Rotterdam–Ruhr Industrial Artery', summary: 'Primary seaport and logistics pipeline serving Germany’s manufacturing core.' },
      { iso: 'BEL', intensity: 91, label: 'Benelux Port & Chemical Axis', summary: 'Seamless cross-border trade, logistics, and petrochemical clusters.' },
      { iso: 'GBR', intensity: 88, label: 'North Sea Trade & Energy Link', summary: 'High-volume maritime freight, agri-food, and financial clearing.' },
      { iso: 'USA', intensity: 87, label: 'FDI & High-Tech Capital Bridge', summary: 'Top European investor in US and major bilateral tech/services flow.' },
    ],
    security: [
      { iso: 'DEU', intensity: 90, label: 'Integrated Army Brigades', summary: 'Deepest bilateral land-forces integration inside NATO.' },
      { iso: 'USA', intensity: 87, label: 'F-35 & NATO Maritime Partner', summary: 'Joint F-35 ecosystem, intelligence sharing, and Red Sea naval patrols.' },
      { iso: 'UKR', intensity: 86, label: 'F-16 Coalition & Air Defense', summary: 'Co-lead of European F-16 fighter transfer and Patriot defense support.' },
      { iso: 'BEL', intensity: 85, label: 'Joint Benelux Navy & Airspace', summary: 'Shared naval command and alternating air-policing over Benelux.' },
    ],
    techResource: [
      { iso: 'TWN', intensity: 98, label: 'ASML EUV Lithography Monopoly', summary: 'Sole global provider of EUV machines enabling sub-7nm chips.' },
      { iso: 'KOR', intensity: 95, label: 'Memory & Logic EUV Backbone', summary: 'Essential lithography supplier for Samsung and SK Hynix fabs.' },
      { iso: 'USA', intensity: 94, label: 'Chip Foundry Equipment & AgriTech', summary: 'Core EUV supplier for US domestic fabs plus precision greenhouse tech.' },
      { iso: 'DEU', intensity: 89, label: 'European Agri-Food & Hydrogen Hub', summary: 'World’s #2 agricultural exporter by value and Rotterdam energy gateway.' },
    ],
    cultural: [
      { iso: 'DEU', intensity: 88, label: 'European Design, Music & Travel', summary: 'Dense cross-border tourism, electronic music festivals, and design.' },
      { iso: 'GBR', intensity: 86, label: 'Global DJs, Art & Academic Hub', summary: 'Top global EDM artists, Dutch Masters museums, and English-taught universities.' },
      { iso: 'USA', intensity: 84, label: 'Design, Cycling & Legal Diplomacy', summary: 'The Hague international courts, urban planning models, and art museums.' },
      { iso: 'IDN', intensity: 81, label: 'Historic Ties & Academic Exchange', summary: 'Deep historical links, cuisine crossover, and scholarship networks.' },
    ],
  },
  SGP: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Commands the Malacca Strait maritime chokepoint, Asia’s premier wealth & arbitration center, and high-trust semiconductor and aviation connectivity.',
    economic: [
      { iso: 'CHN', intensity: 92, label: 'RMB Clearing & Industrial Parks', summary: 'Top offshore investment bridge and Suzhou/Chongqing connectivity partner.' },
      { iso: 'MYS', intensity: 91, label: 'Johor–Singapore Economic Zone', summary: 'World’s busiest land border, water/energy ties, and electronics chain.' },
      { iso: 'USA', intensity: 90, label: 'Asia-Pacific Regional HQ Hub', summary: 'Hosts thousands of US multinationals, cloud regions, and bilateral FTA.' },
      { iso: 'IDN', intensity: 89, label: 'ASEAN Capital & Batam Corridor', summary: 'Top foreign investor in Indonesian fintech, data centers, and solar.' },
      { iso: 'IND', intensity: 88, label: 'Top FDI & Fintech Gateway', summary: 'Leading source of equity inflows into India and UPI payment bridge.' },
    ],
    security: [
      { iso: 'USA', intensity: 90, label: 'Changi Naval Logistics & F-35', summary: 'Key US Navy logistics hub at Malacca Strait and advanced fighter fleet.' },
      { iso: 'AUS', intensity: 87, label: 'FPDA & Joint Training Grounds', summary: 'Five Power Defence Arrangements and extensive SAF training in Australia.' },
      { iso: 'IDN', intensity: 84, label: 'Malacca Strait Maritime Patrols', summary: 'Joint anti-piracy patrols and defense cooperation agreement.' },
      { iso: 'IND', intensity: 82, label: 'SIMBEX Naval & Indo-Pacific Link', summary: 'Longest-running bilateral Indo-Pacific naval exercises.' },
    ],
    techResource: [
      { iso: 'MYS', intensity: 91, label: 'Semiconductor Packaging & Data', summary: 'Tightly linked wafer fabrication, OSAT packaging, and green-grid corridor.' },
      { iso: 'USA', intensity: 89, label: 'Subsea Cables & AI Cloud Hub', summary: 'Asia-Pacific subsea internet nexus and sovereign AI governance leader.' },
      { iso: 'IDN', intensity: 87, label: 'Refined Fuels & Clean Power Import', summary: 'Major Asian refining/bunkering hub and cross-border solar-grid buyer.' },
      { iso: 'TWN', intensity: 85, label: 'Wafer Fab & Chip Logistics', summary: 'Critical semiconductor testing, foundry expansion, and air-cargo hub.' },
    ],
    cultural: [
      { iso: 'MYS', intensity: 92, label: 'Shared Heritage & Gastronomy', summary: 'Deep family, culinary, educational, and media overlap across the Causeway.' },
      { iso: 'CHN', intensity: 87, label: 'Bilingual Tourism & Events Hub', summary: 'Visa-free travel, concerts, F1 night race, and top-ranked universities.' },
      { iso: 'AUS', intensity: 85, label: 'Aviation, Education & Lifestyle', summary: 'Changi stopover hub, university ties, and high bilateral visitor flows.' },
      { iso: 'GBR', intensity: 83, label: 'Global Finance, Law & Diplomacy', summary: 'Shared common-law arbitration, Shangri-La Dialogue, and urbanism prestige.' },
    ],
  },
  CHE: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Anchors global private banking, gold refining, precision life sciences (pharma/medtech), and Geneva’s unmatched multilateral diplomatic infrastructure.',
    economic: [
      { iso: 'DEU', intensity: 93, label: 'DACH Industrial & Financial Link', summary: 'Largest trading partner for machinery, chemicals, and cross-border commuters.' },
      { iso: 'USA', intensity: 92, label: 'Pharma, Watches & Wealth Flows', summary: 'Top export market for Roche/Novartis pharmaceuticals and precision tech.' },
      { iso: 'GBR', intensity: 88, label: 'Global Gold & Finance Corridor', summary: 'World’s leading gold refining hub linked closely with London bullion.' },
      { iso: 'ITA', intensity: 86, label: 'Alpine Rail & Luxury Supply Chain', summary: 'Gotthard rail freight spine, banking, and precision manufacturing.' },
    ],
    security: [
      { iso: 'DEU', intensity: 83, label: 'European Sky Shield & Neutrality', summary: 'Air-defense procurement coordination and alpine infrastructure security.' },
      { iso: 'FRA', intensity: 81, label: 'Cross-Border Air Policing', summary: 'Bilateral airspace security agreements and Geneva host-state protection.' },
      { iso: 'USA', intensity: 80, label: 'F-35A Modernization & Diplomacy', summary: 'Modernizing air defense and serving as diplomatic protecting power.' },
      { iso: 'UKR', intensity: 79, label: 'Humanitarian & Peace Diplomacy', summary: 'Global peace summit host, demining, and neutral diplomatic mediation.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 93, label: 'Biopharma & Precision MedTech', summary: 'Global leader in oncology/biotech drugs, robotics, and ETH Zurich AI.' },
      { iso: 'DEU', intensity: 90, label: 'CERN Science & Alpine Hydro', summary: 'Cross-border pumped-hydro grid balancing and precision instrumentation.' },
      { iso: 'IND', intensity: 86, label: 'Gold Refining & EFTA Tech Pact', summary: 'Major refined bullion supplier and $100B EFTA investment commitment.' },
      { iso: 'CHN', intensity: 85, label: 'Precision Machinery & Pharma', summary: 'High-value industrial instruments, pharmaceuticals, and luxury horology.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 89, label: 'Geneva Multilateralism & Luxury', summary: 'UN/WTO/WHO host prestige, Davos WEF, and iconic Swiss watchmaking.' },
      { iso: 'DEU', intensity: 88, label: 'Alpine Tourism & Shared Academia', summary: 'Premier alpine tourism, ETH/EPFL research, and German-language media.' },
      { iso: 'FRA', intensity: 87, label: 'Francophone Arts & Diplomacy', summary: 'Geneva–Lausanne cultural belt, Olympic capital, and culinary excellence.' },
      { iso: 'IND', intensity: 83, label: 'Iconic Cinema & Alpine Tourism', summary: 'Celebrated Bollywood filming backdrop and high-growth luxury tourism.' },
    ],
  },
  TUR: {
    sphere: 'Regional Hegemon',
    sphereSummary:
      'Controls the Bosporus strait between Europe and Asia, fields NATO’s second-largest army, exports battle-proven drones worldwide, and captivates global TV drama audiences.',
    economic: [
      { iso: 'DEU', intensity: 92, label: 'EU Customs Union Auto & Textiles', summary: 'Largest export market for Turkish autos, appliances, and apparel.' },
      { iso: 'RUS', intensity: 87, label: 'Black Sea Energy & Trade Bridge', summary: 'Major natural gas hub, tourism inflow, and regional logistics corridor.' },
      { iso: 'GBR', intensity: 85, label: 'Post-Brexit Manufacturing Trade', summary: 'Top destination for Turkish commercial vehicles, electronics, and textiles.' },
      { iso: 'IRQ', intensity: 84, label: 'Levant Construction & Trade', summary: 'Primary regional export market for food, building materials, and contracting.' },
    ],
    security: [
      { iso: 'USA', intensity: 88, label: 'NATO Southern Flank & Incirlik', summary: 'Second-largest NATO military guarding Black Sea and Middle East approaches.' },
      { iso: 'AZE', intensity: 92, label: 'Shusha Strategic Defense Alliance', summary: 'Close military integration, joint drills, and unmanned-systems co-development.' },
      { iso: 'UKR', intensity: 87, label: 'Bayraktar Drones & Black Sea Pact', summary: 'Defense corvettes, unmanned aerial systems, and Montreux Strait control.' },
      { iso: 'QAT', intensity: 85, label: 'Gulf Forward Base & Defense Tie', summary: 'Permanent Turkish military base in Doha and joint naval exercises.' },
      { iso: 'POL', intensity: 83, label: 'NATO Drone & Defense Exports', summary: 'First NATO ally operating Turkish Bayraktar TB2 unmanned systems.' },
    ],
    techResource: [
      { iso: 'AZE', intensity: 91, label: 'TANAP Gas Corridor to Europe', summary: 'Key transit hub moving Caspian natural gas directly into Southern Europe.' },
      { iso: 'SAU', intensity: 86, label: 'Defense Drone Tech Transfer', summary: 'Landmark Baykar drone co-production and aerospace engineering pact.' },
      { iso: 'ITA', intensity: 85, label: 'TAP Pipeline & Mediterranean Grid', summary: 'Energy transit partner and aerospace/defense industrial collaboration.' },
      { iso: 'RUS', intensity: 84, label: 'TurkStream & Black Sea Grain', summary: 'Strategic gas pipeline hub and global Black Sea grain mediation.' },
    ],
    cultural: [
      { iso: 'DEU', intensity: 91, label: 'Diaspora, Aviation & Tourism', summary: 'Huge Turkish-German community, Turkish Airlines reach, and Antalya tourism.' },
      { iso: 'ESP', intensity: 87, label: 'Global Turkish TV Drama Boom', summary: 'World’s #3 TV exporter with massive viewership across Spain & Latin America.' },
      { iso: 'SAU', intensity: 85, label: 'Middle East Tourism & Series', summary: 'High outbound Gulf tourism, gastronomy, and popular drama exports.' },
      { iso: 'BRA', intensity: 83, label: 'Latin American Dizi Fandom', summary: 'Surging streaming popularity of Turkish dramas and Istanbul tourism.' },
    ],
  },
  ISR: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Punches far above its size in cybersecurity, defense electronics, chip R&D, water desalination, and high-tech venture innovation.',
    economic: [
      { iso: 'USA', intensity: 94, label: 'Venture Capital & Tech Export Hub', summary: 'Top export market for Israeli software, semiconductors, and Nasdaq listings.' },
      { iso: 'IND', intensity: 86, label: 'Diamonds, Agri-Tech & Defense', summary: 'Deep trade in polished diamonds, drip irrigation, and strategic tech.' },
      { iso: 'DEU', intensity: 84, label: 'European Tech & Defense Partner', summary: 'Major Arrow-3 missile defense deal and bilateral industrial R&D.' },
      { iso: 'ARE', intensity: 82, label: 'Abraham Accords Trade & FinTech', summary: 'Fast-growing bilateral trade, aviation, and venture capital corridor.' },
    ],
    security: [
      { iso: 'USA', intensity: 96, label: 'Strategic Security & Missile Shield', summary: 'Joint Iron Dome/David’s Sling/Arrow defense systems and intelligence.' },
      { iso: 'DEU', intensity: 89, label: 'Arrow-3 & Dolphin Submarines', summary: 'Landmark European missile shield sale and naval submarine partnership.' },
      { iso: 'IND', intensity: 87, label: 'Air Defense, UAVs & Radar Tech', summary: 'Barak-8 air-defense co-development, Heron UAVs, and border sensors.' },
      { iso: 'AZE', intensity: 84, label: 'Caucasus Defense-Tech & Energy', summary: 'Defense electronics exports paired with major crude oil imports.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 95, label: 'Cybersecurity, AI & Chip R&D', summary: 'Major Intel/NVIDIA/Apple R&D centers and global cybersecurity startups.' },
      { iso: 'EGY', intensity: 88, label: 'Eastern Med Natural Gas Hub', summary: 'Leviathan & Tamar offshore gas fields powering Egyptian LNG exports.' },
      { iso: 'JOR', intensity: 86, label: 'Gas & Desalinated Water Supply', summary: 'Critical cross-border natural gas and desalinated water agreements.' },
      { iso: 'IND', intensity: 85, label: 'Precision Water & Agri-Tech', summary: 'Micro-irrigation, desalination, and agricultural productivity centers.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 89, label: 'Diaspora, TV Formats & Academia', summary: 'Global television format exports, culinary trends, and university ties.' },
      { iso: 'DEU', intensity: 83, label: 'Arts, Startup & Youth Exchange', summary: 'Berlin–Tel Aviv creative, music, and technology diaspora bridge.' },
      { iso: 'GBR', intensity: 81, label: 'Cuisine, Arts & Research Links', summary: 'High-profile culinary influence, academic collaboration, and media.' },
      { iso: 'FRA', intensity: 80, label: 'Diaspora & Cultural Heritage', summary: 'Large Franco-Israeli community, cinema, and heritage tourism.' },
    ],
  },
  ITA: {
    sphere: 'Cultural & Diplomatic Hub',
    sphereSummary:
      'Pairs Europe’s second-largest manufacturing base with unrivaled culinary, fashion, automotive design, and UNESCO heritage soft power.',
    economic: [
      { iso: 'DEU', intensity: 92, label: 'Northern Italy–Bavaria Machinery', summary: 'Deeply integrated precision machinery, auto parts, and pharmaceuticals.' },
      { iso: 'FRA', intensity: 90, label: 'Eurozone Industrial & Luxury Pair', summary: 'Major bilateral flows in fashion, shipbuilding, optics, and food.' },
      { iso: 'USA', intensity: 89, label: 'Luxury, Pharma & Machinery Export', summary: 'Top extra-EU buyer of Italian fashion, supercars, wine, and machinery.' },
      { iso: 'ESP', intensity: 84, label: 'Mediterranean Logistics & Trade', summary: 'Strong maritime, agri-food, and manufacturing trade corridor.' },
    ],
    security: [
      { iso: 'USA', intensity: 89, label: 'NATO Med Command & Aviano Hub', summary: 'Hosts Naples NATO HQ, Sixth Fleet support, and F-35 European assembly.' },
      { iso: 'GBR', intensity: 86, label: 'GCAP Sixth-Gen Fighter & Naval', summary: 'Co-developing Tempest/GCAP combat jet and advanced naval radars.' },
      { iso: 'JPN', intensity: 84, label: 'GCAP Aerospace & Indo-Pacific', summary: 'Trilateral fighter program and growing Indo-Pacific naval deployments.' },
      { iso: 'FRA', intensity: 83, label: 'FREMM Frigates & Euro Air Defense', summary: 'Joint SAMP/T air defense and naval vessel co-production.' },
    ],
    techResource: [
      { iso: 'DZA', intensity: 89, label: 'Trans-Med Gas & Mattei Plan', summary: 'Primary Mediterranean gas corridor and energy infrastructure partner.' },
      { iso: 'USA', intensity: 87, label: 'Aerospace, Pharma & Space Modules', summary: 'Builds key ISS/Lunar Gateway modules, helicopters, and biotech.' },
      { iso: 'DEU', intensity: 86, label: 'Industrial Robotics & Packaging', summary: 'World-leading automated packaging, robotics, and machine tools.' },
      { iso: 'EGY', intensity: 84, label: 'Zohr Offshore Gas & Energy Hub', summary: 'Eni-led Mediterranean gas development and subsea power cable plans.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 95, label: 'Global Cuisine, Fashion & Tourism', summary: 'Iconic culinary heritage, Milan fashion, cinema, and #1 US tourist magnet.' },
      { iso: 'DEU', intensity: 92, label: 'Premier European Holiday & Design', summary: 'Massive tourism flows, culinary culture, and architectural heritage.' },
      { iso: 'FRA', intensity: 90, label: 'Renaissance Arts & Haute Luxury', summary: 'Deeply intertwined fashion, gastronomy, cinema, and museum networks.' },
      { iso: 'ARG', intensity: 88, label: 'Historic Diaspora & Cultural Kin', summary: 'Over 60% of Argentines share Italian ancestry shaping language and food.' },
    ],
  },
  ESP: {
    sphere: 'Cultural & Diplomatic Hub',
    sphereSummary:
      'Connects Europe and Latin America through the world’s second-largest native language, top-tier tourism, high-speed rail engineering, and renewable energy champions.',
    economic: [
      { iso: 'FRA', intensity: 91, label: 'Pyrenees Auto & Agri Corridor', summary: 'Largest export partner for Spanish vehicles, produce, and energy.' },
      { iso: 'DEU', intensity: 88, label: 'European Manufacturing & Tourism', summary: 'Major automotive, pharmaceuticals, and inbound leisure-spend link.' },
      { iso: 'MEX', intensity: 87, label: 'Ibero-American Banking & Energy', summary: 'Major Spanish banking (BBVA/Santander), telecom, and energy footprint.' },
      { iso: 'PRT', intensity: 86, label: 'Iberian Single Market & Power', summary: 'Seamless cross-border trade, banking, and MIBEL electricity market.' },
    ],
    security: [
      { iso: 'USA', intensity: 88, label: 'Rota Naval Shield & NATO Pillar', summary: 'Hosts US Aegis destroyers at Rota guarding the Strait of Gibraltar.' },
      { iso: 'FRA', intensity: 86, label: 'FCAS Fighter & EU Defense', summary: 'Partner in Europe’s next-gen combat air system and maritime patrols.' },
      { iso: 'AUS', intensity: 83, label: 'Navantia Naval Shipbuilding', summary: 'Designed Australia’s Hobart destroyers and Canberra amphibious ships.' },
      { iso: 'MAR', intensity: 82, label: 'Strait of Gibraltar Security', summary: 'Coordinated maritime traffic, counter-terrorism, and border management.' },
    ],
    techResource: [
      { iso: 'GBR', intensity: 88, label: 'Iberdrola Offshore Wind & Grid', summary: 'Spanish energy champions driving UK/EU wind and smart-grid buildout.' },
      { iso: 'SAU', intensity: 86, label: 'Haramain High-Speed Rail Tech', summary: 'Spanish HSR engineering powering Mecca–Medina and global rail lines.' },
      { iso: 'USA', intensity: 85, label: 'Renewable Energy & Civil Infra', summary: 'Major developer of US wind/solar farms and highway infrastructure.' },
      { iso: 'BRA', intensity: 84, label: 'Telecom, Grids & Renewables', summary: 'Telefónica, Iberdrola, and Santander anchor key Brazilian infrastructure.' },
    ],
    cultural: [
      { iso: 'MEX', intensity: 94, label: 'Global Hispanophone Media Bridge', summary: 'Shared Spanish language, streaming series, publishing, and football.' },
      { iso: 'GBR', intensity: 92, label: 'Europe’s #1 Holiday Destination', summary: 'Over 17M annual British visitors plus huge expat and football ties.' },
      { iso: 'ARG', intensity: 90, label: 'Literature, Cinema & Football', summary: 'Deep cultural, academic, publishing, and LaLiga sporting connection.' },
      { iso: 'USA', intensity: 88, label: 'Global Football, Gastronomy & Art', summary: 'Real Madrid/Barcelona global fandom, culinary prestige, and tourism.' },
    ],
  },
  IDN: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Anchors ASEAN’s largest economy and population while controlling the world’s dominant nickel supply chain for EV batteries and key Indo-Pacific sea lanes.',
    economic: [
      { iso: 'CHN', intensity: 93, label: 'Nickel, Coal & Industrial Corridor', summary: 'Top export destination and investor in downstream metal smelting.' },
      { iso: 'SGP', intensity: 90, label: 'ASEAN Financial & Maritime Hub', summary: 'Primary FDI conduit, shipping hub, and Batam–Singapore tech bridge.' },
      { iso: 'USA', intensity: 86, label: 'Apparel, Electronics & Critical Tech', summary: 'Major export surplus partner and growing clean-tech supply partner.' },
      { iso: 'IND', intensity: 85, label: 'Palm Oil & Thermal Coal Spine', summary: 'Critical supplier of edible oils and energy coal for Indian industry.' },
      { iso: 'JPN', intensity: 84, label: 'Automotive & Infrastructure Partner', summary: 'Deeply rooted auto manufacturing and Jakarta MRT rail development.' },
    ],
    security: [
      { iso: 'AUS', intensity: 86, label: 'Lombok Treaty & Maritime Patrols', summary: 'Southern maritime flank cooperation and joint regional stability.' },
      { iso: 'USA', intensity: 85, label: 'Super Garuda Shield & F-15/C-130', summary: 'Expanding multinational Indo-Pacific drills and maritime awareness.' },
      { iso: 'FRA', intensity: 84, label: 'Rafale & Scorpène Modernization', summary: 'Major multi-billion defense aviation and submarine procurement.' },
      { iso: 'SGP', intensity: 83, label: 'Malacca & Singapore Strait Guard', summary: 'Joint security across the world’s busiest commercial sea lane.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 96, label: 'World’s #1 Nickel & EV Cathodes', summary: 'Supplies over half of global refined nickel powering EV batteries.' },
      { iso: 'KOR', intensity: 89, label: 'Hyundai/LG EV Battery Ecosystem', summary: 'Southeast Asia’s flagship integrated EV battery-cell manufacturing hub.' },
      { iso: 'IND', intensity: 87, label: 'Palm Oil & Coal Energy Security', summary: 'Leading supplier of palm oil and thermal coal across South Asia.' },
      { iso: 'JPN', intensity: 86, label: 'LNG, Nickel & Geothermal Transition', summary: 'Long-term energy supplier and JETP clean-energy transition partner.' },
    ],
    cultural: [
      { iso: 'AUS', intensity: 90, label: 'Bali Tourism & Neighbor Bridge', summary: 'Top international holiday destination for Australians and cultural tie.' },
      { iso: 'MYS', intensity: 89, label: 'Shared Malay-Archipelago Culture', summary: 'Deep linguistic, culinary, musical, and diaspora ties across Nusantara.' },
      { iso: 'SAU', intensity: 86, label: 'Global Islamic Cultural Leadership', summary: 'World’s largest Muslim democracy shaping moderate Islamic scholarship.' },
      { iso: 'SGP', intensity: 85, label: 'Regional Tourism & Culinary Flow', summary: 'High-frequency leisure, business, and culinary exchange.' },
    ],
  },
  MEX: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Serves as North America’s premier nearshoring manufacturing powerhouse while radiating worldwide culinary, cinematic, and Spanish-language cultural influence.',
    economic: [
      { iso: 'USA', intensity: 98, label: '#1 US Trade & Nearshoring Partner', summary: 'Over $800B annual goods trade spanning autos, electronics, and medical devices.' },
      { iso: 'CAN', intensity: 86, label: 'USMCA Continental Value Chain', summary: 'Integrated automotive, aerospace, and agricultural supply corridors.' },
      { iso: 'CHN', intensity: 84, label: 'Industrial Inputs & Assembly Link', summary: 'Major supplier of intermediate components for Mexican export plants.' },
      { iso: 'DEU', intensity: 82, label: 'European Auto Export Base', summary: 'Key Americas production platform for VW, Audi, BMW, and Bosch.' },
    ],
    security: [
      { iso: 'USA', intensity: 89, label: 'North American Border & Maritime', summary: 'Shared continental security, aviation, and cross-border coordination.' },
      { iso: 'CAN', intensity: 80, label: 'Hemispheric Security Dialogue', summary: 'North American Leaders’ Summit security and disaster resilience.' },
      { iso: 'GTM', intensity: 78, label: 'Southern Border & Mesoamerica', summary: 'Regional migration, customs, and energy-corridor security.' },
      { iso: 'COL', intensity: 77, label: 'Latin American Security Exchange', summary: 'Bilateral law-enforcement training and maritime coordination.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 94, label: 'EVs, Aerospace, Silver & Agri', summary: 'World’s #1 silver producer, major auto/aerospace hub, and fresh food supplier.' },
      { iso: 'DEU', intensity: 84, label: 'Precision Auto & EV Assembly', summary: 'High-tech automotive and wire-harness export manufacturing hub.' },
      { iso: 'JPN', intensity: 82, label: 'Bajío Automotive Tech Cluster', summary: 'Major North American manufacturing base for Japanese OEMs.' },
      { iso: 'ESP', intensity: 80, label: 'Crude Oil & Engineering Corridor', summary: 'Long-standing crude oil trade and clean-energy engineering links.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 96, label: '37M+ Heritage, Cuisine & Cinema', summary: 'Profound culinary, musical (Regional Mexican), artistic, and film influence.' },
      { iso: 'ESP', intensity: 88, label: 'Hispanophone Cinema & Literature', summary: 'Global hub for Spanish-language cinema, streaming, and publishing.' },
      { iso: 'COL', intensity: 85, label: 'Latin Music & Media Powerhouse', summary: 'High-volume music collaborations, telenovelas, and tourism.' },
      { iso: 'CAN', intensity: 84, label: 'Top Winter Tourism & Cuisine', summary: 'Premier sun-tourism destination and strong culinary/cultural ties.' },
    ],
  },
  NOR: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Supplies Europe’s critical pipeline natural gas, stewards the world’s largest sovereign wealth fund ($1.7T+), and leads global EV adoption and maritime/peace diplomacy.',
    economic: [
      { iso: 'DEU', intensity: 93, label: 'Primary European Gas & Capital', summary: 'Top natural gas supplier to Germany plus huge sovereign fund holdings.' },
      { iso: 'GBR', intensity: 92, label: 'North Sea Energy & Seafood Axis', summary: 'Critical gas pipeline, power cables, and salmon exports to the UK.' },
      { iso: 'USA', intensity: 89, label: 'Sovereign Wealth Equity Anchor', summary: 'NBIM holds ~1.5% of global equities with massive US tech/market stakes.' },
      { iso: 'SWE', intensity: 87, label: 'Nordic Integrated Market', summary: 'Deep cross-border industrial, retail, and electricity grid integration.' },
    ],
    security: [
      { iso: 'USA', intensity: 92, label: 'Arctic & NATO Northern Flank', summary: 'High-North radar, F-35 Arctic patrols, and subsea cable defense.' },
      { iso: 'GBR', intensity: 90, label: 'North Sea Subsea Infrastructure', summary: 'Joint patrols safeguarding European gas pipelines and data cables.' },
      { iso: 'SWE', intensity: 88, label: 'Unified Nordic NATO Airspace', summary: 'Integrated Nordic air defense command and Arctic deterrence.' },
      { iso: 'FIN', intensity: 86, label: 'Nordic High-North Deterrence', summary: 'Coordinated Arctic ground/air readiness across the Kola flank.' },
    ],
    techResource: [
      { iso: 'DEU', intensity: 96, label: 'Europe’s #1 Natural Gas Lifeline', summary: 'Replaced Russian pipeline gas as Europe’s indispensable energy anchor.' },
      { iso: 'GBR', intensity: 94, label: 'Gas, Hydro Interconnectors & Offshore', summary: 'Langeled pipeline and North Sea Link green hydro balancing.' },
      { iso: 'FRA', intensity: 89, label: 'Pipeline Gas & Seafood Security', summary: 'Direct subsea gas pipelines and major Atlantic aquaculture exports.' },
      { iso: 'POL', intensity: 88, label: 'Baltic Pipe Energy Independence', summary: 'Baltic Pipe delivers Norwegian gas directly into Central Europe.' },
    ],
    cultural: [
      { iso: 'SWE', intensity: 88, label: 'Nordic Media, Sports & Design', summary: 'Shared Scandinavian cultural space, winter sports, and music.' },
      { iso: 'USA', intensity: 85, label: 'Nobel Peace Prize & Climate Voice', summary: 'Global peace-mediation prestige, literature, and clean-mobility model.' },
      { iso: 'GBR', intensity: 84, label: 'Nordic Noir, Seafood & Football', summary: 'Global culinary seafood brand, Premier League stars, and arts.' },
      { iso: 'DEU', intensity: 82, label: 'Fjord Tourism & Green Model', summary: 'High-value nature tourism and global benchmark for EV transition.' },
    ],
  },
  QAT: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Ranks among the world’s top LNG exporters, operates a mega-hub global airline (Qatar Airways), and exerts outsized mediation, media, and sports diplomacy.',
    economic: [
      { iso: 'CHN', intensity: 92, label: '27-Year Mega LNG Supply Pacts', summary: 'Long-term North Field LNG contracts anchoring Asian energy security.' },
      { iso: 'IND', intensity: 90, label: 'Top LNG Supplier & Remittances', summary: 'Supplies over 40% of India’s LNG imports plus large Indian workforce.' },
      { iso: 'GBR', intensity: 88, label: 'QIA Real Estate, Finance & LNG', summary: 'Major sovereign wealth investments in London finance, retail, and energy.' },
      { iso: 'KOR', intensity: 86, label: 'LNG Carriers & Energy Lifeline', summary: 'Major LNG buyer and premier builder of Qatar’s massive carrier fleet.' },
    ],
    security: [
      { iso: 'USA', intensity: 93, label: 'Al Udeid CENTCOM Forward HQ', summary: 'Hosts largest US air base in the Middle East and Major Non-NATO Ally.' },
      { iso: 'TUR', intensity: 86, label: 'Strategic Defense & Joint Base', summary: 'Hosts Turkish joint military facility and close defense cooperation.' },
      { iso: 'GBR', intensity: 84, label: 'Joint Typhoon & Hawk Squadrons', summary: 'Uniquely integrated UK–Qatar joint fighter and training squadrons.' },
      { iso: 'FRA', intensity: 82, label: 'Rafale Fleet & Security Ties', summary: 'Major Rafale fighter customer and joint regional security dialogues.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 94, label: 'North Field LNG Expansion', summary: 'Multi-decade LNG supply and equity stakes in mega-liquefaction trains.' },
      { iso: 'IND', intensity: 92, label: 'South Asian LNG Backbone', summary: 'Indispensable LNG fuel powering Indian fertilizers, power, and city gas.' },
      { iso: 'DEU', intensity: 89, label: 'European Post-2022 LNG Bridge', summary: 'Long-term 15-year LNG supply contracts supporting European energy grids.' },
      { iso: 'ITA', intensity: 87, label: 'Adriatic LNG Terminal Lifeline', summary: 'Key LNG supplier into Italy’s offshore Adriatic regasification hub.' },
    ],
    cultural: [
      { iso: 'GBR', intensity: 89, label: 'Aviation, Sports & Education', summary: 'Qatar Airways connectivity, museum architecture, and global events.' },
      { iso: 'FRA', intensity: 88, label: 'PSG Sports & Cultural Diplomacy', summary: 'High-visibility football, luxury hospitality, and art patronage.' },
      { iso: 'EGY', intensity: 86, label: 'Al Jazeera Media & Mediation', summary: 'Pan-Arab broadcasting reach, diplomatic mediation, and diaspora.' },
      { iso: 'USA', intensity: 84, label: 'Education City & Mediation Hub', summary: 'Hosts top US university campuses and high-stakes conflict mediation.' },
    ],
  },
  SWE: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Generates disproportionate global impact via telecom (Ericsson), defense aerospace (Saab), green steel, Nobel Prize prestige, and global pop music & gaming.',
    economic: [
      { iso: 'DEU', intensity: 90, label: 'Baltic Industrial & Tech Corridor', summary: 'Top export market for Swedish machinery, vehicles, and green steel.' },
      { iso: 'NOR', intensity: 89, label: 'Nordic Trade & Grid Integration', summary: 'Largest export destination for Swedish services, food, and industry.' },
      { iso: 'USA', intensity: 88, label: 'Tech, Pharma & Telecom Exports', summary: 'Major market for Spotify, Ericsson 5G, Volvo, and biotech.' },
      { iso: 'FIN', intensity: 86, label: 'Gulf of Bothnia Industrial Pair', summary: 'Tightly intertwined forestry, steel, banking, and maritime trade.' },
    ],
    security: [
      { iso: 'FIN', intensity: 93, label: 'Nordic NATO Baltic Deterrence', summary: 'Unified Nordic defense posture controlling Gotland and the Baltic Sea.' },
      { iso: 'USA', intensity: 89, label: 'NATO DCA & Subsea Defense', summary: 'Defense Cooperation Agreement and advanced Arctic/Baltic intel.' },
      { iso: 'BRA', intensity: 85, label: 'Gripen Fighter Tech Partnership', summary: 'Flagship aerospace export and co-production program in Latin America.' },
      { iso: 'UKR', intensity: 84, label: 'CV90 Armor & Archer Artillery', summary: 'Major supplier of advanced Swedish armored vehicles and airborne radar.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 91, label: 'Ericsson 5G & Cloud Audio Tech', summary: 'Core Western 5G network equipment and global streaming technology.' },
      { iso: 'DEU', intensity: 88, label: 'Iron Ore, Green Steel & Clean Grid', summary: 'Europe’s largest iron ore producer pioneering fossil-free steel.' },
      { iso: 'IND', intensity: 85, label: '5G Telecom Rollout Backbone', summary: 'Key 5G radio access network supplier across India’s nationwide rollout.' },
      { iso: 'GBR', intensity: 83, label: 'Biopharma (AstraZeneca) & FinTech', summary: 'Anglo-Swedish pharmaceutical research and Klarna/Spotify digital reach.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 93, label: 'Pop Songwriting, Spotify & Gaming', summary: 'World’s #1 per-capita pop music exporter, Minecraft, IKEA, and Nobel prestige.' },
      { iso: 'GBR', intensity: 89, label: 'Music, Design & Retail Iconography', summary: 'Pervasive IKEA design, Scandinavian fashion, and pop culture.' },
      { iso: 'DEU', intensity: 87, label: 'Literature, Design & Nature Travel', summary: 'Strong affinity for Swedish lifestyle, design, cinema, and tourism.' },
      { iso: 'NOR', intensity: 86, label: 'Shared Nordic Cultural Sphere', summary: 'Seamless music, TV, comedy, and cross-border cultural exchange.' },
    ],
  },
  POL: {
    sphere: 'Strategic Regional Anchor',
    sphereSummary:
      'Stands as Central Europe’s fastest-scaling industrial hub, NATO’s premier conventional eastern-flank military anchor, and logistics lifeline for Ukraine.',
    economic: [
      { iso: 'DEU', intensity: 95, label: 'Central European Factory Engine', summary: 'Indispensable manufacturing, EV battery, and logistics partner for Germany.' },
      { iso: 'CZE', intensity: 86, label: 'Visegrád Industrial Corridor', summary: 'Tightly linked automotive, coal/power, and consumer-goods trade.' },
      { iso: 'FRA', intensity: 84, label: 'EU Single-Market Supply Hub', summary: 'Major industrial component, aerospace, and agri-food trade partner.' },
      { iso: 'GBR', intensity: 83, label: 'Services, Food & Diaspora Trade', summary: 'High bilateral trade in manufactured goods, logistics, and tech talent.' },
    ],
    security: [
      { iso: 'USA', intensity: 93, label: 'NATO Eastern Flank Pillar', summary: 'Hosts V Corps forward HQ, Aegis Ashore, Abrams, F-35, and Apache fleets.' },
      { iso: 'UKR', intensity: 92, label: 'Rzeszów Strategic Logistics Hub', summary: 'Indispensable overland defense, rail, and humanitarian lifeline.' },
      { iso: 'KOR', intensity: 90, label: 'K2/K9/FA-50 Defense Co-Production', summary: 'Europe’s largest defense modernization partnership with South Korea.' },
      { iso: 'DEU', intensity: 87, label: 'NATO Central European Shield', summary: 'Integrated eastern-flank defense logistics and air policing.' },
    ],
    techResource: [
      { iso: 'DEU', intensity: 91, label: 'Europe’s #1 EV Battery Export Hub', summary: 'Wrocław gigafactories supply a huge share of European EV battery cells.' },
      { iso: 'USA', intensity: 86, label: 'LNG Terminal & First Nuclear Plant', summary: 'Westinghouse nuclear power buildout and Świnoujście LNG imports.' },
      { iso: 'NOR', intensity: 85, label: 'Baltic Pipe Gas & Offshore Wind', summary: 'Direct North Sea gas pipeline and Baltic offshore wind expansion.' },
      { iso: 'GBR', intensity: 83, label: 'Gaming Studios & IT Engineering', summary: 'CD Projekt Red gaming IP and major European software engineering hub.' },
    ],
    cultural: [
      { iso: 'GBR', intensity: 88, label: 'Large Diaspora & Culinary Ties', summary: 'One of the UK’s largest communities shaping trade, music, and travel.' },
      { iso: 'USA', intensity: 87, label: '10M+ Polish-American Heritage & Games', summary: 'The Witcher/Cyberpunk global gaming IP and historic diaspora.' },
      { iso: 'UKR', intensity: 86, label: 'Deep Humanitarian & Cultural Bond', summary: 'Hosted millions of Ukrainian neighbors with close cultural/civic ties.' },
      { iso: 'DEU', intensity: 84, label: 'Cross-Border Arts & Academic Ties', summary: 'Dense border-region cultural, musical, and university exchanges.' },
    ],
  },
  VNM: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Has emerged as Asia’s premier China+1 electronics, smartphone, and apparel manufacturing powerhouse with free-trade links across both Washington and Beijing.',
    economic: [
      { iso: 'USA', intensity: 94, label: 'Premier China+1 Export Hub', summary: 'Top export destination for Vietnamese electronics, furniture, and footwear.' },
      { iso: 'CHN', intensity: 92, label: 'Upstream Industrial Input Chain', summary: 'Deep cross-border flow of components, machinery, and agricultural exports.' },
      { iso: 'KOR', intensity: 91, label: 'Samsung & LG Global Assembly Base', summary: 'Produces a huge share of global Samsung smartphones and displays.' },
      { iso: 'JPN', intensity: 86, label: 'Industrial FDI & ODA Partner', summary: 'Major Japanese manufacturing, retail, and urban metro investment.' },
    ],
    security: [
      { iso: 'USA', intensity: 86, label: 'Comprehensive Strategic Partnership', summary: 'Coast guard cutters, maritime domain awareness, and South China Sea ties.' },
      { iso: 'IND', intensity: 84, label: 'Indo-Pacific Maritime & Missile Link', summary: 'Naval vessel transfers, training, and shared maritime stability interests.' },
      { iso: 'JPN', intensity: 83, label: 'Maritime Security & Patrol Craft', summary: 'Defense equipment transfer and coast-guard capacity building.' },
      { iso: 'RUS', intensity: 81, label: 'Legacy Naval & Air Defense Fleet', summary: 'Historic supplier of Kilo submarines, Su-30 jets, and maintenance.' },
    ],
    techResource: [
      { iso: 'KOR', intensity: 92, label: 'Smartphones & Chip Packaging', summary: 'Global hub for mobile device assembly, displays, and PCB manufacturing.' },
      { iso: 'USA', intensity: 90, label: 'Apple, Intel & Rare-Earth Potential', summary: 'Intel’s largest chip assembly-test plant and growing Apple supply base.' },
      { iso: 'DEU', intensity: 84, label: 'EU–Vietnam FTA Industrial Goods', summary: 'Tariff-free European gateway for electronics, coffee, and textiles.' },
      { iso: 'SGP', intensity: 83, label: 'VSIP Parks & Offshore Wind Cable', summary: 'Industrial tech parks and planned subsea clean-electricity exports.' },
    ],
    cultural: [
      { iso: 'USA', intensity: 88, label: '2.2M+ Diaspora & Global Cuisine', summary: 'Pho, banh mi, coffee culture, and booming US-Vietnam heritage travel.' },
      { iso: 'KOR', intensity: 87, label: 'Tourism, Sports & Youth Exchange', summary: 'Top ASEAN destination for Korean travelers and strong cultural affinity.' },
      { iso: 'FRA', intensity: 84, label: 'Historic Architecture & Gastronomy', summary: 'Deep culinary fusion, Francophone ties, and heritage tourism.' },
      { iso: 'AUS', intensity: 83, label: 'Vibrant Diaspora & Education Link', summary: 'Large Vietnamese-Australian community and strong student flows.' },
    ],
  },
  IRN: {
    sphere: 'Regional Hegemon',
    sphereSummary:
      'Commands the northern shore of the Strait of Hormuz, holds vast natural gas and crude oil reserves, and projects asymmetrical security and cultural influence across West Asia.',
    economic: [
      { iso: 'CHN', intensity: 91, label: 'Primary Crude Oil & Trade Lifeline', summary: 'Destination for the majority of Iranian seaborne crude exports.' },
      { iso: 'ARE', intensity: 86, label: 'Gulf Re-Export & Maritime Trade', summary: 'Key regional commercial and transshipment hub across the Gulf.' },
      { iso: 'IRQ', intensity: 85, label: 'Cross-Border Power, Gas & Goods', summary: 'Supplies natural gas, electricity, and consumer goods to Iraq.' },
      { iso: 'TUR', intensity: 82, label: 'Pipeline Gas & Overland Transit', summary: 'Direct natural gas pipeline and overland freight corridor.' },
    ],
    security: [
      { iso: 'RUS', intensity: 88, label: 'Defense Aerospace & Caspian Axis', summary: 'Expanded military-technical cooperation and strategic alignment.' },
      { iso: 'IRQ', intensity: 86, label: 'Levant–Mesopotamia Security Reach', summary: 'Deep border security and political-security influence across Iraq.' },
      { iso: 'SYR', intensity: 85, label: 'Strategic Levant Corridor', summary: 'Long-standing security presence and overland strategic depth.' },
      { iso: 'CHN', intensity: 81, label: 'Joint Maritime Drills & SCO', summary: 'Trilateral Gulf of Oman naval drills and SCO membership.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 92, label: 'Crude Oil & Petrochemical Supply', summary: 'Major supplier of crude feedstock and petrochemicals.' },
      { iso: 'IRQ', intensity: 88, label: 'Natural Gas & Electricity Grid', summary: 'Supplies critical power-generation gas across central and southern Iraq.' },
      { iso: 'TUR', intensity: 85, label: 'Pipeline Gas & Petrochemicals', summary: 'Long-term Tabriz–Ankara natural gas pipeline corridor.' },
      { iso: 'IND', intensity: 83, label: 'Chabahar Port Connectivity', summary: 'Strategic Indian Ocean port gateway bypassing landlocked bottlenecks.' },
    ],
    cultural: [
      { iso: 'IRQ', intensity: 89, label: 'Pilgrimage & Historic Cultural Tie', summary: 'Millions of annual religious pilgrims and shared historical heritage.' },
      { iso: 'TUR', intensity: 85, label: 'Persian Heritage & Regional Tourism', summary: 'High outbound leisure travel and deep poetic/culinary history.' },
      { iso: 'USA', intensity: 82, label: 'Diaspora, Cinema & Science Talent', summary: 'Acclaimed Iranian cinema, Persian cuisine, and accomplished diaspora.' },
      { iso: 'TJK', intensity: 81, label: 'Shared Persian Language & Nowruz', summary: 'Deep linguistic, literary, and cultural kinship across Central Asia.' },
    ],
  },
  ZAF: {
    sphere: 'Regional Hegemon',
    sphereSummary:
      'Anchors Southern Africa’s most industrialized financial, mining, and logistics economy while supplying the world’s platinum group metals and BRICS+ African diplomacy.',
    economic: [
      { iso: 'CHN', intensity: 90, label: 'Minerals, Iron & BRICS+ Anchor', summary: 'Largest trading partner for manganese, iron ore, and chromium.' },
      { iso: 'DEU', intensity: 87, label: 'Auto Export & Industrial Base', summary: 'Major Southern Hemisphere export hub for German automakers.' },
      { iso: 'USA', intensity: 85, label: 'Precious Metals & AGOA Trade', summary: 'Key export market for platinum, autos, and agricultural products.' },
      { iso: 'BWA', intensity: 84, label: 'SACU Customs & Logistics Hub', summary: 'Dominant regional rail, port, retail, and banking backbone.' },
      { iso: 'NAM', intensity: 83, label: 'Southern African Trade & Rand', summary: 'Deeply integrated Common Monetary Area and supply network.' },
    ],
    security: [
      { iso: 'MOZ', intensity: 85, label: 'SADC Regional Peacekeeping', summary: 'Regional stabilization deployments and Southern African maritime patrols.' },
      { iso: 'COD', intensity: 84, label: 'AU / SADC Peacekeeping Force', summary: 'Major troop contributor to Central and Southern African missions.' },
      { iso: 'IND', intensity: 80, label: 'IBSAMAR Maritime Cooperation', summary: 'Joint Indian Ocean–South Atlantic naval exercises with India and Brazil.' },
      { iso: 'BRA', intensity: 79, label: 'South Atlantic Strategic Dialogue', summary: 'Shared maritime security cooperation across the South Atlantic.' },
    ],
    techResource: [
      { iso: 'DEU', intensity: 92, label: 'World’s #1 Platinum & Catalytic Metals', summary: 'Supplies >70% of global platinum essential for hydrogen fuel cells & autos.' },
      { iso: 'CHN', intensity: 90, label: 'Manganese, Chrome & Iron Ore', summary: 'Indispensable alloy minerals powering global steel and battery chains.' },
      { iso: 'JPN', intensity: 87, label: 'PGM Metals & Hydrogen Catalysts', summary: 'Vital platinum-group metals for Japanese auto and fuel-cell tech.' },
      { iso: 'USA', intensity: 85, label: 'Critical Minerals & SKA Astronomy', summary: 'Strategic minerals plus co-host of the Square Kilometre Array telescope.' },
    ],
    cultural: [
      { iso: 'GBR', intensity: 89, label: 'Rugby, Cricket, Wine & Diaspora', summary: 'Strong sporting, literary, tourism, and diaspora links.' },
      { iso: 'USA', intensity: 86, label: 'Amapiano Music, Comedy & Safari', summary: 'Surging global Amapiano music, wildlife tourism, and diplomatic voice.' },
      { iso: 'NGA', intensity: 84, label: 'Pan-African Music & Media Axis', summary: 'Cross-continental collaboration in music, TV, and fintech culture.' },
      { iso: 'AUS', intensity: 82, label: 'Southern Hemisphere Sports & Travel', summary: 'Rugby/cricket rivalries and substantial diaspora communities.' },
    ],
  },
  NGA: {
    sphere: 'Regional Hegemon',
    sphereSummary:
      'Stands as Africa’s most populous nation, West Africa’s energy and fintech engine, and a global cultural juggernaut through Afrobeats and Nollywood cinema.',
    economic: [
      { iso: 'IND', intensity: 89, label: 'Crude Oil, Pharma & Trade Axis', summary: 'Major crude export destination and industrial/pharma trade partner.' },
      { iso: 'ESP', intensity: 86, label: 'Atlantic LNG & Crude Corridor', summary: 'Top European buyer of Nigerian LNG and light sweet crude.' },
      { iso: 'NLD', intensity: 85, label: 'European Oil & Agri Gateway', summary: 'Major crude refining, cocoa, and maritime logistics trade.' },
      { iso: 'USA', intensity: 84, label: 'FinTech Capital & Energy Trade', summary: 'Top venture-capital source for Lagos fintech unicorns and oil exports.' },
      { iso: 'GHA', intensity: 83, label: 'ECOWAS Trade & Gas Pipeline', summary: 'West African Gas Pipeline, banking expansion, and regional commerce.' },
    ],
    security: [
      { iso: 'GHA', intensity: 85, label: 'ECOWAS & Gulf of Guinea Security', summary: 'Leads West African regional peacekeeping and maritime anti-piracy.' },
      { iso: 'CMR', intensity: 83, label: 'Lake Chad Multinational Task Force', summary: 'Joint counter-insurgency and Gulf of Guinea maritime security.' },
      { iso: 'USA', intensity: 82, label: 'Defense Aviation & Maritime Drills', summary: 'Super Tucano fleet and Obangame Express Gulf of Guinea exercises.' },
      { iso: 'GBR', intensity: 80, label: 'Security Training & Intel Cooperation', summary: 'Long-standing military academy exchanges and counter-terror ties.' },
    ],
    techResource: [
      { iso: 'ESP', intensity: 90, label: 'Atlantic LNG & Light Crude', summary: 'Vital non-Russian LNG and sweet crude supplier to Southern Europe.' },
      { iso: 'IND', intensity: 88, label: 'Dangote Refinery & Crude Supply', summary: 'Africa’s largest refinery reshaping regional fuel and crude flows.' },
      { iso: 'GHA', intensity: 86, label: 'West African Gas & FinTech Rails', summary: 'Supplies pipeline gas and pan-African payment systems (Flutterwave/Paystack).' },
      { iso: 'USA', intensity: 84, label: 'African Tech Startup Powerhouse', summary: 'Lagos “Yabacon Valley” attracting global fintech and software capital.' },
    ],
    cultural: [
      { iso: 'GBR', intensity: 94, label: 'Afrobeats, Diaspora & Literature', summary: 'Sold-out London arenas, Booker-winning authors, and thriving diaspora.' },
      { iso: 'USA', intensity: 92, label: 'Global Afrobeats & Nollywood Reach', summary: 'Grammy-winning Afrobeats icons, streaming cinema, and high-achieving diaspora.' },
      { iso: 'GHA', intensity: 90, label: 'West African Music & Film Axis', summary: 'Vibrant shared pop culture, Nollywood reach, and festive travel.' },
      { iso: 'ZAF', intensity: 87, label: 'Continental Music & Broadcasting', summary: 'Afrobeats–Amapiano fusion and pan-African television reach.' },
    ],
  },
  EGY: {
    sphere: 'Strategic Regional Anchor',
    sphereSummary:
      'Controls the Suez Canal carrying ~12% of global seaborne trade while anchoring Arab diplomatic leadership, cinema, literature, and Eastern Mediterranean energy transit.',
    economic: [
      { iso: 'SAU', intensity: 90, label: 'Red Sea Capital, Trade & Remittances', summary: 'Top Gulf investor, trade partner, and host of a massive Egyptian diaspora.' },
      { iso: 'ARE', intensity: 89, label: 'Ras El-Hekma & Port Investments', summary: 'Multi-billion urban, port, and clean-energy investment corridor.' },
      { iso: 'ITA', intensity: 86, label: 'Mediterranean Trade & LNG Hub', summary: 'Top EU trade partner for textiles, fertilizers, and offshore gas.' },
      { iso: 'USA', intensity: 85, label: 'QIZ Textiles, Wheat & Suez Trade', summary: 'Major industrial-zone apparel exporter and strategic trade partner.' },
    ],
    security: [
      { iso: 'USA', intensity: 90, label: 'Bright Star Drills & Suez Security', summary: 'Strategic military partnership safeguarding Suez Canal transit.' },
      { iso: 'SAU', intensity: 87, label: 'Red Sea & Arab Security Core', summary: 'Joint naval exercises and Red Sea maritime security coordination.' },
      { iso: 'FRA', intensity: 85, label: 'Rafale & Mistral Naval Fleet', summary: 'Major Mediterranean defense partner operating Rafales and Mistral carriers.' },
      { iso: 'JOR', intensity: 83, label: 'Levant Diplomatic & Border Stability', summary: 'Close regional crisis mediation and tri-lateral security dialogue.' },
    ],
    techResource: [
      { iso: 'DEU', intensity: 91, label: 'Suez Canal & Green Hydrogen Hub', summary: 'Critical Europe–Asia shipping lifeline and Suez green-ammonia projects.' },
      { iso: 'ITA', intensity: 89, label: 'Eastern Med LNG Liquefaction', summary: 'Idku & Damietta LNG plants exporting Mediterranean gas to Europe.' },
      { iso: 'CHN', intensity: 87, label: 'Suez Maritime & Subsea Cable Hub', summary: 'Carries ~17+ intercontinental subsea fiber cables between Europe & Asia.' },
      { iso: 'SAU', intensity: 85, label: 'Red Sea Power Grid Interconnector', summary: '3 GW cross-border electricity link uniting Arab and African grids.' },
    ],
    cultural: [
      { iso: 'SAU', intensity: 92, label: 'Arab Cinema, Music & Al-Azhar', summary: 'Historic “Hollywood of the Middle East”, Arab pop music, and scholarship.' },
      { iso: 'ARE', intensity: 88, label: 'Pan-Arab Media & Talent Bridge', summary: 'Egyptian writers, actors, and musicians shaping Gulf media.' },
      { iso: 'DEU', intensity: 85, label: 'Pharaonic Heritage & Red Sea Travel', summary: 'Iconic pyramids, Grand Egyptian Museum, and huge European tourism.' },
      { iso: 'USA', intensity: 83, label: 'Global Heritage & Archaeology', summary: 'Timeless global fascination with ancient Egyptian civilization.' },
    ],
  },
  UKR: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Stands as a vital global breadbasket for grain and sunflower oil, a pioneer of rapid defense-drone innovation, and the fulcrum of European security architecture.',
    economic: [
      { iso: 'POL', intensity: 92, label: 'EU Overland Trade & Rail Spine', summary: 'Primary western trade, freight rail, and reconstruction gateway.' },
      { iso: 'DEU', intensity: 87, label: 'EU Industrial & Reconstruction Axis', summary: 'Major European trade, energy-grid, and industrial recovery partner.' },
      { iso: 'CHN', intensity: 85, label: 'Black Sea Corn & Barley Corridor', summary: 'Major buyer of Ukrainian grain and agricultural exports.' },
      { iso: 'ESP', intensity: 84, label: 'Mediterranean Grain Export Hub', summary: 'Top European destination for Ukrainian corn and sunflower oil.' },
    ],
    security: [
      { iso: 'USA', intensity: 94, label: 'Strategic Deterrence & Intel', summary: 'Key security partner shaping modern air defense and precision warfare.' },
      { iso: 'POL', intensity: 92, label: 'Frontline Logistics & NATO Border', summary: 'Indispensable supply corridor and shared European security shield.' },
      { iso: 'GBR', intensity: 90, label: '100-Year Security & Naval Drones', summary: 'Close intelligence, training, and Black Sea maritime deterrence.' },
      { iso: 'DEU', intensity: 88, label: 'European Air Defense & Armor', summary: 'Key partner in integrated air defense and European defense production.' },
    ],
    techResource: [
      { iso: 'EGY', intensity: 91, label: 'Global Wheat & Food Security', summary: 'Critical supplier of Black Sea wheat stabilizing MENA food prices.' },
      { iso: 'ESP', intensity: 88, label: 'World’s #1 Sunflower Oil & Corn', summary: 'Supplies vast share of European vegetable oil and animal-feed grain.' },
      { iso: 'USA', intensity: 87, label: 'Drone Warfare & IT Engineering', summary: 'Reshaping autonomous UAV innovation plus resilient software exports.' },
      { iso: 'IND', intensity: 85, label: 'Edible Oil & Fertilizer Corridors', summary: 'Major supplier of sunflower oil to South Asian consumers.' },
    ],
    cultural: [
      { iso: 'POL', intensity: 90, label: 'Cross-Border Solidarity & Diaspora', summary: 'Deep civic, artistic, and community links across Central Europe.' },
      { iso: 'DEU', intensity: 87, label: 'European Cultural & Civic Visibility', summary: 'Large diaspora community, classical music, and European solidarity.' },
      { iso: 'CAN', intensity: 86, label: '1.3M+ Historic Diaspora Heritage', summary: 'Deep cultural, literary, and political kinship across Canada.' },
      { iso: 'USA', intensity: 84, label: 'Global Democratic Resilience Symbol', summary: 'High global media, sporting (boxing/football), and cultural visibility.' },
    ],
  },
  PAK: {
    sphere: 'Strategic Regional Anchor',
    sphereSummary:
      'Combines nuclear deterrence and a 240M+ population at the crossroads of South Asia, Central Asia, and the Arabian Sea with deep Gulf diaspora and China CPEC ties.',
    economic: [
      { iso: 'CHN', intensity: 93, label: 'CPEC Corridor & Energy Infra', summary: 'Flagship Belt & Road highway, power, and Gwadar Port corridor.' },
      { iso: 'USA', intensity: 88, label: 'Top Textile & IT Export Market', summary: 'Largest single export destination for Pakistani apparel and software.' },
      { iso: 'SAU', intensity: 87, label: 'Remittances, Oil & Capital', summary: 'Top source of worker remittances, deferred oil facilities, and SIFC deals.' },
      { iso: 'ARE', intensity: 86, label: 'Gulf Trade & Port Investment', summary: 'Major banking, aviation, port-terminal, and remittance partner.' },
    ],
    security: [
      { iso: 'CHN', intensity: 93, label: 'JF-17 Co-Production & Naval', summary: 'Deepest bilateral defense-industrial partnership including fighters and subs.' },
      { iso: 'SAU', intensity: 87, label: 'Gulf Strategic Defense Backing', summary: 'Long-standing military training, advisory, and joint security exercises.' },
      { iso: 'TUR', intensity: 85, label: 'MILGEM Corvettes & Defense Tech', summary: 'Joint naval shipbuilding, drone platforms, and trilateral drills.' },
      { iso: 'USA', intensity: 81, label: 'F-16 Fleet & Regional Counter-Terror', summary: 'Historic security ties and regional maritime task-force participation.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 86, label: 'Fast-Growing IT & Freelance Hub', summary: 'Top global freelance software workforce and US-bound IT services.' },
      { iso: 'CHN', intensity: 85, label: 'Copper/Gold Mining & Solar Boom', summary: 'Reko Diq mineral potential and rapid distributed solar adoption.' },
      { iso: 'GBR', intensity: 83, label: 'Textiles, Rice & Digital Services', summary: 'Major Basmati rice, surgical instruments, and remote engineering exports.' },
      { iso: 'ARE', intensity: 82, label: 'Agri-Food & Tech Outsourcing', summary: 'Gulf food-security exports and expanding Dubai-linked tech startups.' },
    ],
    cultural: [
      { iso: 'GBR', intensity: 92, label: '1.6M+ Diaspora, Cricket & Cuisine', summary: 'Deep cultural, culinary, cricket, and civic footprint across Britain.' },
      { iso: 'SAU', intensity: 90, label: '2.5M+ Workforce & Religious Link', summary: 'Massive diaspora, pilgrimage travel, and cultural ties.' },
      { iso: 'ARE', intensity: 88, label: 'Cricket Hub & Expat Community', summary: 'Frequent international cricket host and vibrant diaspora.' },
      { iso: 'USA', intensity: 84, label: 'Diaspora, Music (Coke Studio) & Food', summary: 'Global Sufi/pop music streaming, medical diaspora, and cuisine.' },
    ],
  },
  ARG: {
    sphere: 'Resource Anchor',
    sphereSummary:
      'Ranks among the world’s top agricultural exporters and Lithium Triangle powers, paired with unmatched global football iconography and Latin American cultural reach.',
    economic: [
      { iso: 'BRA', intensity: 92, label: 'Mercosur Automotive & Grain Axis', summary: 'Largest trading partner in vehicles, wheat, and industrial components.' },
      { iso: 'CHN', intensity: 88, label: 'Soy, Beef & Lithium Corridor', summary: 'Major buyer of Argentine beef, soybeans, and lithium brine projects.' },
      { iso: 'USA', intensity: 86, label: 'Energy, Lithium & Tech Services', summary: 'Top destination for Vaca Muerta shale capital and software exports.' },
      { iso: 'CHL', intensity: 84, label: 'Andean Gas & Pacific Corridor', summary: 'Cross-Andes natural gas pipelines and Pacific port access.' },
    ],
    security: [
      { iso: 'BRA', intensity: 86, label: 'South Atlantic & ABACC Trust', summary: 'Joint nuclear transparency pact and regional naval exercises.' },
      { iso: 'USA', intensity: 83, label: 'Major Non-NATO Ally & F-16 Fleet', summary: 'Air force modernization and South Atlantic maritime security.' },
      { iso: 'CHL', intensity: 82, label: 'Cruz del Sur Joint Peacekeeping', summary: 'Bi-national combined peacekeeping force and Antarctic logistics.' },
      { iso: 'DNK', intensity: 79, label: 'F-16 Defense Modernization Link', summary: 'Landmark NATO-standard fighter acquisition program.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 91, label: 'Lithium Triangle & Soy/Beef', summary: 'World’s #1 soybean meal/oil exporter and booming lithium producer.' },
      { iso: 'USA', intensity: 89, label: 'Vaca Muerta Shale & MercadoLibre', summary: 'Massive shale gas/oil reserves and Latin America’s top tech unicorns.' },
      { iso: 'IND', intensity: 87, label: 'Soybean Oil & Lithium Partner', summary: 'Top supplier of edible soybean oil to India plus lithium exploration.' },
      { iso: 'CHL', intensity: 85, label: 'Andean Shale Gas & Nuclear Tech', summary: 'INVAP research reactor exports and Vaca Muerta gas pipelines.' },
    ],
    cultural: [
      { iso: 'ESP', intensity: 93, label: 'Football, Cinema & Literature', summary: 'Global football prestige, cinema, tango, and large diaspora.' },
      { iso: 'ITA', intensity: 90, label: 'Shared Ancestry & Sporting Icons', summary: 'Deep historic migration, gastronomy, and football stardom.' },
      { iso: 'BRA', intensity: 88, label: 'South American Tourism & Sports', summary: 'Iconic football culture, Patagonia tourism, and music exchange.' },
      { iso: 'USA', intensity: 87, label: 'Messi Effect, Wine & Patagonia', summary: 'Global sports leadership, Malbec wine brand, and adventure travel.' },
    ],
  },
  THA: {
    sphere: 'Cultural & Diplomatic Hub',
    sphereSummary:
      'Stands as Southeast Asia’s automotive and medical-tourism powerhouse, radiating global culinary prestige and welcoming tens of millions of travelers annually.',
    economic: [
      { iso: 'USA', intensity: 90, label: 'Electronics, Rubber & Auto Parts', summary: 'Largest export market for Thai computer drives, tires, and food.' },
      { iso: 'CHN', intensity: 89, label: 'EV Hub, Tropical Fruit & Tourism', summary: 'Leading EV assembly destination and top source of inbound visitors.' },
      { iso: 'JPN', intensity: 88, label: 'Detroit of Southeast Asia', summary: 'Decades-deep Japanese auto and electronics manufacturing backbone.' },
      { iso: 'MYS', intensity: 84, label: 'ASEAN Cross-Border Trade Spine', summary: 'Integrated border electronics, rubber, and rail-freight corridor.' },
    ],
    security: [
      { iso: 'USA', intensity: 89, label: 'Cobra Gold & Treaty Ally', summary: 'Hosts Asia’s largest multinational military exercise (Cobra Gold).' },
      { iso: 'SGP', intensity: 83, label: 'ASEAN Air & Maritime Drills', summary: 'Close air-force training and regional maritime security ties.' },
      { iso: 'JPN', intensity: 81, label: 'Indo-Pacific Security Cooperation', summary: 'Defense equipment transfer and regional disaster readiness.' },
      { iso: 'CHN', intensity: 80, label: 'Joint Exercises & Naval Procurement', summary: 'Balanced defense diplomacy and regional Mekong security.' },
    ],
    techResource: [
      { iso: 'CHN', intensity: 90, label: 'ASEAN EV Manufacturing Hub', summary: 'Premier Southeast Asian production base for next-gen EVs and batteries.' },
      { iso: 'USA', intensity: 87, label: 'Hard Drives, Agro-Food & Data', summary: 'Global hub for data-storage drives, seafood, rice, and cloud regions.' },
      { iso: 'JPN', intensity: 86, label: 'Hybrid Auto & Industrial Parts', summary: 'Core export base for pickup trucks and automotive components.' },
      { iso: 'IND', intensity: 82, label: 'Food Security & Regional Logistics', summary: 'Major rice, rubber, and processed-food supplier across Asia.' },
    ],
    cultural: [
      { iso: 'CHN', intensity: 92, label: 'Premier Asian Tourism Magnet', summary: 'Bangkok, Phuket, and Thai cuisine rank #1 for outbound Asian travel.' },
      { iso: 'USA', intensity: 90, label: 'Global Thai Cuisine & Muay Thai', summary: 'Ubiquitous culinary gastro-diplomacy, Muay Thai, and wellness resorts.' },
      { iso: 'GBR', intensity: 87, label: 'Long-Haul Tourism & Gastronomy', summary: 'Top long-haul holiday hub, cuisine, and Premier League ownership.' },
      { iso: 'KOR', intensity: 86, label: 'Pop Talent Crossover & Travel', summary: 'Global K-pop Thai stars, beauty/drama crossover, and high tourism.' },
    ],
  },
  MYS: {
    sphere: 'Tech & Trade Hub',
    sphereSummary:
      'Controls ~13% of global semiconductor assembly & testing (Penang), produces vital palm oil and LNG, and bridges ASEAN with the Islamic world.',
    economic: [
      { iso: 'SGP', intensity: 93, label: 'Causeway & Johor Economic Zone', summary: 'Deepest bilateral ASEAN trade, commuter, and financial corridor.' },
      { iso: 'CHN', intensity: 91, label: 'Chips, Palm Oil & East Coast Rail', summary: 'Largest trading partner for semiconductors, petrochemicals, and rail.' },
      { iso: 'USA', intensity: 90, label: 'Penang Chip OSAT & Data Centers', summary: 'Major Intel, AMD, and hyperscale AI data-center investment hub.' },
      { iso: 'JPN', intensity: 85, label: 'Sarawak LNG & Electronics Link', summary: 'Long-term LNG supplier and precision electronics manufacturing partner.' },
    ],
    security: [
      { iso: 'AUS', intensity: 85, label: 'FPDA & Butterworth Air Base', summary: 'Five Power Defence Arrangements and Indo-Pacific maritime patrol.' },
      { iso: 'SGP', intensity: 84, label: 'Malacca Strait & FPDA Security', summary: 'Joint maritime security across the vital Strait of Malacca.' },
      { iso: 'IDN', intensity: 83, label: 'Malacca Patrols & Borneo Border', summary: 'Coordinated regional anti-piracy and ASEAN maritime stability.' },
      { iso: 'USA', intensity: 82, label: 'South China Sea Maritime Awareness', summary: 'Joint naval drills and maritime domain surveillance cooperation.' },
    ],
    techResource: [
      { iso: 'USA', intensity: 93, label: '13% Global Chip Packaging (OSAT)', summary: 'Penang “Silicon Valley of the East” tests/packages chips for US giants.' },
      { iso: 'SGP', intensity: 91, label: 'Johor AI Data-Center Spillover', summary: 'Fastest-growing AI data-center cluster in Southeast Asia.' },
      { iso: 'JPN', intensity: 88, label: 'LNG & Rare-Earth Processing', summary: 'Major LNG exporter and home to the largest non-China rare-earth plant.' },
      { iso: 'IND', intensity: 86, label: 'Edible Palm Oil & Semiconductor Link', summary: 'Critical palm oil supplier and expanding semiconductor talent ties.' },
    ],
    cultural: [
      { iso: 'SGP', intensity: 91, label: 'Shared Heritage, Food & Travel', summary: 'Seamless culinary, cultural, and cross-border lifestyle kinship.' },
      { iso: 'IDN', intensity: 89, label: 'Malay World Media & Tourism', summary: 'Shared linguistic roots, medical tourism, and university exchanges.' },
      { iso: 'CHN', intensity: 86, label: 'Heritage Diaspora & Tourism', summary: 'Large Chinese-Malaysian heritage bridge and booming visa-free travel.' },
      { iso: 'SAU', intensity: 84, label: 'Global Halal & Islamic Finance Hub', summary: 'World leader in halal certification standards and Islamic banking.' },
    ],
  },
};

const REGION_ECONOMIC_ANCHORS: Record<Region, string[]> = {
  Asia: ['CHN', 'USA', 'JPN', 'IND', 'SGP', 'KOR'],
  Europe: ['DEU', 'FRA', 'GBR', 'USA', 'NLD', 'ITA'],
  'North America': ['USA', 'CAN', 'MEX', 'CHN', 'GBR', 'DEU'],
  'South America': ['BRA', 'USA', 'CHN', 'ARG', 'CHL', 'ESP'],
  'Middle East': ['SAU', 'ARE', 'USA', 'CHN', 'IND', 'TUR'],
  Africa: ['ZAF', 'CHN', 'IND', 'FRA', 'USA', 'ARE'],
  Oceania: ['AUS', 'CHN', 'USA', 'JPN', 'NZL', 'SGP'],
};

const REGION_SECURITY_ANCHORS: Record<Region, string[]> = {
  Asia: ['USA', 'IND', 'JPN', 'CHN', 'AUS', 'SGP'],
  Europe: ['USA', 'GBR', 'FRA', 'DEU', 'POL', 'ITA'],
  'North America': ['USA', 'CAN', 'GBR', 'FRA', 'MEX'],
  'South America': ['BRA', 'USA', 'ARG', 'COL', 'CHL'],
  'Middle East': ['USA', 'SAU', 'ARE', 'TUR', 'EGY', 'FRA'],
  Africa: ['ZAF', 'NGA', 'EGY', 'FRA', 'USA', 'MAR'],
  Oceania: ['AUS', 'USA', 'NZL', 'GBR', 'JPN'],
};

const REGION_CULTURAL_ANCHORS: Record<Region, string[]> = {
  Asia: ['JPN', 'KOR', 'IND', 'SGP', 'THA', 'USA'],
  Europe: ['FRA', 'GBR', 'ITA', 'DEU', 'ESP', 'USA'],
  'North America': ['USA', 'CAN', 'MEX', 'GBR', 'ESP'],
  'South America': ['BRA', 'ESP', 'ARG', 'USA', 'MEX'],
  'Middle East': ['ARE', 'SAU', 'EGY', 'TUR', 'GBR'],
  Africa: ['NGA', 'ZAF', 'EGY', 'FRA', 'GBR', 'USA'],
  Oceania: ['AUS', 'NZL', 'GBR', 'USA', 'JPN'],
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function determinePrimarySphere(
  country: ComputedCountry,
  pillarScores: Record<ImpactPillar, number>,
  curatedSphere?: PrimarySphere
): PrimarySphere {
  if (curatedSphere) return curatedSphere;

  const { economic, security, techResource, cultural } = pillarScores;
  const maxPillar = Math.max(economic, security, techResource, cultural);

  if (country.overallStrength >= 72 || (economic >= 82 && security >= 80)) {
    return 'Global Superpower';
  }
  if (
    country.resources.energyIndependence === 'Net Exporter' &&
    (country.resources.oilBillionBarrels >= 10 ||
      country.resources.gasTrillionCubicM >= 1.5 ||
      country.resources.lithiumRareEarthsScore >= 60 ||
      country.resources.uraniumThousandTonnes >= 100)
  ) {
    return 'Resource Anchor';
  }
  if (
    country.spaceTech.isSemiconductorHub ||
    country.spaceTech.aiTechScore >= 72 ||
    (country.trade.exportsBillions >= 180 && country.perCapitaUsd >= 28000)
  ) {
    return 'Tech & Trade Hub';
  }
  if (security >= 68 && country.militaryScore >= 62 && country.gdpBillions >= 350) {
    return 'Regional Hegemon';
  }
  if (
    cultural >= maxPillar - 2 &&
    (country.softPowerScore >= 62 || country.softPowerBreakdown.isCulturalCinemaHub)
  ) {
    return 'Cultural & Diplomatic Hub';
  }
  if (country.overallStrength >= 48 || country.gdpBillions >= 220) {
    return 'Strategic Regional Anchor';
  }
  return 'Emerging Connectivity Partner';
}

function buildDynamicSphereSummary(
  country: ComputedCountry,
  sphere: PrimarySphere
): string {
  const topExport = country.trade.topExports[0] ?? 'regional exports';
  const topResource = country.resources.primaryResources[0];
  switch (sphere) {
    case 'Global Superpower':
      return `Projects systemic global reach across trade, alliance defense, frontier technology, and cultural diplomacy.`;
    case 'Regional Hegemon':
      return `Anchors ${country.region}’s strategic balance through scale in ${topExport.toLowerCase()}, security posture, and regional leadership.`;
    case 'Tech & Trade Hub':
      return `Connects global supply chains through high-value ${topExport.toLowerCase()}, digital innovation, and cross-border commerce.`;
    case 'Resource Anchor':
      return `Supplies critical ${topResource ? topResource.toLowerCase() : topExport.toLowerCase()} feedstocks essential to regional and global energy or industrial stability.`;
    case 'Cultural & Diplomatic Hub':
      return `Extends influence beyond its size via tourism appeal, diaspora links, ${country.softPowerBreakdown.hubLabel ?? 'cultural media'}, and multilateral diplomacy.`;
    case 'Strategic Regional Anchor':
      return `Bridges ${country.region}’s trade corridors, multilateral blocs, and regional security partnerships centered on ${topExport.toLowerCase()}.`;
    default:
      return `Engages global corridors through ${topExport.toLowerCase()}, regional partnerships across ${country.region}, and diaspora/tourism ties.`;
  }
}

export function computeGlobalImpactFootprint(
  country: ComputedCountry,
  allCountries: ComputedCountry[]
): GlobalImpactFootprint {
  const byIso = new Map<string, ComputedCountry>();
  for (const c of allCountries) {
    byIso.set(c.iso3, c);
  }

  const curated = CURATED_FOOTPRINTS[country.iso3];

  // Compute 4 pillar scores (0..100) from real dataset metrics
  const tradeVolume = country.trade.exportsBillions + country.trade.importsBillions;
  const tradeScaleScore = clamp(Math.log10(Math.max(tradeVolume, 1) + 1) * 26.5, 8, 100);
  const economicScore = Math.round(
    clamp(
      tradeScaleScore * 0.52 +
        country.overallStrength * 0.28 +
        country.aviation.connectivityScore * 0.2,
      12,
      99
    )
  );

  const alliances = getCountryAlliances(country.iso3);
  const allianceBonus = clamp(alliances.length * 4.5, 0, 18);
  const nuclearBonus = country.nuclearCapable ? 12 : 0;
  const securityScore = Math.round(
    clamp(
      country.militaryScore * 0.72 + allianceBonus + nuclearBonus,
      10,
      99
    )
  );

  const resourceStrength = clamp(
    (country.resources.oilBillionBarrels > 0 ? Math.log10(country.resources.oilBillionBarrels + 1) * 18 : 0) +
      (country.resources.gasTrillionCubicM > 0 ? Math.log10(country.resources.gasTrillionCubicM + 1) * 22 : 0) +
      country.resources.lithiumRareEarthsScore * 0.48 +
      (country.resources.uraniumThousandTonnes > 0 ? Math.log10(country.resources.uraniumThousandTonnes + 1) * 10 : 0),
    0,
    98
  );
  const techStrength = clamp(
    country.spaceTech.aiTechScore * 0.55 +
      country.spaceTech.semiconductorScore * 0.3 +
      country.spaceTech.cyberCapabilityScore * 0.15,
    10,
    99
  );
  const techResourceScore = Math.round(
    clamp(
      Math.max(techStrength, resourceStrength) * 0.74 +
        Math.min(techStrength, resourceStrength) * 0.26,
      12,
      99
    )
  );

  const culturalScore = Math.round(
    clamp(
      country.softPowerScore * 0.68 +
        country.softPowerBreakdown.tourismAppeal.score * 0.16 +
        country.softPowerBreakdown.cinemaEntertainment.score * 0.16,
      12,
      99
    )
  );

  const pillarScores: Record<ImpactPillar, number> = {
    economic: economicScore,
    security: securityScore,
    techResource: techResourceScore,
    cultural: culturalScore,
  };

  const globalImpactScore = Math.round(
    clamp(
      economicScore * 0.32 +
        securityScore * 0.24 +
        techResourceScore * 0.24 +
        culturalScore * 0.2,
      12,
      99
    )
  );

  const primarySphere = determinePrimarySphere(country, pillarScores, curated?.sphere);
  const sphereSummary =
    curated?.sphereSummary ?? buildDynamicSphereSummary(country, primarySphere);

  // Helper to convert curated seeds or derive clean partner links
  const buildFromSeeds = (
    pillar: ImpactPillar,
    seeds: CuratedLinkSeed[]
  ): ImpactPartnerLink[] => {
    const seen = new Set<string>([country.iso3]);
    const out: ImpactPartnerLink[] = [];
    for (const s of seeds) {
      if (seen.has(s.iso) || !byIso.has(s.iso)) continue;
      seen.add(s.iso);
      out.push({
        partnerIso3: s.iso,
        pillar,
        intensity: clamp(Math.round(s.intensity), 25, 99),
        relationshipLabel: s.label,
        channelSummary: s.summary,
      });
    }
    return out;
  };

  // Same-region high-strength neighbors for fallback discovery
  const regionalPeers = allCountries
    .filter((c) => c.region === country.region && c.iso3 !== country.iso3)
    .sort((a, b) => b.overallStrength - a.overallStrength)
    .map((c) => c.iso3);

  // 1. Economic & Trade Impact links
  const economicLinks: ImpactPartnerLink[] = curated
    ? buildFromSeeds('economic', curated.economic)
    : (() => {
        const candidates = [
          ...country.trade.topPartners,
          ...REGION_ECONOMIC_ANCHORS[country.region],
          ...regionalPeers.slice(0, 4),
          'USA',
          'CHN',
          'DEU',
        ];
        const seen = new Set<string>([country.iso3]);
        const list: ImpactPartnerLink[] = [];
        const topExport = country.trade.topExports[0] ?? 'Merchandise Goods';
        const secondExport = country.trade.topExports[1] ?? 'Services & Industrial Inputs';

        for (const iso of candidates) {
          if (list.length >= 5) break;
          if (seen.has(iso) || !byIso.has(iso)) continue;
          seen.add(iso);
          const partner = byIso.get(iso)!;
          const idx = list.length;
          const baseIntensity = clamp(
            Math.round(
              52 +
                economicScore * 0.38 -
                idx * 6 +
                (country.trade.topPartners.includes(iso) ? 10 : 0)
            ),
            34,
            92
          );
          const isTopPartner = country.trade.topPartners.includes(iso);
          list.push({
            partnerIso3: iso,
            pillar: 'economic',
            intensity: baseIntensity,
            relationshipLabel: isTopPartner
              ? idx === 0
                ? 'Primary Bilateral Trade Partner'
                : 'Core Export & Supply Corridor'
              : `${partner.region} Commercial Gateway`,
            channelSummary: isTopPartner
              ? `Key bilateral flow centered on ${idx % 2 === 0 ? topExport : secondExport} and cross-border investment with ${partner.name}.`
              : `Regional trade and capital bridge linking ${country.name}’s ${topExport.toLowerCase()} exports into ${partner.name}.`,
          });
        }
        return list;
      })();

  // 2. Security & Defense Reach links
  const securityLinks: ImpactPartnerLink[] = curated
    ? buildFromSeeds('security', curated.security)
    : (() => {
        const allianceCoMembers: string[] = [];
        const allianceNameByPartner = new Map<string, string>();
        for (const bloc of alliances) {
          const sortedMembers = [...bloc.members]
            .filter((iso) => iso !== country.iso3 && byIso.has(iso))
            .sort((a, b) => (byIso.get(b)?.militaryScore ?? 0) - (byIso.get(a)?.militaryScore ?? 0));
          for (const iso of sortedMembers.slice(0, 6)) {
            if (!allianceNameByPartner.has(iso)) {
              allianceNameByPartner.set(iso, bloc.shortName);
            }
            allianceCoMembers.push(iso);
          }
        }

        const candidates = [
          ...allianceCoMembers,
          ...REGION_SECURITY_ANCHORS[country.region],
          ...regionalPeers.slice(0, 4),
          'USA',
          'GBR',
          'FRA',
        ];
        const seen = new Set<string>([country.iso3]);
        const list: ImpactPartnerLink[] = [];

        for (const iso of candidates) {
          if (list.length >= 4) break;
          if (seen.has(iso) || !byIso.has(iso)) continue;
          seen.add(iso);
          const partner = byIso.get(iso)!;
          const sharedBloc = allianceNameByPartner.get(iso);
          const idx = list.length;
          const baseIntensity = clamp(
            Math.round(
              44 +
                securityScore * 0.42 -
                idx * 6 +
                (sharedBloc ? 10 : 0)
            ),
            30,
            91
          );
          list.push({
            partnerIso3: iso,
            pillar: 'security',
            intensity: baseIntensity,
            relationshipLabel: sharedBloc
              ? `${sharedBloc} Strategic Security Partner`
              : `${country.region} Defense & Stability Link`,
            channelSummary: sharedBloc
              ? `Shared ${sharedBloc} multilateral security coordination, exercises, and deterrence dialogue with ${partner.name}.`
              : `Bilateral defense cooperation, maritime/border security dialogue, and peacekeeping coordination with ${partner.name}.`,
          });
        }
        return list;
      })();

  // 3. Tech, Energy & Resource Leverage links
  const techResourceLinks: ImpactPartnerLink[] = curated
    ? buildFromSeeds('techResource', curated.techResource)
    : (() => {
        const isEnergyExporter = country.resources.energyIndependence === 'Net Exporter';
        const hasCriticalMinerals = country.resources.lithiumRareEarthsScore >= 45;
        const isTechOriented = country.spaceTech.aiTechScore >= 52;

        const targetPool = isEnergyExporter
          ? ['CHN', 'IND', 'DEU', 'JPN', 'KOR', 'USA', ...country.trade.topPartners]
          : hasCriticalMinerals
            ? ['CHN', 'USA', 'DEU', 'KOR', 'JPN', ...country.trade.topPartners]
            : isTechOriented
              ? ['USA', 'DEU', 'GBR', 'SGP', 'JPN', ...country.trade.topPartners]
              : [...country.trade.topPartners, ...REGION_ECONOMIC_ANCHORS[country.region], 'USA', 'CHN', 'DEU'];

        const seen = new Set<string>([country.iso3]);
        const list: ImpactPartnerLink[] = [];
        const primaryRes =
          country.resources.primaryResources[0] ??
          country.trade.topExports[0] ??
          'Strategic Commodities';

        for (const iso of targetPool) {
          if (list.length >= 4) break;
          if (seen.has(iso) || !byIso.has(iso)) continue;
          seen.add(iso);
          const partner = byIso.get(iso)!;
          const idx = list.length;
          const baseIntensity = clamp(
            Math.round(48 + techResourceScore * 0.4 - idx * 6),
            32,
            92
          );

          const label = isEnergyExporter
            ? `${primaryRes} Supply Corridor`
            : hasCriticalMinerals
              ? 'Critical Minerals & Energy Chain'
              : isTechOriented
                ? 'Digital, AI & Tech Ecosystem'
                : `${primaryRes} & Infrastructure Link`;

          const summary = isEnergyExporter
            ? `Exports vital ${primaryRes.toLowerCase()} and energy feedstocks supporting ${partner.name}’s power and industrial grid.`
            : hasCriticalMinerals
              ? `Feeds strategic ${primaryRes.toLowerCase()} and mineral inputs into ${partner.name}’s clean-tech and manufacturing chains.`
              : isTechOriented
                ? `Collaborates on digital services, enterprise engineering, and R&D talent pipelines with ${partner.name}.`
                : `Supplies ${primaryRes.toLowerCase()} and receives clean-energy, telecom, and industrial technology from ${partner.name}.`;

          list.push({
            partnerIso3: iso,
            pillar: 'techResource',
            intensity: baseIntensity,
            relationshipLabel: label,
            channelSummary: summary,
          });
        }
        return list;
      })();

  // 4. Cultural & Soft Power Reach links
  const culturalLinks: ImpactPartnerLink[] = curated
    ? buildFromSeeds('cultural', curated.cultural)
    : (() => {
        const candidates = [
          ...REGION_CULTURAL_ANCHORS[country.region],
          ...country.trade.topPartners,
          ...regionalPeers.slice(0, 3),
          'USA',
          'GBR',
          'FRA',
        ];
        const seen = new Set<string>([country.iso3]);
        const list: ImpactPartnerLink[] = [];
        const cuisineNote = country.softPowerBreakdown.cuisineLanguageEdu.highlights;
        const tourismNote = country.softPowerBreakdown.tourismAppeal.highlights;

        for (const iso of candidates) {
          if (list.length >= 4) break;
          if (seen.has(iso) || !byIso.has(iso)) continue;
          seen.add(iso);
          const partner = byIso.get(iso)!;
          const idx = list.length;
          const baseIntensity = clamp(
            Math.round(46 + culturalScore * 0.4 - idx * 5),
            30,
            90
          );
          list.push({
            partnerIso3: iso,
            pillar: 'cultural',
            intensity: baseIntensity,
            relationshipLabel:
              idx === 0
                ? 'Diaspora, Tourism & Media Bridge'
                : idx === 1
                  ? 'Cultural & Academic Exchange'
                  : `${partner.region} Soft Power Corridor`,
            channelSummary:
              idx % 2 === 0
                ? `Strong tourism, diaspora, and heritage ties with ${partner.name} anchored by ${tourismNote.split(',')[0].toLowerCase()}.`
                : `Cultural, culinary, and diplomatic exchange with ${partner.name} reflecting ${cuisineNote.split(',')[0].toLowerCase()}.`,
          });
        }
        return list;
      })();

  const linksByPillar: Record<ImpactPillar, ImpactPartnerLink[]> = {
    economic: economicLinks,
    security: securityLinks,
    techResource: techResourceLinks,
    cultural: culturalLinks,
  };

  const allLinks: ImpactPartnerLink[] = [
    ...economicLinks,
    ...securityLinks,
    ...techResourceLinks,
    ...culturalLinks,
  ];

  // Aggregate Top 5 Most Impacted Nations across all 4 pillars
  const partnerBuckets = new Map<
    string,
    {
      partnerIso3: string;
      links: ImpactPartnerLink[];
      maxIntensity: number;
      primaryLink: ImpactPartnerLink;
      totalWeight: number;
    }
  >();

  for (const link of allLinks) {
    const existing = partnerBuckets.get(link.partnerIso3);
    if (!existing) {
      partnerBuckets.set(link.partnerIso3, {
        partnerIso3: link.partnerIso3,
        links: [link],
        maxIntensity: link.intensity,
        primaryLink: link,
        totalWeight: link.intensity,
      });
    } else {
      existing.links.push(link);
      existing.totalWeight += link.intensity * 0.42;
      if (link.intensity > existing.maxIntensity) {
        existing.maxIntensity = link.intensity;
        existing.primaryLink = link;
      }
    }
  }

  const rankedPartners = Array.from(partnerBuckets.values()).sort(
    (a, b) => b.totalWeight - a.totalWeight
  );

  // Guarantee 5 unique valid nations
  const topImpactedNations: TopImpactedNation[] = rankedPartners
    .slice(0, 5)
    .map((entry) => ({
      partnerIso3: entry.partnerIso3,
      combinedIntensity: clamp(
        Math.round(entry.maxIntensity + (entry.links.length - 1) * 3.5),
        30,
        99
      ),
      primaryPillar: entry.primaryLink.pillar,
      pillars: Array.from(new Set(entry.links.map((l) => l.pillar))),
      reason: entry.primaryLink.relationshipLabel,
    }));

  // Safety net: if fewer than 5 unique partners exist (should not happen, but guaranteed safe)
  if (topImpactedNations.length < 5) {
    const used = new Set([country.iso3, ...topImpactedNations.map((n) => n.partnerIso3)]);
    for (const fallbackIso of [...regionalPeers, 'USA', 'CHN', 'DEU', 'GBR', 'IND']) {
      if (topImpactedNations.length >= 5) break;
      if (used.has(fallbackIso) || !byIso.has(fallbackIso)) continue;
      used.add(fallbackIso);
      topImpactedNations.push({
        partnerIso3: fallbackIso,
        combinedIntensity: 48,
        primaryPillar: 'economic',
        pillars: ['economic'],
        reason: 'Regional Trade & Diplomatic Link',
      });
    }
  }

  return {
    originIso3: country.iso3,
    globalImpactScore,
    primarySphere,
    sphereSummary,
    pillarScores,
    linksByPillar,
    allLinks,
    topImpactedNations,
  };
}
