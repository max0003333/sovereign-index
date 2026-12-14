import React from 'react';
import { ComputedCountry, ResourceKey } from '../../types';
import {
  formatBudget,
  formatCount,
  formatGdp,
  formatPerCapita,
  formatSignedTrade,
  getConflictBadgeClasses,
  iso2ToFlag,
} from '../../utils/metrics';
import { formatResourceValue } from '../../data/resourcesAndTrends';
import { formatVisitors } from '../../data/softPowerData';
import {
  formatAirPassengers,
  getCountryMegaHubs,
  getPassportMobilityTier,
} from '../../data/aviationData';
import {
  formatDistanceKm,
  getCountryLandCorridors,
} from '../../data/landTransportData';
import { getCostOfLivingLabel, getEnergyStatusTextClass } from './DossierHelpers';
import { getWatchlistStatusBadgeClasses } from '../../data/securityWatchlistData';
import { getNuclearTriadBadgeClasses } from '../../data/militaryAssets';

const StatRow: React.FC<{ label: string; value: React.ReactNode; sub?: string }> = ({
  label,
  value,
  sub,
}) => (
  <div className="flex items-baseline justify-between gap-3 py-2 border-b border-slate-100 dark:border-slate-800/70 last:border-b-0">
    <span className="text-xs text-slate-600 dark:text-slate-400">{label}</span>
    <div className="text-right">
      <div className="text-xs font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{sub}</div>
      )}
    </div>
  </div>
);

export const EconomyBasicsDeepDive: React.FC<{
  country: ComputedCountry;
  totalNations: number;
}> = ({ country, totalNations }) => {
  const worldGdpApprox = 110350;
  const globalSharePct = (country.gdpBillions / worldGdpApprox) * 100;

  return (
    <div className="space-y-3">
      <div>
        <StatRow
          label="Total Economy (Nominal GDP)"
          value={formatGdp(country.gdpBillions)}
          sub={`Rank #${country.ranks.gdp} of ${totalNations} · ${globalSharePct.toFixed(2)}% of world GDP`}
        />
        <StatRow
          label="Annual Economic Growth"
          value={
            <span
              className={
                country.gdpGrowth >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }
            >
              {country.gdpGrowth >= 0 ? '+' : ''}
              {country.gdpGrowth.toFixed(1)}% / yr
            </span>
          }
        />
        <StatRow
          label="Average Income (GDP Per Capita)"
          value={formatPerCapita(country.perCapitaUsd)}
          sub={`Rank #${country.ranks.perCapita} globally`}
        />
        <StatRow
          label="Hard Power Composite"
          value={`${country.hardPowerScore.toFixed(1)} / 100`}
          sub="Combined economic scale & defense strength"
        />
      </div>

      {country.influenceDrivers.length > 0 && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Key Economic & Geopolitical Strengths
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {country.influenceDrivers.join(' · ')}
          </p>
        </div>
      )}
    </div>
  );
};

