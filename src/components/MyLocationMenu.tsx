import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { ComputedCountry } from '../types';
import { iso2ToFlag } from '../utils/metrics';
import { getDetectionSourceLabel, LocationDetectionSource } from '../utils/visitorLocation';

interface MyLocationMenuProps {
  countries: ComputedCountry[];
  visitorIso3: string;
  detectionSource: LocationDetectionSource;
  onSelectLocation: (iso3: string) => void;
  onResetAutoDetect: () => void;
  onFocusOnMap?: () => void;
}

const QUICK_TEST_ISOS = ['USA', 'IND', 'GBR', 'DEU', 'JPN', 'BRA'];

export const MyLocationMenu: React.FC<MyLocationMenuProps> = ({
  countries,
  visitorIso3,
  detectionSource,
  onSelectLocation,
  onResetAutoDetect,
  onFocusOnMap,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentCountry = useMemo(
    () => countries.find((c) => c.iso3 === visitorIso3) ?? countries[0],
    [countries, visitorIso3]
  );

  const quickCountries = useMemo(() => {
    const byIso = new Map(countries.map((c) => [c.iso3, c]));
    return QUICK_TEST_ISOS.map((iso) => byIso.get(iso)).filter(
      (c): c is ComputedCountry => Boolean(c)
    );
  }, [countries]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...countries].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q)
    );
  }, [countries, query]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        title={`My Location: ${currentCountry.name} (${getDetectionSourceLabel(detectionSource)})`}
        className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <MapPin className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
        <span aria-hidden="true" className="text-sm leading-none">
          {iso2ToFlag(currentCountry.iso2)}
        </span>
        <span className="hidden xl:inline max-w-[104px] truncate">{currentCountry.name}</span>
        <span className="xl:hidden font-mono text-[11px]">{currentCountry.iso3}</span>
        <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
      </button>

      {isOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-slate-950/35"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 top-full mt-2 z-50 w-80 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">
            <div className="px-3.5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    My Location
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    · {getDetectionSourceLabel(detectionSource)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close My Location menu"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer shrink-0"
                >
                  <span>Close</span>
                  <X className="w-3 h-3" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                Switch countries anytime to preview personalized comparisons and globe focus.
              </p>

            <div className="mt-2.5 flex items-center gap-2">
              {onFocusOnMap && (
                <button
                  type="button"
                  onClick={() => {
                    onFocusOnMap();
                    setIsOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:border-blue-500 rounded-md cursor-pointer whitespace-nowrap"
                >
                  <LocateFixed className="w-3 h-3 shrink-0" />
                  Focus on Globe
                </button>
              )}
              {detectionSource === 'manual' && (
                <button
                  type="button"
                  onClick={() => {
                    onResetAutoDetect();
                    setQuery('');
                    setIsOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-md cursor-pointer whitespace-nowrap"
                >
                  Auto-Detect
                </button>
              )}
            </div>
          </div>

          {/* Quick Preview Countries */}
          <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Quick Switch
            </div>
            <div className="flex flex-wrap gap-1.5">
              {quickCountries.map((c) => {
                const active = c.iso3 === visitorIso3;
                return (
                  <button
                    key={c.iso3}
                    type="button"
                    onClick={() => {
                      onSelectLocation(c.iso3);
                      setQuery('');
                      setIsOpen(false);
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-500'
                    }`}
                  >
                    <span aria-hidden="true">{iso2ToFlag(c.iso2)}</span>
                    <span>{c.iso3}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Input */}
          <div className="p-2.5 border-b border-slate-200 dark:border-slate-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any of 197 nations..."
                aria-label="Search country for My Location"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>
          </div>

          {/* Country List */}
          <div role="listbox" aria-label="Select your location country" className="max-h-56 overflow-y-auto py-1">
            {filteredCountries.length === 0 ? (
              <div className="px-3.5 py-4 text-xs text-center text-slate-500 dark:text-slate-400">
                No matching countries found.
              </div>
            ) : (
              filteredCountries.map((c) => {
                const selected = c.iso3 === visitorIso3;
                return (
                  <button
                    key={c.iso3}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onSelectLocation(c.iso3);
                      setQuery('');
                      setIsOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 font-semibold'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span aria-hidden="true" className="text-sm leading-none shrink-0">
                        {iso2ToFlag(c.iso2)}
                      </span>
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-[10px] text-slate-400">{c.iso3}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
          <div className="lg:hidden px-3.5 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full py-2 text-xs font-semibold text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 rounded-lg cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
        </>
      )}
    </div>
  );
};
