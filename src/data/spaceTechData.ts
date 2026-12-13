import {
  CyberCapabilityTier,
  Region,
  SpaceCapabilityTier,
  SpaceTechProfile,
  SpaceTechSubMetric,
} from '../types';

export const SPACE_TIERS: SpaceCapabilityTier[] = [
  'Human Spaceflight & Deep Space',
  'Lunar & Planetary Missions',
  'Orbital Launch Capable',
  'Satellite Operator',
  'Emerging / Partner',
];

export const SPACE_TIER_COLORS: Record<SpaceCapabilityTier, string> = {
  'Human Spaceflight & Deep Space': '#1D4ED8',
  'Lunar & Planetary Missions': '#7C3AED',
  'Orbital Launch Capable': '#0284C7',
  'Satellite Operator': '#0F766E',
  'Emerging / Partner': '#94A3B8',
};

export function getSpaceBadgeClasses(status: SpaceCapabilityTier): string {
  switch (status) {
    case 'Human Spaceflight & Deep Space':
      return 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
    case 'Lunar & Planetary Missions':
      return 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800';
    case 'Orbital Launch Capable':
      return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
    case 'Satellite Operator':
      return 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800';
    case 'Emerging / Partner':
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

export function getCyberBadgeClasses(tier: CyberCapabilityTier): string {
  switch (tier) {
    case 'Tier 1 Cyber Superpower':
      return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
    case 'Tier 2 Advanced Operations':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    case 'Tier 3 Regional Capability':
      return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
    case 'Defensive / Developing':
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

export const SPACE_TECH_SUBMETRICS: Record<
  SpaceTechSubMetric,
  {
    label: string;
    shortLabel: string;
    guide: string;
    colorRampLight: string[];
    colorRampDark: string[];
  }
> = {
  aiTechScore: {
    label: 'AI & Tech Innovation',
    shortLabel: 'AI & Tech Score',
    guide: 'Darker indigo = stronger AI research, frontier models, venture ecosystems, and deep-tech R&D.',
    colorRampLight: ['#E2E8F0', '#C7D2FE', '#818CF8', '#4F46E5', '#3730A3', '#1E1B4B'],
    colorRampDark: ['#1E293B', '#312E81', '#4338CA', '#6366F1', '#818CF8', '#C7D2FE'],
  },
  spaceStatus: {
    label: 'Space Agency Capability',
    shortLabel: 'Space Agencies',
    guide: 'Colors classify national space agencies from Human Spaceflight & Deep Space to Satellite Operators.',
    colorRampLight: ['#94A3B8', '#0F766E', '#0284C7', '#7C3AED', '#1D4ED8'],
    colorRampDark: ['#64748B', '#14B8A6', '#38BDF8', '#A78BFA', '#60A5FA'],
  },
  activeSatellites: {
    label: 'Active Satellites in Orbit',
    shortLabel: 'Active Satellites',
    guide: 'Darker sky-blue = larger operational fleet of communications, Earth-observation, and navigation satellites.',
    colorRampLight: ['#E2E8F0', '#BAE6FD', '#7DD3FC', '#0284C7', '#0369A1', '#0C4A6E'],
    colorRampDark: ['#1E293B', '#0C4A6E', '#0369A1', '#0284C7', '#38BDF8', '#7DD3FC'],
  },
  semiconductorHubs: {
    label: 'Semiconductor Manufacturing Hubs',
    shortLabel: 'Chip Hubs',
    guide: 'Amber & gold highlight the world’s critical semiconductor foundries, EUV lithography, memory, and packaging hubs.',
    colorRampLight: ['#E2E8F0', '#FDE68A', '#FBBF24', '#D97706', '#B45309', '#78350F'],
    colorRampDark: ['#1E293B', '#78350F', '#B45309', '#D97706', '#F59E0B', '#FCD34D'],
  },
  cyberWarfare: {
    label: 'Cyber Warfare Capability',
    shortLabel: 'Cyber Warfare',
    guide: 'Darker crimson = higher offensive, intelligence, and critical-infrastructure cyber defense capability.',
    colorRampLight: ['#E2E8F0', '#FECDD3', '#FDA4AF', '#E11D48', '#9F1239', '#4C0519'],
    colorRampDark: ['#1E293B', '#4C0519', '#881337', '#BE123C', '#F43F5E', '#FDA4AF'],
  },
};

interface CuratedSpaceTech {
  agency: string;
  status: SpaceCapabilityTier;
  human: boolean;
  lunarMars: boolean;
  spaceNote: string;
  sats: number;
  aiScore: number;
  aiNote: string;
  semiHub: boolean;
  semiRole: string;
  semiScore: number;
  cyberScore: number;
  cyberNote: string;
}

const CURATED_SPACE_TECH: Record<string, CuratedSpaceTech> = {
  USA: {
    agency: 'NASA / US Space Force',
    status: 'Human Spaceflight & Deep Space',
    human: true,
    lunarMars: true,
    spaceNote: 'Artemis lunar program, Perseverance Mars rover, SpaceX Starship/Falcon 9 reusable orbital leadership.',
    sats: 7850,
    aiScore: 99,
    aiNote: 'Global frontier AI leader (OpenAI, Google DeepMind US, Anthropic, Meta, NVIDIA compute ecosystem).',
    semiHub: true,
    semiRole: 'Chip Design, EDA & Domestic Fab Hub (NVIDIA, Intel, AMD, TSMC-AZ)',
    semiScore: 95,
    cyberScore: 99,
    cyberNote: 'US Cyber Command & NSA — full-spectrum global intelligence, deterrence, and cloud cyber defense.',
  },
  CHN: {
    agency: 'CNSA (China National Space Admin.)',
    status: 'Human Spaceflight & Deep Space',
    human: true,
    lunarMars: true,
    spaceNote: 'Tiangong crewed space station, Chang’e lunar sample returns, Tianwen-1 Mars rover, BeiDou navigation.',
    sats: 920,
    aiScore: 93,
    aiNote: 'Massive AI patent volume, multimodal models, robotics, EV autonomy, and hyperscale cloud infrastructure.',
    semiHub: true,
    semiRole: 'Mature-Node Foundry & Packaging Scale (SMIC, Hua Hong, YMTC)',
    semiScore: 86,
    cyberScore: 95,
    cyberNote: 'PLA Information Support Force & MSS — large-scale state cyber espionage and infrastructure capabilities.',
  },
  RUS: {
    agency: 'Roscosmos',
    status: 'Human Spaceflight & Deep Space',
    human: true,
    lunarMars: true,
    spaceNote: 'Soyuz human spaceflight legacy, ISS partner, GLONASS navigation constellation, deep-space heritage.',
    sats: 245,
    aiScore: 67,
    aiNote: 'Strong theoretical mathematics, Yandex/Sber domestic AI models, constrained by export controls.',
    semiHub: false,
    semiRole: 'Legacy defense-node fabs; reliant on external chip supply',
    semiScore: 28,
    cyberScore: 94,
    cyberNote: 'GRU/FSB/SVR advanced persistent cyber units with proven hybrid warfare and infrastructure reach.',
  },
  IND: {
    agency: 'ISRO (Indian Space Research Org.)',
    status: 'Human Spaceflight & Deep Space',
    human: true,
    lunarMars: true,
    spaceNote: 'Chandrayaan-3 Lunar South Pole lander, Mars Orbiter Mission, Aditya-L1 solar probe & Gaganyaan crewed program.',
    sats: 118,
    aiScore: 82,
    aiNote: 'World’s largest software & AI engineering talent pool, Digital Public Infrastructure (DPI), Bengaluru startups.',
    semiHub: true,
    semiRole: 'Emerging Fab & OSAT Hub (Tata-PSMC Dholera, Micron Sanand, global VLSI design)',
    semiScore: 62,
    cyberScore: 80,
    cyberNote: 'CERT-In & Defence Cyber Agency — rapidly expanding cyber defense and regional intelligence operations.',
  },
  JPN: {
    agency: 'JAXA (Japan Aerospace Exploration Agency)',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'SLIM pinpoint lunar lander, Hayabusa2 asteroid sample return, H3 rocket & ISS Kibo laboratory module.',
    sats: 212,
    aiScore: 86,
    aiNote: 'Robotics, industrial automation, supercomputing (Fugaku), and enterprise AI deployment.',
    semiHub: true,
    semiRole: 'Wafer Materials, Equipment & Foundry Hub (Tokyo Electron, Rapidus, Sony, TSMC Kumamoto)',
    semiScore: 90,
    cyberScore: 81,
    cyberNote: 'Active Cyber Defense expansion aligned with US-Japan alliance and critical infrastructure resilience.',
  },
  GBR: {
    agency: 'UK Space Agency / ESA',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'OneWeb mega-constellation operator, Surrey small-sat pioneer, ESA Rosalind Franklin Mars rover lead.',
    sats: 685,
    aiScore: 91,
    aiNote: 'Google DeepMind London, Oxford/Cambridge AI research, fintech & AI Safety Institute leadership.',
    semiHub: true,
    semiRole: 'Processor Architecture & Compound Chip Hub (ARM Cambridge, Wales compound semis)',
    semiScore: 72,
    cyberScore: 94,
    cyberNote: 'GCHQ & National Cyber Force — Five Eyes Tier 1 offensive and signals-intelligence powerhouse.',
  },
  FRA: {
    agency: 'CNES / ESA',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'Ariane 6 European launchpad in Kourou, Thales/Airbus satellites, ESA lunar & Martian instruments.',
    sats: 148,
    aiScore: 88,
    aiNote: 'Mistral AI, Paris generative AI startup hub, quantum computing & aerospace engineering.',
    semiHub: true,
    semiRole: 'European Chip & Substrate Hub (STMicroelectronics Crolles, Soitec SOI wafers)',
    semiScore: 74,
    cyberScore: 90,
    cyberNote: 'ANSSI & COMCYBER — sovereign European offensive cyber doctrine and military-grade defense.',
  },
  DEU: {
    agency: 'DLR / ESA',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'ESA European Service Module (Artemis Orion) engineering, radar satellites & micro-launcher startups.',
    sats: 108,
    aiScore: 87,
    aiNote: 'Industrial AI, autonomous automotive software, SAP, Max Planck & Fraunhofer deep-tech research.',
    semiHub: true,
    semiRole: 'Europe’s Largest Chip Cluster (Silicon Saxony Dresden: Infineon, Bosch, GlobalFoundries, ESMC)',
    semiScore: 84,
    cyberScore: 86,
    cyberNote: 'BSI & Bundeswehr CIR — advanced industrial cyber resilience and NATO cyber defense pillar.',
  },
  KOR: {
    agency: 'KASA (Korea AeroSpace Admin.)',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'Danuri lunar orbiter, indigenous Nuri orbital rocket, sovereign military reconnaissance satellites.',
    sats: 58,
    aiScore: 90,
    aiNote: 'World #1 R&D-to-GDP intensity, Naver/Samsung AI, robotics density, and ultra-fast 5G/6G networks.',
    semiHub: true,
    semiRole: 'Global Memory & Leading-Edge Foundry Hub (Samsung Electronics, SK Hynix HBM)',
    semiScore: 96,
    cyberScore: 87,
    cyberNote: 'High-readiness cyber defense command countering persistent state threats on the Korean Peninsula.',
  },
  TWN: {
    agency: 'TASA (Taiwan Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Formosat Earth-observation constellation and sovereign resilient LEO communications program.',
    sats: 24,
    aiScore: 89,
    aiNote: 'AI server hardware backbone (Foxconn, Quanta, ASUS) powering global data centers.',
    semiHub: true,
    semiRole: 'World #1 Advanced Foundry Hub (TSMC — >60% global foundry & >90% leading-edge chips)',
    semiScore: 99,
    cyberScore: 83,
    cyberNote: 'Battle-tested national cyber defense protecting democratic infrastructure and chip IP daily.',
  },
  NLD: {
    agency: 'NSO / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Hosts ESTEC (ESA’s primary technical center), atmospheric Earth-observation sensors & cubesats.',
    sats: 36,
    aiScore: 86,
    aiNote: 'High-tech photonics, quantum computing (Delft QuTech), agri-tech AI & European cloud hubs.',
    semiHub: true,
    semiRole: 'Global EUV Lithography Monopoly (ASML Veldhoven, NXP Semiconductors, ASM)',
    semiScore: 97,
    cyberScore: 88,
    cyberNote: 'AIVD/MIVD & NCSC — elite NATO cyber intelligence and counter-espionage operations.',
  },
  ISR: {
    agency: 'ISA (Israel Space Agency)',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'Shavit indigenous orbital launcher, Beresheet lunar mission & high-resolution Ofek recon satellites.',
    sats: 34,
    aiScore: 92,
    aiNote: 'Highest deep-tech startups per capita globally, AI/vision (Mobileye), autonomous systems & biotech.',
    semiHub: true,
    semiRole: 'Chip R&D & Fab Hub (Intel Fab 28 Kiryat Gat, NVIDIA Mellanox networking silicon)',
    semiScore: 82,
    cyberScore: 96,
    cyberNote: 'Unit 8200 & National Cyber Directorate — Tier 1 global cyber warfare, intel & commercial security leader.',
  },
  ITA: {
    agency: 'ASI / ESA',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'Vega orbital rocket lead, built >40% of ISS habitable volume, COSMO-SkyMed radar satellites.',
    sats: 82,
    aiScore: 78,
    aiNote: 'Leonardo HPC supercomputing, aerospace automation, robotics & industrial engineering.',
    semiHub: true,
    semiRole: 'Power & Automotive Silicon Hub (STMicroelectronics Agrate/Catania SiC fabs)',
    semiScore: 71,
    cyberScore: 80,
    cyberNote: 'ACN National Cybersecurity Agency & NATO cyber exercise contributor.',
  },
  CAN: {
    agency: 'CSA (Canadian Space Agency)',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'Canadarm robotics, Artemis II lunar astronaut partner, RADARSAT Earth-observation constellation.',
    sats: 64,
    aiScore: 89,
    aiNote: 'Foundational deep-learning pioneers (Toronto, Montreal MILA, Edmonton), Cohere & quantum hubs.',
    semiHub: false,
    semiRole: 'Photonics, compound chip R&D & North American supply-chain partner',
    semiScore: 46,
    cyberScore: 88,
    cyberNote: 'CSE (Five Eyes partner) — strong signals intelligence and North American critical infrastructure defense.',
  },
  ARE: {
    agency: 'UAESA / MBRSC',
    status: 'Lunar & Planetary Missions',
    human: false,
    lunarMars: true,
    spaceNote: 'Hope Mars Orbiter (first Arab interplanetary mission), Rashid lunar rover & UAE Astronaut Programme.',
    sats: 26,
    aiScore: 84,
    aiNote: 'Massive sovereign AI compute investment (G42, Falcon LLM, MBZUAI) and smart-city digitization.',
    semiHub: false,
    semiRole: 'Sovereign capital investor in global foundries & AI data centers',
    semiScore: 40,
    cyberScore: 79,
    cyberNote: 'Advanced Gulf cyber defense capabilities protecting finance, energy, and aviation networks.',
  },
  SGP: {
    agency: 'OSTIn (Office for Space Tech.)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Equatorial Earth-observation SAR microsatellites and Asia-Pacific space finance hub.',
    sats: 28,
    aiScore: 91,
    aiNote: 'Asia’s premier AI governance, sovereign supercomputing, fintech & deep-tech R&D center.',
    semiHub: true,
    semiRole: 'Precision Wafer Foundry & Memory Hub (~10% global chip output: GlobalFoundries, Micron, UMC)',
    semiScore: 88,
    cyberScore: 86,
    cyberNote: 'CSA Singapore & DIS — Tier 2 digital defense leader safeguarding global maritime and financial hubs.',
  },
  MYS: {
    agency: 'MYSA (Malaysian Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'MEASAT regional communications fleet and remote-sensing Earth observation satellites.',
    sats: 12,
    aiScore: 70,
    aiNote: 'Fast-growing Southeast Asian AI data center corridor (Johor) and electronics engineering.',
    semiHub: true,
    semiRole: 'Global Assembly, Testing & Packaging Hub (Penang & Kulim — ~13% global OSAT share)',
    semiScore: 83,
    cyberScore: 72,
    cyberNote: 'NACSA national cyber framework with strong regional ASEAN cybersecurity cooperation.',
  },
  IRL: {
    agency: 'Enterprise Ireland / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'EIRSAT-1 national cubesat and European Space Agency aerospace software & components.',
    sats: 6,
    aiScore: 83,
    aiNote: 'European headquarters for Apple, Google, Meta, Microsoft & major cloud AI infrastructure.',
    semiHub: true,
    semiRole: 'European EUV Logic Fab Hub (Intel Fab 34 Leixlip, Analog Devices Limerick)',
    semiScore: 78,
    cyberScore: 75,
    cyberNote: 'NCSC Ireland expanding rapidly to protect trans-Atlantic subsea cables and EU data centers.',
  },
  BEL: {
    agency: 'BELSPO / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'ESA PROBA satellite fleet testing, Redu ground station & European space instrumentation.',
    sats: 14,
    aiScore: 80,
    aiNote: 'Deep-tech R&D, biotech AI, photonics and EU digital policy hub in Brussels.',
    semiHub: true,
    semiRole: 'Global Sub-2nm Semiconductor R&D Center (IMEC Leuven — world’s leading chip research institute)',
    semiScore: 82,
    cyberScore: 80,
    cyberNote: 'CCB & NATO cyber resilience hub headquartered alongside EU/NATO institutions.',
  },
  AUS: {
    agency: 'Australian Space Agency',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Deep Space Network (Canberra), lunar rover partnership with NASA & equatorial launchpads.',
    sats: 42,
    aiScore: 83,
    aiNote: 'Quantum computing (Sydney), enterprise SaaS (Atlassian, Canva), mining automation & AI.',
    semiHub: false,
    semiRole: 'Quantum silicon R&D and critical semiconductor minerals supplier',
    semiScore: 38,
    cyberScore: 89,
    cyberNote: 'Australian Signals Directorate (Five Eyes) — high-end Indo-Pacific cyber defense and ops.',
  },
  ESP: {
    agency: 'AEE (Spanish Space Agency) / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Miura private reusable rocket development, Madrid Deep Space Complex & Hispasat fleet.',
    sats: 48,
    aiScore: 78,
    aiNote: 'MareNostrum 5 EuroHPC supercomputer, Barcelona tech hub & renewable grid AI.',
    semiHub: false,
    semiRole: 'Growing European photonics & RISC-V chip design ecosystem',
    semiScore: 44,
    cyberScore: 81,
    cyberNote: 'CCN-CERT & Joint Cyberspace Command — strong NATO/EU cyber defense posture.',
  },
  SWE: {
    agency: 'SNSA (Swedish National Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Esrange Arctic orbital launchpad (mainland Europe’s first orbital port) & ESA research.',
    sats: 22,
    aiScore: 87,
    aiNote: 'Stockholm unicorn factory (Spotify, Klarna, Lovable/AI startups), Ericsson 5G/6G R&D.',
    semiHub: false,
    semiRole: 'Silicon carbide power chips & Nordic telecom silicon design',
    semiScore: 48,
    cyberScore: 84,
    cyberNote: 'FRA & NATO Nordic cyber intelligence with strong telecom and defense cyber resilience.',
  },
  CHE: {
    agency: 'SSO / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Payload fairings (Beyond Gravity), ClearSpace orbital debris removal & precision space instruments.',
    sats: 20,
    aiScore: 90,
    aiNote: 'World #1 Global Innovation Index leader, ETH Zurich AI/robotics, biotech & Zurich Google AI hub.',
    semiHub: false,
    semiRole: 'Precision semiconductor equipment, sensors & MEMS design',
    semiScore: 54,
    cyberScore: 82,
    cyberNote: 'NCSC Switzerland — high-security financial, diplomatic, and critical infrastructure defense.',
  },
  FIN: {
    agency: 'Business Finland / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'ICEYE world-leading SAR radar microsatellite constellation & Nordic space analytics.',
    sats: 36,
    aiScore: 85,
    aiNote: 'LUMI European AI supercomputer, Nokia 6G research, quantum computers (IQM) & gaming tech.',
    semiHub: false,
    semiRole: 'Silicon wafers (Okmetic) & quantum/telecom chip engineering',
    semiScore: 46,
    cyberScore: 83,
    cyberNote: 'High-trust total-defense cyber resilience safeguarding NATO’s northeastern flank.',
  },
  NZL: {
    agency: 'New Zealand Space Agency',
    status: 'Orbital Launch Capable',
    human: false,
    lunarMars: false,
    spaceNote: 'Mahia Peninsula orbital launchpad (Rocket Lab Electron — top global small-sat launch cadence).',
    sats: 18,
    aiScore: 76,
    aiNote: 'Aerospace engineering, agri-tech AI, VFX rendering tech (Wētā) & clean software exports.',
    semiHub: false,
    semiRole: 'Aerospace avionics & specialized photonics',
    semiScore: 26,
    cyberScore: 80,
    cyberNote: 'GCSB (Five Eyes partner) — strong South Pacific cyber intelligence and defense.',
  },
  IRN: {
    agency: 'Iranian Space Agency (ISA)',
    status: 'Orbital Launch Capable',
    human: false,
    lunarMars: false,
    spaceNote: 'Indigenous Simorgh and Qaem-100 orbital rockets deploying domestic imaging satellites.',
    sats: 14,
    aiScore: 56,
    aiNote: 'Strong domestic STEM graduates and engineering talent, heavily restricted by sanctions.',
    semiHub: false,
    semiRole: 'Sanctioned; reliant on secondary markets for semiconductors',
    semiScore: 18,
    cyberScore: 86,
    cyberNote: 'Tier 2 state-backed offensive cyber units targeting regional energy and financial infrastructure.',
  },
  PRK: {
    agency: 'NATA (National Aerospace Tech. Admin.)',
    status: 'Orbital Launch Capable',
    human: false,
    lunarMars: false,
    spaceNote: 'Chollima-1 orbital launch capability deploying military reconnaissance satellite Malligyong-1.',
    sats: 3,
    aiScore: 28,
    aiNote: 'Isolated domestic intranet with state-directed military software & cryptography units.',
    semiHub: false,
    semiRole: 'No commercial semiconductor manufacturing',
    semiScore: 5,
    cyberScore: 85,
    cyberNote: 'Lazarus Group & RGB — notorious Tier 2 offensive cyber espionage and financial theft ops.',
  },
  TUR: {
    agency: 'TUA (Turkish Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Türksat 6A indigenous communications satellite, Gokturk recon fleet & planned lunar hard-lander.',
    sats: 16,
    aiScore: 72,
    aiNote: 'Autonomous UAV AI (Baykar), defense electronics (ASELSAN) & Istanbul gaming/fintech scene.',
    semiHub: false,
    semiRole: 'Defense-grade radar/GaN chip R&D; commercial importer',
    semiScore: 34,
    cyberScore: 78,
    cyberNote: 'USOM & NATO Cyber Defence contributor with strong defense-industrial cyber capabilities.',
  },
  SAU: {
    agency: 'Saudi Space Agency',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Saudi astronauts on Axiom ISS missions, Arabsat fleet & sovereign Earth-observation investments.',
    sats: 18,
    aiScore: 77,
    aiNote: 'Multi-billion dollar sovereign AI compute funds (SDAIA, Alat) and KAUST supercomputing.',
    semiHub: false,
    semiRole: 'Strategic sovereign investor targeting semiconductor packaging & AI chips',
    semiScore: 32,
    cyberScore: 81,
    cyberNote: 'National Cybersecurity Authority (NCA) — top-ranked global cyber defense readiness in MENA.',
  },
  BRA: {
    agency: 'AEB (Brazilian Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Alcântara equatorial launch center, CBERS Earth-observation satellites & Amazonia-1.',
    sats: 26,
    aiScore: 71,
    aiNote: 'Latin America’s largest fintech (Pix, Nubank), agri-tech AI & aerospace (Embraer).',
    semiHub: false,
    semiRole: 'Regional assembly/packaging plants (HT Micron, Smart Modular)',
    semiScore: 36,
    cyberScore: 73,
    cyberNote: 'CDCiber Army Cyber Command protecting South America’s largest digital banking network.',
  },
  VNM: {
    agency: 'VNSC (Vietnam National Space Center)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'VNREDSat & MicroDragon Earth-observation fleet built with Japanese aerospace partners.',
    sats: 6,
    aiScore: 68,
    aiNote: 'Fast-growing AI engineering workforce, FPT/Viettel tech & NVIDIA R&D partnerships.',
    semiHub: true,
    semiRole: 'Fast-Growing Chip Packaging & Test Hub (Intel Saigon ATP, Amkor Bac Ninh, Marvell design)',
    semiScore: 70,
    cyberScore: 74,
    cyberNote: 'Command 86 cyber operations unit with advancing regional cyber defense capabilities.',
  },
  PHL: {
    agency: 'PhilSA (Philippine Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Diwata & Maya microsatellites focused on typhoon disaster monitoring and maritime tracking.',
    sats: 6,
    aiScore: 61,
    aiNote: 'Large digital services, enterprise cloud operations & Southeast Asian tech workforce.',
    semiHub: true,
    semiRole: 'Major Semiconductor Assembly & Test Exporter (electronics = >50% of national exports)',
    semiScore: 66,
    cyberScore: 62,
    cyberNote: 'Expanding maritime and critical-infrastructure cyber defense with Indo-Pacific allies.',
  },
  UKR: {
    agency: 'SSAU (State Space Agency of Ukraine)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Historic rocket-engine engineering (Yuzhmash) & battlefield satellite-enabled drone integration.',
    sats: 8,
    aiScore: 72,
    aiNote: 'World-leading battlefield drone AI, resilient Diia digital government & strong software engineering.',
    semiHub: false,
    semiRole: 'Neon gas purification heritage; chip importer',
    semiScore: 22,
    cyberScore: 88,
    cyberNote: 'Battle-hardened Tier 2 cyber defense and counter-operations built under sustained conflict.',
  },
  POL: {
    agency: 'POLSA (Polish Space Agency) / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'ESA member, Iceye Polish co-founded radar sats & growing European small-satellite industry.',
    sats: 14,
    aiScore: 76,
    aiNote: 'Central Europe’s largest software engineering hub, AI audio/gaming (ElevenLabs roots, CD Projekt).',
    semiHub: false,
    semiRole: 'Growing EU semiconductor packaging & automotive electronics ecosystem',
    semiScore: 42,
    cyberScore: 81,
    cyberNote: 'Cyberspace Defense Forces — frontline NATO eastern-flank cyber shield.',
  },
  EST: {
    agency: 'Estonian Space Office / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'ESTCube solar-sail pioneers and ESA space cybersecurity contributor.',
    sats: 4,
    aiScore: 81,
    aiNote: 'World benchmark for e-Governance, digital identity, AI public services & startup density.',
    semiHub: false,
    semiRole: 'Software & embedded electronics design',
    semiScore: 28,
    cyberScore: 86,
    cyberNote: 'Hosts NATO Cooperative Cyber Defence Centre of Excellence (CCDCOE) in Tallinn.',
  },
  NOR: {
    agency: 'Norwegian Space Agency / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Andøya orbital spaceport & Svalbard polar satellite ground station (KSAT world #1 ground network).',
    sats: 18,
    aiScore: 81,
    aiNote: 'Maritime autonomy, subsea robotics, clean-energy AI & high digital adoption.',
    semiHub: false,
    semiRole: 'Specialty wireless chips (Nordic Semiconductor)',
    semiScore: 44,
    cyberScore: 82,
    cyberNote: 'Norwegian Cyber Defence Force securing Arctic subsea cables and offshore energy grids.',
  },
  DNK: {
    agency: 'Danish Agency for Science / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'ESA precision star-trackers, climate monitoring instrumentation & Danish astronauts.',
    sats: 12,
    aiScore: 84,
    aiNote: 'Gefion sovereign AI supercomputer, biotech AI, green-energy tech & Niels Bohr quantum hub.',
    semiHub: false,
    semiRole: 'Quantum photonics & industrial sensor engineering',
    semiScore: 38,
    cyberScore: 82,
    cyberNote: 'CFCS — strong Nordic/NATO cyber resilience and subsea infrastructure defense.',
  },
  AUT: {
    agency: 'FFG / ESA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Thermal insulation & satellite propulsion hardware for major ESA deep-space probes.',
    sats: 8,
    aiScore: 78,
    aiNote: 'Industrial robotics, Vienna quantum cryptography & Central European deep-tech R&D.',
    semiHub: false,
    semiRole: 'Power semiconductors & IC substrates (Infineon Villach, AT&S)',
    semiScore: 56,
    cyberScore: 76,
    cyberNote: 'Robust EU-aligned infrastructure cyber resilience and industrial security.',
  },
  ARG: {
    agency: 'CONAE',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'SAOCOM radar satellites, ARSAT telecom fleet & Satellogic Earth-observation constellation.',
    sats: 44,
    aiScore: 68,
    aiNote: 'South American software engineering powerhouse (Mercado Libre, Globant) & nuclear/space R&D.',
    semiHub: false,
    semiRole: 'Chip importer with niche industrial electronics',
    semiScore: 20,
    cyberScore: 65,
    cyberNote: 'Developing national cyber defense across financial and public-sector systems.',
  },
  MEX: {
    agency: 'AEM (Mexican Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Mexsat telecommunications fleet and NASA Artemis lunar micro-rover collaboration.',
    sats: 14,
    aiScore: 66,
    aiNote: 'Guadalajara & Monterrey nearshoring tech hubs, automotive/electronics assembly.',
    semiHub: false,
    semiRole: 'Growing North American semiconductor assembly & testing (ATP) nearshoring',
    semiScore: 46,
    cyberScore: 66,
    cyberNote: 'Regional cyber resilience improving across North American manufacturing corridors.',
  },
  IDN: {
    agency: 'BRIN / LAPAN',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'SATRIA-1 high-throughput archipelago broadband satellite & LAPAN imaging microsatellites.',
    sats: 22,
    aiScore: 66,
    aiNote: 'Southeast Asia’s largest digital economy, super-apps, fintech & expanding AI cloud hubs.',
    semiHub: false,
    semiRole: 'Nickel/critical mineral supplier & electronics assembly',
    semiScore: 30,
    cyberScore: 68,
    cyberNote: 'BSSN National Cyber and Crypto Agency modernizing archipelago infrastructure defense.',
  },
  THA: {
    agency: 'GISTDA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'THEOS-2 high-resolution Earth observation & Thaicom regional communications satellites.',
    sats: 12,
    aiScore: 65,
    aiNote: 'Regional EV/electronics manufacturing automation & expanding cloud data centers.',
    semiHub: false,
    semiRole: 'Hard-drive, PCB & secondary semiconductor assembly operations',
    semiScore: 42,
    cyberScore: 69,
    cyberNote: 'NCSA Thailand advancing banking and ASEAN regional cyber defense readiness.',
  },
  EGY: {
    agency: 'EgSA (Egyptian Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Hosts African Space Agency HQ in Cairo, MisrSat-2 & Nilesat broadcast constellation.',
    sats: 12,
    aiScore: 58,
    aiNote: 'Cairo startup & telecom engineering hub with growing regional AI talent.',
    semiHub: false,
    semiRole: 'Emerging analog/IC design centers in Cairo',
    semiScore: 24,
    cyberScore: 71,
    cyberNote: 'EG-CERT & military cyber units safeguarding Suez telecom cables and state networks.',
  },
  ZAF: {
    agency: 'SANSA (South African National Space Agency)',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'Hartebeesthoek deep-space tracking station, SKA radio telescope & maritime nanosats.',
    sats: 14,
    aiScore: 64,
    aiNote: 'Africa’s leading fintech, enterprise cloud & radio-astronomy big-data hub.',
    semiHub: false,
    semiRole: 'Chip importer; specialized mining & telecom electronics',
    semiScore: 22,
    cyberScore: 70,
    cyberNote: 'Regional African cybersecurity leader protecting banking and telecom hubs.',
  },
  NGA: {
    agency: 'NASRDA',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'NigeriaSat Earth-observation series and NigComSat-1R West African communications satellite.',
    sats: 6,
    aiScore: 57,
    aiNote: 'Lagos fintech & developer boom (Flutterwave, Paystack) driving African AI startups.',
    semiHub: false,
    semiRole: 'Chip importer; digital software and fintech focus',
    semiScore: 14,
    cyberScore: 64,
    cyberNote: 'ngCERT expanding cyber defense for West Africa’s largest digital banking market.',
  },
  PAK: {
    agency: 'SUPARCO',
    status: 'Satellite Operator',
    human: false,
    lunarMars: false,
    spaceNote: 'PRSS-1 Earth observation, PakSat-MM1 telecom & iCube-Qamar lunar cubesat aboard Chang’e-6.',
    sats: 8,
    aiScore: 54,
    aiNote: 'Large freelance software engineering pool and expanding domestic IT exports.',
    semiHub: false,
    semiRole: 'Chip importer',
    semiScore: 12,
    cyberScore: 72,
    cyberNote: 'Active military cyber defense and South Asian regional intelligence capabilities.',
  },
};

function getCyberTier(score: number): CyberCapabilityTier {
  if (score >= 90) return 'Tier 1 Cyber Superpower';
  if (score >= 76) return 'Tier 2 Advanced Operations';
  if (score >= 56) return 'Tier 3 Regional Capability';
  return 'Defensive / Developing';
}

function hashUnit(iso3: string, salt: number): number {
  let h = salt;
  for (let i = 0; i < iso3.length; i++) {
    h = (h * 41 + iso3.charCodeAt(i)) % 1000;
  }
  return h / 1000; // 0..1
}

export function buildSpaceTechProfileRaw(
  iso3: string,
  name: string,
  region: Region,
  gdpBillions: number,
  perCapitaUsd: number,
  militaryScore: number,
  educationPillar: number
): SpaceTechProfile {
  const curated = CURATED_SPACE_TECH[iso3];
  if (curated) {
    return {
      spaceAgency: curated.agency,
      spaceStatus: curated.status,
      hasHumanSpaceflight: curated.human,
      hasLunarMarsMissions: curated.lunarMars,
      spaceHighlights: curated.spaceNote,
      activeSatellites: curated.sats,
      aiTechScore: curated.aiScore,
      aiTechRank: 1, // Computed globally across all 197 nations in countries.ts
      aiTechHighlights: curated.aiNote,
      isSemiconductorHub: curated.semiHub,
      semiconductorRole: curated.semiRole,
      semiconductorScore: curated.semiScore,
      cyberCapabilityScore: curated.cyberScore,
      cyberTier: getCyberTier(curated.cyberScore),
      cyberHighlights: curated.cyberNote,
    };
  }

  const jitter = hashUnit(iso3, 29);
  const wealthFactor = Math.min(1, Math.log10(Math.max(400, perCapitaUsd) / 400) / Math.log10(200));
  const scaleFactor = Math.min(1, Math.log10(Math.max(1, gdpBillions)) / Math.log10(1500));

  const isSatOperator = gdpBillions >= 45 || (region === 'Europe' && gdpBillions >= 18);
  const spaceStatus: SpaceCapabilityTier = isSatOperator
    ? 'Satellite Operator'
    : 'Emerging / Partner';

  const activeSatellites = isSatOperator
    ? Math.max(1, Math.round(1 + scaleFactor * 7 + jitter * 4))
    : gdpBillions >= 12 && jitter > 0.55
      ? 1
      : 0;

  const aiTechScore = Math.round(
    Math.max(
      14,
      Math.min(74, educationPillar * 0.48 + wealthFactor * 28 + scaleFactor * 16 + jitter * 8)
    )
  );

  const cyberCapabilityScore = Math.round(
    Math.max(
      16,
      Math.min(72, militaryScore * 0.42 + aiTechScore * 0.44 + wealthFactor * 12 + jitter * 6)
    )
  );

  const semiconductorScore = Math.round(
    Math.max(4, Math.min(34, wealthFactor * 16 + scaleFactor * 14 + jitter * 6))
  );

  const spaceAgency = isSatOperator
    ? `${name} Space Program${region === 'Europe' ? ' / ESA Partner' : ''}`
    : `${name} Telecom & Space Directorate`;

  const spaceHighlights = isSatOperator
    ? `Operates national communications or Earth-observation satellites with international launch partners.`
    : `Relies on international commercial satellite networks and regional space-data partnerships.`;

  const aiTechHighlights =
    aiTechScore >= 55
      ? `Expanding cloud adoption, STEM university pipelines, and regional digital services in ${region}.`
      : `Developing digital public infrastructure, mobile broadband, and early-stage software ecosystem.`;

  const cyberHighlights =
    cyberCapabilityScore >= 56
      ? `National CERT and defense units focused on banking, telecom, and government network resilience.`
      : `Foundational defensive cybersecurity units focused on national telecom and public-sector protection.`;

  return {
    spaceAgency,
    spaceStatus,
    hasHumanSpaceflight: false,
    hasLunarMarsMissions: false,
    spaceHighlights,
    activeSatellites,
    aiTechScore,
    aiTechRank: 1, // Computed globally across all 197 nations in countries.ts
    aiTechHighlights,
    isSemiconductorHub: false,
    semiconductorRole: 'Import-dependent; consumer & industrial electronics user',
    semiconductorScore,
    cyberCapabilityScore,
    cyberTier: getCyberTier(cyberCapabilityScore),
    cyberHighlights,
  };
}

export function getSpaceTechNumericValue(
  st: SpaceTechProfile,
  key: SpaceTechSubMetric
): number {
  switch (key) {
    case 'aiTechScore':
      return st.aiTechScore;
    case 'activeSatellites':
      return st.activeSatellites;
    case 'semiconductorHubs':
      return st.semiconductorScore;
    case 'cyberWarfare':
      return st.cyberCapabilityScore;
    case 'spaceStatus':
      return st.spaceStatus === 'Human Spaceflight & Deep Space'
        ? 100
        : st.spaceStatus === 'Lunar & Planetary Missions'
          ? 80
          : st.spaceStatus === 'Orbital Launch Capable'
            ? 60
            : st.spaceStatus === 'Satellite Operator'
              ? 40
              : 15;
  }
}

export function formatSpaceTechValue(
  st: SpaceTechProfile,
  key: SpaceTechSubMetric
): string {
  switch (key) {
    case 'aiTechScore':
      return `${st.aiTechScore} / 100`;
    case 'activeSatellites':
      return `${st.activeSatellites.toLocaleString('en-US')} sats`;
    case 'semiconductorHubs':
      return st.isSemiconductorHub ? `Hub (${st.semiconductorScore})` : `${st.semiconductorScore}`;
    case 'cyberWarfare':
      return `${st.cyberCapabilityScore} / 100`;
    case 'spaceStatus':
      return st.spaceStatus === 'Human Spaceflight & Deep Space'
        ? 'Human + Deep Space'
        : st.spaceStatus === 'Lunar & Planetary Missions'
          ? 'Lunar / Mars'
          : st.spaceStatus;
  }
}