export const LeadershipDeepDive: React.FC<{ country: ComputedCountry }> = ({ country }) => {
  const lead = country.leadership;
  return (
    <div className="space-y-3">
      <div>
        <StatRow label="Current Leader" value={lead.leaderName} sub={lead.leaderTitle} />
        <StatRow label="Government Type" value={lead.politicalSystem} />
        <StatRow
          label="Security & Stability Status"
          value={
            <span
              className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border font-sans ${getConflictBadgeClasses(
                lead.conflictStatus
              )}`}
            >
              {lead.conflictStatus}
            </span>
          }
        />
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
        {lead.conflictSummary}
      </p>
    </div>
  );
};

export const DemographicsDeepDive: React.FC<{
  country: ComputedCountry;
  totalNations: number;
}> = ({ country, totalNations }) => {
  const demo = country.demographics;
  return (
    <div className="space-y-3">
      <div>
        <StatRow
          label="Population Growth Rate"
          value={`${demo.populationGrowthPct >= 0 ? '+' : ''}${demo.populationGrowthPct.toFixed(2)}% / yr`}
        />
        <StatRow label="Median Age" value={`${demo.medianAge.toFixed(1)} years`} />
        <StatRow
          label="City vs. Rural Split"
          value={`${demo.urbanPct.toFixed(0)}% Urban · ${demo.ruralPct.toFixed(0)}% Rural`}
        />
        <StatRow
          label="Gender Balance"
          value={`${demo.malePct.toFixed(1)}% Male · ${demo.femalePct.toFixed(1)}% Female`}
          sub={`${demo.sexRatioMalePer100Female.toFixed(1)} males per 100 females`}
        />
        <StatRow
          label="Single Adults & Households"
          value={`${demo.singleAdultPct.toFixed(0)}% Single · ${demo.avgHouseholdSize.toFixed(1)} avg size`}
          sub={`${demo.householdProfileLabel} · Avg first marriage age ${demo.avgAgeFirstMarriage.toFixed(1)}`}
        />
        <StatRow
          label="LGBTQ+ Legal Recognition"
          value={demo.lgbtqLegalStatus}
          sub={`Equality score ${demo.lgbtqEqualityScore.toFixed(0)}/100 (Rank #${demo.lgbtqEqualityRank} of ${totalNations})${
            demo.lgbtqAdultSharePct !== null ? ` · Survey est. ${demo.lgbtqAdultSharePct}%` : ''
          }`}
        />
      </div>
    </div>
  );
};

export const LivingStandardsDeepDive: React.FC<{
  country: ComputedCountry;
  totalNations: number;
}> = ({ country, totalNations }) => {
  const living = country.livingStandards;
  return (
    <div>
      <StatRow label="Average Life Expectancy" value={`${living.lifeExpectancy.toFixed(1)} years`} />
      <StatRow label="Healthcare Quality" value={`${living.healthcareIndex.toFixed(0)} / 100`} />
      <StatRow label="Education Access & Quality" value={`${living.educationIndex.toFixed(0)} / 100`} />
      <StatRow
        label="Peace & Personal Safety"
        value={`Rank #${living.peaceSafetyRank} of ${totalNations}`}
        sub={`Safety score ${living.peaceSafetyScore.toFixed(0)} / 100`}
      />
      <StatRow
        label="Cost of Living"
        value={`${getCostOfLivingLabel(living.costOfLivingIndex)} (${living.costOfLivingIndex.toFixed(0)})`}
        sub="Baseline: New York City = 100"
      />
    </div>
  );
};

export const TradeDeepDive: React.FC<{
  country: ComputedCountry;
  partnerCountries: ComputedCountry[];
  onSelectCountry: (country: ComputedCountry) => void;
}> = ({ country, partnerCountries, onSelectCountry }) => {
  const trade = country.trade;
  return (
    <div className="space-y-3.5">
      <div>
        <StatRow label="Annual Exports" value={formatGdp(trade.exportsBillions)} />
        <StatRow label="Annual Imports" value={formatGdp(trade.importsBillions)} />
        <StatRow
          label="Trade Balance"
          value={
            <span
              className={
                trade.tradeBalanceBillions >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }
            >
              {formatSignedTrade(trade.tradeBalanceBillions)}
            </span>
          }
          sub={trade.tradeBalanceBillions >= 0 ? 'Net Exporter' : 'Net Importer'}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
            Main Exports
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {trade.topExports.join(' · ')}
          </p>
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
            Main Imports
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {trade.topImports.join(' · ')}
          </p>
        </div>
      </div>

      {partnerCountries.length > 0 && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
            Top Trading Partners
          </div>
          <div className="flex flex-wrap gap-1.5">
            {partnerCountries.map((p) => (
              <button
                key={p.iso3}
                type="button"
                onClick={() => onSelectCountry(p)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-blue-500 rounded-md transition-colors cursor-pointer"
              >
                <span aria-hidden="true">{iso2ToFlag(p.iso2)}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const MilitaryDeepDive: React.FC<{
  country: ComputedCountry;
  totalNations: number;
}> = ({ country, totalNations }) => {
  const mil = country.militaryBreakdown;
  const nuclearText =
    mil.nuclearStatus === 'Confirmed'
      ? mil.nuclearWarheads > 0
        ? `Confirmed (~${formatCount(mil.nuclearWarheads)} warheads)`
        : 'Confirmed Nuclear Deterrent'
      : mil.nuclearStatus === 'NATO Sharing'
        ? 'NATO Nuclear Sharing'
        : 'Non-Nuclear State';

  return (
    <div>
      <StatRow
        label="Military Strength Score"
        value={`${country.militaryScore.toFixed(1)} / 100`}
        sub={`Rank #${country.ranks.military} of ${totalNations}`}
      />
      <StatRow label="Annual Defense Budget" value={formatBudget(mil.defenseBudgetB)} />
      <StatRow
        label="Active Military Personnel"
        value={`${formatCount(Math.round(mil.activePersonnelK * 1000))} troops`}
      />
      <StatRow label="Main Battle Tanks" value={formatCount(mil.tanks)} />
      <StatRow
        label="Military Aircraft"
        value={`${formatCount(mil.aircraft.total)} total`}
        sub={`${formatCount(mil.aircraft.fighters)} fighters · ${formatCount(mil.aircraft.helicopters)} helicopters · ${formatCount(mil.aircraft.transport)} transport`}
      />
      <StatRow label="Naval Fleet Vessels" value={formatCount(mil.navalFleet)} />
      <StatRow label="Nuclear Capability" value={nuclearText} />
      <StatRow
        label="Nuclear Triad Status"
        value={
          <span
            className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border font-sans ${getNuclearTriadBadgeClasses(
              mil.nuclearTriad.status
            )}`}
          >
            {mil.nuclearTriad.status}
          </span>
        }
      />

      {mil.nuclearTriad.status !== 'None' && (
        <div className="my-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span
              className={`px-2 py-0.5 rounded border ${
                mil.nuclearTriad.hasLandLeg
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-900 dark:text-slate-500 dark:border-slate-800'
              }`}
            >
              Land: {mil.nuclearTriad.hasLandLeg ? 'Active' : 'No'}
            </span>
            <span
              className={`px-2 py-0.5 rounded border ${
                mil.nuclearTriad.hasAirLeg
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-900 dark:text-slate-500 dark:border-slate-800'
              }`}
            >
              Air: {mil.nuclearTriad.hasAirLeg ? 'Active' : 'No'}
            </span>
            <span
              className={`px-2 py-0.5 rounded border ${
                mil.nuclearTriad.hasSeaLeg
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-900 dark:text-slate-500 dark:border-slate-800'
              }`}
            >
              Sea: {mil.nuclearTriad.hasSeaLeg ? 'Active' : 'No'}
            </span>
          </div>
          <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <div>
              <strong className="text-slate-800 dark:text-slate-100">Land:</strong>{' '}
              {mil.nuclearTriad.landSystems}
            </div>
            <div>
              <strong className="text-slate-800 dark:text-slate-100">Air:</strong>{' '}
              {mil.nuclearTriad.airSystems}
            </div>
            <div>
              <strong className="text-slate-800 dark:text-slate-100">Sea:</strong>{' '}
              {mil.nuclearTriad.seaSystems}
            </div>
          </div>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
          Terrorism Impact &amp; International Security Watchlist
        </div>
        <StatRow
          label="Terrorism Impact Score (GTI)"
          value={`${country.securityRisk.terrorismImpactScore.toFixed(1)} / 100`}
          sub={`GTI ${country.securityRisk.gtiRawScore.toFixed(2)} / 10 · Rank #${country.globalIndexRanks.terrorismImpact} of ${totalNations}`}
        />
        <StatRow
          label="Security Watchlist Status"
          value={
            <span
              className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border font-sans ${getWatchlistStatusBadgeClasses(
                country.securityRisk.watchlistStatus
              )}`}
            >
              {country.securityRisk.watchlistStatus}
            </span>
          }
        />
        <StatRow
          label="FATF AML/CFT Status"
          value={country.securityRisk.fatfStatus}
        />
        <StatRow
          label="UN / Multilateral Sanctions"
          value={country.securityRisk.isSanctionedWatchlist ? 'Sanctioned / Watchlist' : 'None Listed'}
        />
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-2">
          {country.securityRisk.benchmarkNote}
        </p>
      </div>
    </div>
  );
};

export const TechAndResourcesDeepDive: React.FC<{
  country: ComputedCountry;
  resourceRanks: Record<ResourceKey, number | null>;
  totalNations: number;
}> = ({ country, resourceRanks, totalNations }) => {
  const st = country.spaceTech;
  const res = country.resources;

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
          Space, AI, Chips & Cyber
        </div>
        <StatRow
          label="Space Agency & Tier"
          value={st.spaceAgency}
          sub={st.spaceStatus}
        />
        <StatRow
          label="Active Satellites in Orbit"
          value={formatCount(st.activeSatellites)}
          sub={st.spaceHighlights}
        />
        <StatRow
          label="AI & Tech Innovation"
          value={`${st.aiTechScore.toFixed(0)} / 100 (Rank #${st.aiTechRank}/${totalNations})`}
          sub={st.aiTechHighlights}
        />
        <StatRow
          label="Semiconductor Supply Role"
          value={st.isSemiconductorHub ? 'Global Chip Hub' : st.semiconductorRole}
          sub={`Supply-chain weight ${st.semiconductorScore.toFixed(0)} / 100`}
        />
        <StatRow
          label="Cybersecurity & Defense"
          value={`${st.cyberCapabilityScore.toFixed(0)} / 100 · ${st.cyberTier}`}
          sub={st.cyberHighlights}
        />
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Natural Resources & Energy
          </span>
          <span className={`text-xs font-semibold ${getEnergyStatusTextClass(res.energyIndependence)}`}>
            {res.energyIndependence}
          </span>
        </div>
        {(['oil', 'gas', 'gold', 'uranium', 'lithiumRareEarths'] as ResourceKey[]).map((key) => {
          const rk = resourceRanks[key];
          const labelMap: Record<ResourceKey, string> = {
            oil: 'Proven Crude Oil',
            gas: 'Natural Gas Reserves',
            gold: 'Gold Reserves & Output',
            uranium: 'Uranium Reserves',
            lithiumRareEarths: 'Lithium & Rare Earths',
          };
          return (
            <StatRow
              key={key}
              label={labelMap[key]}
              value={formatResourceValue(res, key)}
              sub={rk ? `Global Rank #${rk}` : undefined}
            />
          );
        })}
      </div>
    </div>
  );
};

export const TransportDeepDive: React.FC<{
  country: ComputedCountry;
  totalNations: number;
}> = ({ country, totalNations }) => {
  const av = country.aviation;
  const land = country.landTransport;
  const hubs = getCountryMegaHubs(country.iso3);
  const corridors = getCountryLandCorridors(country.iso3);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
          Air Travel & Passport Mobility
        </div>
        <StatRow
          label="Primary Airport Hub"
          value={`${av.primaryHubName} (${av.primaryHubIata})`}
          sub={`${formatAirPassengers(av.annualPassengersM)} annual passengers`}
        />
        <StatRow
          label="Passport Visa-Free Power"
          value={`${av.passportMobilityScore} / 197 destinations`}
          sub={getPassportMobilityTier(av.passportMobilityScore).label}
        />
        <StatRow
          label="Global Flight Connectivity"
          value={`${av.connectivityScore.toFixed(0)} / 100`}
          sub={`Rank #${av.connectivityRank} of ${totalNations} · ${av.majorAirlines.slice(0, 2).join(', ')}`}
        />
        {hubs.length > 0 && (
          <StatRow
            label="Top 25 World Mega-Hubs"
            value={hubs.map((h) => `${h.iata} (#${h.globalRank})`).join(' · ')}
          />
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
          Railways, High-Speed Rail & Highways
        </div>
        <StatRow
          label="Total Railway Network"
          value={formatDistanceKm(land.railNetworkKm)}
        />
        <StatRow
          label="High-Speed Rail"
          value={
            land.highSpeedRailKm > 0
              ? `${formatDistanceKm(land.highSpeedRailKm)} (${land.hsrTopSpeedKmh} km/h max)`
              : land.hsrStatusNote ?? 'None operational'
          }
        />
        <StatRow
          label="Paved Roads & Highways"
          value={formatDistanceKm(land.pavedRoadNetworkKm)}
        />
        <StatRow
          label="Infrastructure Quality"
          value={`${land.infrastructureQualityScore.toFixed(0)} / 100`}
          sub={`Rank #${land.infrastructureQualityRank} of ${totalNations} · EV & Metro ${land.evMetroTransitScore.toFixed(0)}/100`}
        />
        {corridors.length > 0 && (
          <StatRow
            label="Major Overland Corridors"
            value={corridors.map((c) => c.shortName).join(' · ')}
          />
        )}
      </div>
    </div>
  );
};

export const CultureSoftPowerDeepDive: React.FC<{
  country: ComputedCountry;
  totalNations: number;
}> = ({ country, totalNations }) => {
  const soft = country.softPowerBreakdown;
  const dims = [
    { label: 'Cinema & Film', data: soft.cinemaEntertainment },
    { label: 'Music & Pop Culture', data: soft.musicPopCulture },
    { label: 'Global Sports', data: soft.globalSports },
    {
      label: `Tourism (${formatVisitors(soft.tourismAppeal.annualVisitorsM)}/yr)`,
      data: soft.tourismAppeal,
    },
    { label: 'Cuisine, Language & Universities', data: soft.cuisineLanguageEdu },
    { label: 'Digital, Gaming & Global Brands', data: soft.digitalGamingBrands },
  ];

  return (
    <div className="space-y-2.5">
      <div className="text-xs text-slate-500 dark:text-slate-400">
        Overall Soft Power:{' '}
        <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
          {country.softPowerScore.toFixed(1)}/100
        </strong>{' '}
        (Rank #{country.ranks.softPower} of {totalNations})
      </div>
      {dims.map((item) => (
        <div
          key={item.label}
          className="py-2 border-b border-slate-100 dark:border-slate-800/70 last:border-b-0 space-y-1"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {item.data.score.toFixed(0)}/100
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-600 dark:bg-violet-400"
              style={{ width: `${Math.max(4, Math.min(100, item.data.score))}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            {item.data.highlights}
          </p>
        </div>
      ))}
    </div>
  );
};
