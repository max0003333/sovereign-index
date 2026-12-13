import {
  ConflictStatus,
  LeadershipAndConflict,
  LivingStandards,
  PoliticalSystem,
  Region,
} from '../types';

export const CONFLICT_STATUSES: ConflictStatus[] = [
  'Peaceful',
  'Border Tension',
  'Proxy Involvement',
  'Active Conflict',
];

export const CONFLICT_COLORS: Record<ConflictStatus, string> = {
  Peaceful: '#15803D',
  'Border Tension': '#B45309',
  'Proxy Involvement': '#7C3AED',
  'Active Conflict': '#BE123C',
};

type LeaderEntry = [
  leaderName: string,
  leaderTitle: string,
  politicalSystem: PoliticalSystem,
  conflictStatus: ConflictStatus,
  conflictSummary: string,
];

const CURATED_LEADERSHIP: Record<string, LeaderEntry> = {
  USA: ['Donald Trump', 'President', 'Federal Republic', 'Proxy Involvement', 'Global military posture supporting NATO deterrence, Ukraine aid, and Indo-Pacific & Red Sea security.'],
  CHN: ['Xi Jinping', 'President', 'One-Party State', 'Border Tension', 'Heightened maritime friction in the South China Sea, Taiwan Strait drills, and Himalayan border watch.'],
  IND: ['Narendra Modi', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'Ongoing high-altitude Line of Actual Control vigilance with China and Line of Control security with Pakistan.'],
  RUS: ['Vladimir Putin', 'President', 'Authoritarian Republic', 'Active Conflict', 'Engaged in full-scale war in Ukraine alongside heightened NATO frontier tensions and global sanctions.'],
  UKR: ['Volodymyr Zelenskyy', 'President', 'Semi-Presidential Republic', 'Active Conflict', 'Defending sovereign territory against ongoing Russian military invasion along eastern and southern fronts.'],
  GBR: ['Keir Starmer', 'Prime Minister', 'Constitutional Monarchy', 'Proxy Involvement', 'Major NATO security contributor providing defense support to Ukraine and Red Sea maritime patrols.'],
  FRA: ['Emmanuel Macron', 'President', 'Semi-Presidential Republic', 'Proxy Involvement', 'NATO nuclear anchor backing Ukraine defense aid and maintaining Indo-Pacific & Mediterranean deployments.'],
  DEU: ['Friedrich Merz', 'Chancellor', 'Federal Republic', 'Proxy Involvement', 'Core European defense and financial backer for Ukraine undergoing rapid Bundeswehr modernization.'],
  ITA: ['Giorgia Meloni', 'Prime Minister', 'Parliamentary Democracy', 'Peaceful', 'Stable EU and NATO member active in Mediterranean maritime security and multilateral defense.'],
  JPN: ['Shigeru Ishiba', 'Prime Minister', 'Constitutional Monarchy', 'Border Tension', 'Elevated East China Sea maritime vigilance and regional missile defense posture near Taiwan and North Korea.'],
  KOR: ['Lee Jae-myung', 'President', 'Presidential Republic', 'Border Tension', 'Persistent DMZ deterrence and missile readiness facing North Korean nuclear and artillery provocations.'],
  PRK: ['Kim Jong Un', 'Supreme Leader', 'One-Party State', 'Border Tension', 'Escalated ballistic missile testing, Korean Peninsula standoffs, and defense munitions transfers to Russia.'],
  TWN: ['Lai Ching-te', 'President', 'Semi-Presidential Republic', 'Border Tension', 'Frequent air-defense identification zone incursions and cross-strait military pressure from Beijing.'],
  ISR: ['Benjamin Netanyahu', 'Prime Minister', 'Parliamentary Democracy', 'Active Conflict', 'Multi-front military operations in Gaza, northern border engagements, and direct hostilities with Iran-backed networks.'],
  PSE: ['Mahmoud Abbas', 'President', 'Semi-Presidential Republic', 'Active Conflict', 'Severe humanitarian crisis and ongoing military devastation across Gaza and West Bank security operations.'],
  IRN: ['Masoud Pezeshkian', 'President', 'Authoritarian Republic', 'Proxy Involvement', 'Direct regional standoff with Israel and strategic backing of aligned militias across Lebanon, Iraq, and Yemen.'],
  SAU: ['Mohammed bin Salman', 'Crown Prince & PM', 'Absolute Monarchy', 'Proxy Involvement', 'Managing fragile Yemen ceasefire, Red Sea shipping security, and delicate Gulf diplomatic balancing.'],
  ARE: ['Mohamed bin Zayed Al Nahyan', 'President', 'Federal Republic', 'Proxy Involvement', 'Stable domestic trade hub navigating Gulf maritime security and regional diplomatic mediation in Africa.'],
  TUR: ['Recep Tayyip Erdoğan', 'President', 'Presidential Republic', 'Proxy Involvement', 'Cross-border counter-insurgency operations in northern Syria/Iraq while mediating Black Sea diplomacy.'],
  EGY: ['Abdel Fattah el-Sisi', 'President', 'Presidential Republic', 'Border Tension', 'Heightened Sinai/Gaza border security, Red Sea Suez shipping disruptions, and Nile dam tensions with Ethiopia.'],
  LBN: ['Joseph Aoun', 'President', 'Parliamentary Democracy', 'Active Conflict', 'Southern border destruction, fragile ceasefires, and severe security strain tied to regional escalation.'],
  SYR: ['Ahmed al-Sharaa', 'Transitional President', 'Military / Transitional', 'Active Conflict', 'Post-regime transitional security, fragmented territorial control, and localized militia clashes.'],
  YEM: ['Rashad al-Alimi', 'Presidential Council Chair', 'Military / Transitional', 'Active Conflict', 'Protracted civil conflict with Houthi control in the north and ongoing Red Sea maritime missile attacks.'],
  IRQ: ['Mohammed Shia Al-Sudani', 'Prime Minister', 'Parliamentary Democracy', 'Proxy Involvement', 'Balancing domestic stability while navigating armed militia activity and US-Iran regional friction.'],
  PAK: ['Shehbaz Sharif', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'Persistent western Afghan border militant clashes and long-standing Kashmir Line of Control tension.'],
  AFG: ['Hibatullah Akhundzada', 'Supreme Leader', 'Authoritarian Republic', 'Active Conflict', 'Internal insurgent attacks, economic isolation, and recurring frontier skirmishes with Pakistan.'],
  MMR: ['Min Aung Hlaing', 'Military Junta Chair', 'Military / Transitional', 'Active Conflict', 'Widespread multi-front civil war between the military junta and coordinated ethnic and resistance forces.'],
  SDN: ['Abdel Fattah al-Burhan', 'Sovereignty Council Chair', 'Military / Transitional', 'Active Conflict', 'Devastating nationwide civil war between the Sudanese Armed Forces and the Rapid Support Forces.'],
  ETH: ['Abiy Ahmed', 'Prime Minister', 'Federal Republic', 'Active Conflict', 'Localized regional insurgencies in Amhara and Oromia alongside Horn of Africa maritime access disputes.'],
  SOM: ['Hassan Sheikh Mohamud', 'President', 'Federal Republic', 'Active Conflict', 'Sustained counter-insurgency campaign against Al-Shabaab militants with regional peacekeeping support.'],
  COD: ['Félix Tshisekedi', 'President', 'Presidential Republic', 'Active Conflict', 'Intense eastern provinces conflict involving M23 rebels and regional border tensions with Rwanda.'],
  RWA: ['Paul Kagame', 'President', 'Presidential Republic', 'Proxy Involvement', 'Domestically secure governance facing international scrutiny over eastern DR Congo conflict spillovers.'],
  NGA: ['Bola Tinubu', 'President', 'Federal Republic', 'Active Conflict', 'Ongoing counter-terrorism operations in the northeast and regional security challenges in the northwest.'],
  MLI: ['Assimi Goïta', 'Transitional President', 'Military / Transitional', 'Active Conflict', 'Sahel counter-insurgency warfare and northern territorial disputes following regional alliance shifts.'],
  BFA: ['Ibrahim Traoré', 'Transitional President', 'Military / Transitional', 'Active Conflict', 'Severe Sahel militant insurgency affecting large rural territories under transitional military rule.'],
  NER: ['Abdourahamane Tchiani', 'Transitional Leader', 'Military / Transitional', 'Active Conflict', 'Cross-border Sahel insurgent threats and regional diplomatic realignment under military governance.'],
  HTI: ['Laurent Saint-Cyr', 'Transitional Council Chair', 'Military / Transitional', 'Active Conflict', 'Acute urban gang warfare in Port-au-Prince with multinational security support mission deployed.'],
  CAN: ['Mark Carney', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'High domestic stability; participates in NATO collective deterrence and Arctic sovereignty patrols.'],
  AUS: ['Anthony Albanese', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Peaceful domestic environment deepening AUKUS and QUAD Indo-Pacific maritime security ties.'],
  NZL: ['Christopher Luxon', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Consistently ranked among the world’s safest and most peaceful democratic nations.'],
  BRA: ['Luiz Inácio Lula da Silva', 'President', 'Federal Republic', 'Peaceful', 'No interstate armed conflicts; maintains neutral diplomatic posture across BRICS+ and Latin America.'],
  MEX: ['Claudia Sheinbaum', 'President', 'Federal Republic', 'Border Tension', 'Peaceful foreign relations with major domestic security focus on cartel violence and northern border management.'],
  ARG: ['Javier Milei', 'President', 'Federal Republic', 'Peaceful', 'Peaceful regional relations with longstanding diplomatic sovereignty claim over the Falkland Islands.'],
  COL: ['Gustavo Petro', 'President', 'Presidential Republic', 'Active Conflict', 'Ongoing peace negotiations alongside localized armed clashes with dissident guerrilla and cartel groups.'],
  VEN: ['Nicolás Maduro', 'President', 'Authoritarian Republic', 'Border Tension', 'Diplomatic and military posturing over Guyana’s Essequibo region alongside domestic political tension.'],
  GUY: ['Irfaan Ali', 'President', 'Presidential Republic', 'Border Tension', 'Rapid offshore energy boom tempered by Venezuelan territorial claims over the Essequibo region.'],
  CHL: ['Gabriel Boric', 'President', 'Presidential Republic', 'Peaceful', 'Stable democratic institutions and peaceful diplomatic relations across the Southern Cone.'],
  PER: ['Dina Boluarte', 'President', 'Presidential Republic', 'Peaceful', 'No external military conflicts; focused on domestic political stability and Andean trade.'],
  POL: ['Donald Tusk', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'Frontline NATO logistics hub for Ukraine fortifying eastern borders with Belarus and Kaliningrad.'],
  BLR: ['Alexander Lukashenko', 'President', 'Authoritarian Republic', 'Proxy Involvement', 'Close Russian military ally hosting tactical nuclear weapons and staging logistics near Ukraine and NATO.'],
  ESP: ['Pedro Sánchez', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Stable EU and NATO member contributing to European peacekeeping and Mediterranean security.'],
  NLD: ['Dick Schoof', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'High-trust EU democracy hosting international courts and contributing to NATO air policing.'],
  CHE: ['Karin Keller-Sutter', 'President', 'Federal Republic', 'Peaceful', 'Centuries-long armed neutrality, high civic safety, and global diplomatic mediation center.'],
  SWE: ['Ulf Kristersson', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Newly integrated NATO member strengthening Baltic Sea deterrence while maintaining high domestic peace.'],
  NOR: ['Jonas Gahr Støre', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'High institutional trust and Arctic NATO monitoring along a quiet northern frontier.'],
  FIN: ['Petteri Orpo', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'High domestic safety paired with tightened NATO eastern border security along Russia.'],
  DNK: ['Mette Frederiksen', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Top-ranked peaceful Nordic nation contributing to NATO and Arctic maritime diplomacy.'],
  ISL: ['Kristrún Frostadóttir', 'Prime Minister', 'Parliamentary Democracy', 'Peaceful', 'Global #1 benchmark for peace, zero standing army, and exceptionally low violent crime.'],
  IRL: ['Micheál Martin', 'Taoiseach', 'Parliamentary Democracy', 'Peaceful', 'Militarily neutral EU member with high living standards and strong UN peacekeeping record.'],
  AUT: ['Christian Stocker', 'Chancellor', 'Federal Republic', 'Peaceful', 'Constitutional neutrality, Vienna multilateral diplomacy hub, and top-tier civic safety.'],
  BEL: ['Bart De Wever', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Hosts EU and NATO headquarters with peaceful European neighbor relations.'],
  PRT: ['Luís Montenegro', 'Prime Minister', 'Semi-Presidential Republic', 'Peaceful', 'Consistently ranked among Europe’s most peaceful and politically stable countries.'],
  GRC: ['Kyriakos Mitsotakis', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'Stable EU member managing historic Aegean airspace and maritime boundary friction with Turkey.'],
  CYP: ['Nikos Christodoulides', 'President', 'Presidential Republic', 'Border Tension', 'Longstanding UN-patrolled buffer zone dividing the island alongside peaceful daily civic life.'],
  SRB: ['Aleksandar Vučić', 'President', 'Parliamentary Democracy', 'Border Tension', 'Periodic diplomatic and security flare-ups over northern Kosovo while pursuing EU integration.'],
  XKX: ['Albin Kurti', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'NATO KFOR peacekeeping presence maintaining calm amid unresolved sovereignty disputes with Serbia.'],
  ARM: ['Nikol Pashinyan', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'Post-conflict border demarcation talks with Azerbaijan and evolving regional security ties.'],
  AZE: ['Ilham Aliyev', 'President', 'Authoritarian Republic', 'Border Tension', 'Consolidating territorial control while negotiating a permanent peace treaty with Armenia.'],
  GEO: ['Irakli Kobakhidze', 'Prime Minister', 'Parliamentary Democracy', 'Border Tension', 'Two breakaway regions remain under Russian military presence alongside domestic political polarization.'],
  IDN: ['Prabowo Subianto', 'President', 'Presidential Republic', 'Peaceful', 'Active ASEAN peacekeeper balancing non-aligned diplomacy with South China Sea maritime patrols.'],
  PHL: ['Ferdinand Marcos Jr.', 'President', 'Presidential Republic', 'Border Tension', 'Recurring coast guard standoffs with China around Second Thomas and Sabina Shoals.'],
  VNM: ['Tô Lâm', 'General Secretary', 'One-Party State', 'Border Tension', 'Stable manufacturing hub practicing bamboo diplomacy while monitoring South China Sea reefs.'],
  THA: ['Paetongtarn Shinawatra', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Peaceful regional trade hub managing occasional Myanmar border refugee spillovers.'],
  MYS: ['Anwar Ibrahim', 'Prime Minister', 'Constitutional Monarchy', 'Peaceful', 'Stable ASEAN democracy focused on semiconductor growth and quiet maritime diplomacy.'],
  SGP: ['Lawrence Wong', 'Prime Minister', 'Parliamentary Democracy', 'Peaceful', 'Exceptionally safe city-state anchoring open global trade and neutral Indo-Pacific diplomacy.'],
  BGD: ['Muhammad Yunus', 'Chief Adviser', 'Military / Transitional', 'Peaceful', 'Interim governance focused on institutional reform and calm regional trade relations.'],
  LKA: ['Anura Kumara Dissanayake', 'President', 'Semi-Presidential Republic', 'Peaceful', 'Post-crisis economic recovery under peaceful domestic and Indian Ocean diplomatic footing.'],
  KAZ: ['Kassym-Jomart Tokayev', 'President', 'Presidential Republic', 'Peaceful', 'Multi-vector diplomacy preserving stability between Russia, China, and Western markets.'],
  UZB: ['Shavkat Mirziyoyev', 'President', 'Presidential Republic', 'Peaceful', 'Stable Central Asian growth economy strengthening regional trade and border cooperation.'],
  QAT: ['Tamim bin Hamad Al Thani', 'Emir', 'Absolute Monarchy', 'Peaceful', 'Domestically secure LNG powerhouse serving as a premier regional ceasefire mediator.'],
  KWT: ['Mishal Al-Ahmad Al-Jaber Al-Sabah', 'Emir', 'Constitutional Monarchy', 'Peaceful', 'High-income Gulf state maintaining diplomatic neutrality and regional stability.'],
  OMN: ['Haitham bin Tariq', 'Sultan', 'Absolute Monarchy', 'Peaceful', 'Widely respected quiet mediator in Gulf diplomacy with strong domestic peace.'],
  JOR: ['Abdullah II', 'King', 'Constitutional Monarchy', 'Border Tension', 'Stable kingdom managing spillover security and humanitarian pressures from neighboring conflicts.'],
  MAR: ['Mohammed VI', 'King', 'Constitutional Monarchy', 'Border Tension', 'Stable North African gateway managing diplomatic friction with Algeria over Western Sahara.'],
  DZA: ['Abdelmadjid Tebboune', 'President', 'Semi-Presidential Republic', 'Border Tension', 'Secure domestic energy exporter facing Sahel frontier vigilance and diplomatic rift with Morocco.'],
  LBY: ['Abdul Hamid Dbeibeh', 'Prime Minister', 'Military / Transitional', 'Active Conflict', 'Divided eastern and western rival administrations with periodic militia skirmishes.'],
  ZAF: ['Cyril Ramaphosa', 'President', 'Parliamentary Democracy', 'Peaceful', 'No interstate wars; leading African diplomatic mediation and BRICS+ multilateralism.'],
  KEN: ['William Ruto', 'President', 'Presidential Republic', 'Peaceful', 'East African stability anchor leading regional peacekeeping missions in Somalia and Haiti.'],
  TZA: ['Samia Suluhu Hassan', 'President', 'Presidential Republic', 'Peaceful', 'One of East Africa’s most politically stable and peaceful nations.'],
  GHA: ['John Mahama', 'President', 'Presidential Republic', 'Peaceful', 'Peaceful democratic transitions and West African regional economic stability.'],
  SEN: ['Bassirou Diomaye Faye', 'President', 'Presidential Republic', 'Peaceful', 'Strong democratic tradition and peaceful regional diplomatic anchor in West Africa.'],
  BWA: ['Duma Boko', 'President', 'Parliamentary Democracy', 'Peaceful', 'Longstanding African benchmark for peaceful democratic governance and stability.'],
  MUS: ['Navin Ramgoolam', 'Prime Minister', 'Parliamentary Democracy', 'Peaceful', 'Africa’s highest-ranked peaceful island democracy with strong institutional trust.'],
  CRI: ['Rodrigo Chaves', 'President', 'Presidential Republic', 'Peaceful', 'Abolished its standing army in 1948; hallmark of Central American peace and stability.'],
  CUB: ['Miguel Díaz-Canel', 'President', 'One-Party State', 'Peaceful', 'No active armed conflict; faces prolonged US trade embargo and severe economic strain.'],
  VAT: ['Pope Leo XIV', 'Sovereign Pontiff', 'Absolute Monarchy', 'Peaceful', 'Global moral and diplomatic voice advocating international peace and conflict mediation.'],
};

type LivingOverride = [
  lifeExpectancy: number,
  healthcareIndex: number,
  educationIndex: number,
  peaceSafetyScore: number,
  costOfLivingIndex: number,
];

const CURATED_LIVING: Record<string, LivingOverride> = {
  ISL: [83.2, 86, 93, 97, 83],
  IRL: [82.8, 82, 92, 95, 72],
  AUT: [82.4, 88, 90, 94, 70],
  NZL: [83.0, 84, 92, 93, 71],
  SGP: [84.1, 91, 93, 93, 86],
  CHE: [84.3, 92, 93, 92, 102],
  PRT: [82.2, 82, 85, 91, 51],
  DNK: [81.9, 89, 94, 91, 78],
  SVN: [82.1, 81, 91, 90, 54],
  JPN: [84.8, 93, 91, 89, 58],
  FIN: [82.4, 88, 95, 89, 69],
  CAN: [82.9, 85, 92, 88, 68],
  NOR: [83.4, 90, 94, 88, 82],
  DEU: [81.6, 87, 94, 85, 65],
  NLD: [82.5, 89, 93, 86, 72],
  AUS: [83.8, 88, 94, 86, 74],
  ESP: [83.9, 88, 86, 85, 53],
  SWE: [83.3, 87, 93, 84, 67],
  KOR: [84.2, 92, 92, 81, 61],
  ITA: [83.7, 85, 84, 82, 61],
  GBR: [81.8, 84, 93, 82, 68],
  FRA: [83.2, 88, 87, 79, 66],
  TWN: [81.5, 91, 89, 82, 52],
  ARE: [80.4, 83, 83, 82, 64],
  QAT: [81.2, 84, 79, 84, 59],
  USA: [78.4, 81, 91, 66, 75],
  CHN: [78.6, 76, 77, 68, 36],
  IND: [71.8, 63, 62, 62, 22],
  BRA: [76.2, 64, 72, 59, 34],
  MEX: [75.4, 68, 72, 54, 41],
  IDN: [71.5, 61, 68, 75, 29],
  VNM: [74.6, 65, 70, 76, 30],
  THA: [76.8, 78, 71, 69, 36],
  MYS: [76.6, 76, 75, 83, 33],
  SAU: [77.9, 75, 80, 68, 49],
  TUR: [77.8, 74, 76, 56, 38],
  POL: [78.6, 72, 88, 83, 44],
  RUS: [73.2, 66, 83, 35, 34],
  UKR: [72.1, 62, 81, 22, 29],
  ISR: [83.1, 86, 90, 38, 76],
  IRN: [74.8, 62, 74, 42, 27],
  PAK: [67.4, 53, 46, 46, 19],
  BGD: [73.6, 54, 57, 64, 24],
  EGY: [71.8, 56, 63, 60, 21],
  ZAF: [65.3, 60, 71, 56, 36],
  NGA: [54.6, 44, 49, 44, 23],
  KEN: [63.2, 53, 60, 58, 31],
  ETH: [66.8, 46, 44, 41, 35],
  SDN: [65.6, 36, 37, 18, 28],
  YEM: [63.8, 30, 34, 15, 34],
  SYR: [72.1, 35, 43, 19, 25],
  AFG: [63.4, 32, 36, 16, 23],
  MMR: [67.1, 44, 51, 27, 29],
  PSE: [71.4, 42, 61, 20, 44],
  COD: [60.7, 37, 48, 25, 38],
  SOM: [57.2, 28, 26, 21, 32],
  HTI: [64.2, 34, 44, 29, 41],
};

function defaultPoliticalSystem(region: Region, perCapita: number): PoliticalSystem {
  if (region === 'Europe') return perCapita > 20000 ? 'Parliamentary Democracy' : 'Semi-Presidential Republic';
  if (region === 'Middle East') return perCapita > 20000 ? 'Constitutional Monarchy' : 'Presidential Republic';
  if (region === 'Oceania') return 'Parliamentary Democracy';
  if (region === 'North America' || region === 'South America') return 'Presidential Republic';
  if (region === 'Asia') return perCapita > 15000 ? 'Parliamentary Democracy' : 'Presidential Republic';
  return 'Presidential Republic';
}

export function buildLeadershipProfile(
  iso3: string,
  name: string,
  region: Region,
  perCapitaUsd: number,
  militaryScore: number
): LeadershipAndConflict {
  const exact = CURATED_LEADERSHIP[iso3];
  if (exact) {
    return {
      leaderName: exact[0],
      leaderTitle: exact[1],
      politicalSystem: exact[2],
      conflictStatus: exact[3],
      conflictSummary: exact[4],
    };
  }

  const system = defaultPoliticalSystem(region, perCapitaUsd);
  const title =
    system === 'Parliamentary Democracy'
      ? 'Prime Minister'
      : system === 'Constitutional Monarchy' || system === 'Absolute Monarchy'
        ? 'Head of State'
        : 'President';

  let conflictStatus: ConflictStatus = 'Peaceful';
  let conflictSummary = `No active interstate armed conflict; maintains peaceful regional diplomacy across ${region}.`;

  if (iso3 === 'SSD' || iso3 === 'CAF' || iso3 === 'TCD') {
    conflictStatus = 'Active Conflict';
    conflictSummary = 'Localized internal armed clashes and regional border security challenges requiring peace support.';
  } else if (iso3 === 'ERI' || iso3 === 'DJI' || iso3 === 'MOZ' || iso3 === 'CMR') {
    conflictStatus = 'Border Tension';
    conflictSummary = 'Localized security vigilance along regional frontiers while preserving core national governance.';
  } else if (militaryScore > 42 && perCapitaUsd < 3000) {
    conflictStatus = 'Border Tension';
    conflictSummary = `Elevated regional defense posture with routine frontier monitoring in ${region}.`;
  }

  return {
    leaderName: `Head of Government (${name})`,
    leaderTitle: title,
    politicalSystem: system,
    conflictStatus,
    conflictSummary,
  };
}

export function buildLivingStandardsRaw(
  iso3: string,
  perCapitaUsd: number,
  educationPillar: number,
  conflictStatus: ConflictStatus
): Omit<LivingStandards, 'peaceSafetyRank'> {
  const exact = CURATED_LIVING[iso3];
  if (exact) {
    return {
      lifeExpectancy: exact[0],
      healthcareIndex: exact[1],
      educationIndex: exact[2],
      peaceSafetyScore: exact[3],
      costOfLivingIndex: exact[4],
    };
  }

  // Calibrated log-based estimation anchored to per-capita GDP, education pillar, and conflict status
  const logPc = Math.log10(Math.max(perCapitaUsd, 300));
  const wealthNorm = Math.max(0, Math.min(1, (logPc - Math.log10(300)) / (Math.log10(110000) - Math.log10(300))));

  const conflictPenalty =
    conflictStatus === 'Active Conflict'
      ? 36
      : conflictStatus === 'Proxy Involvement'
        ? 14
        : conflictStatus === 'Border Tension'
          ? 12
          : 0;

  const lifeExpectancy = Number(
    Math.max(54, Math.min(84.5, 57 + wealthNorm * 26.5 - (conflictStatus === 'Active Conflict' ? 4.5 : 0))).toFixed(1)
  );
  const healthcareIndex = Math.round(
    Math.max(25, Math.min(92, 34 + wealthNorm * 54 - (conflictStatus === 'Active Conflict' ? 12 : 0)))
  );
  const educationIndex = Math.round(
    Math.max(26, Math.min(95, educationPillar * 0.55 + wealthNorm * 42))
  );
  const peaceSafetyScore = Math.round(
    Math.max(15, Math.min(92, 62 + wealthNorm * 24 - conflictPenalty))
  );
  const costOfLivingIndex = Math.round(
    Math.max(18, Math.min(98, 22 + wealthNorm * 62))
  );

  return {
    lifeExpectancy,
    healthcareIndex,
    educationIndex,
    peaceSafetyScore,
    costOfLivingIndex,
  };
}
