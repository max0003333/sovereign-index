import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoBounds, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import type { Feature, Geometry } from 'geojson';
import { Crosshair, Globe, Minus, Plus } from 'lucide-react';
import { ComputedCountry } from '../types';
import { GuessAttempt } from '../utils/guessCountryHelpers';

interface GuessMiniMapProps {
  geoFeatures: Feature<Geometry, Record<string, unknown>>[];
  targetCountry: ComputedCountry;
  targetCoords: [number, number];
  coordsLookup: Map<string, [number, number]>;
  attempts: GuessAttempt[];
  isRevealed: boolean;
  isDark: boolean;
}

const WIDTH = 920;
const HEIGHT = 440;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;
const SAFE_MARGIN_X = 36;
const SAFE_MARGIN_Y = 34;

export const GuessMiniMap: React.FC<GuessMiniMapProps> = ({
  geoFeatures,
  targetCountry,
  targetCoords,
  coordsLookup,
  attempts,
  isRevealed,
  isDark,
}) => {
  const [zoom, setZoom] = useState<number>(1.5);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Fit the entire Earth cleanly inside the SVG with ocean padding so no polar or southern edge is ever cropped
  const sphereGeo = useMemo(() => ({ type: 'Sphere' as const }), []);
  const projection = useMemo(
    () =>
      geoNaturalEarth1().fitExtent(
        [
          [24, 22],
          [WIDTH - 24, HEIGHT - 22],
        ],
        sphereGeo
      ),
    [sphereGeo]
  );

  const pathGenerator = useMemo(() => geoPath().projection(projection), [projection]);
  const graticuleGeo = useMemo(() => geoGraticule10(), []);

  const targetFeature = useMemo(() => {
    return (
      geoFeatures.find((geo) => {
        const rawId = String(geo.id ?? '').padStart(3, '0');
        return (
          rawId === targetCountry.numericId ||
          String(geo.id) === String(Number(targetCountry.numericId))
        );
      }) ?? null
    );
  }, [geoFeatures, targetCountry.numericId]);

  const targetScreenPt = useMemo(() => {
    const pt = projection(targetCoords);
    return pt ? { x: pt[0], y: pt[1] } : { x: CX, y: CY };
  }, [projection, targetCoords]);

  const isSmallTarget = useMemo(() => {
    if (!targetFeature) return true;
    const [[minLon, minLat], [maxLon, maxLat]] = geoBounds(targetFeature);
    const lonSpan = Math.abs(maxLon - minLon);
    const latSpan = Math.abs(maxLat - minLat);
    return lonSpan < 6.5 && latSpan < 6.5;
  }, [targetFeature]);

  // Exact world-frame pan clamp: keeps the ocean/continents filling the viewport without hiding any border
  const clampPan = useCallback((x: number, y: number, z: number) => {
    if (z <= 1.001) return { x: 0, y: 0 };
    const maxX = Math.max(0, ((z - 1) * WIDTH) / (2 * z));
    const maxY = Math.max(0, ((z - 1) * HEIGHT) / (2 * z));
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  // Compute comfortable wide regional framing that centers the highlighted country with surrounding neighbors & coastline
  // and guarantees the country polygon is never cropped at the top, bottom, left, or right edge.
  const defaultView = useMemo(() => {
    let bw = 28;
    let bh = 28;
    let boxValidForSafety = false;
    let x0 = targetScreenPt.x - 14;
    let y0 = targetScreenPt.y - 14;
    let x1 = targetScreenPt.x + 14;
    let y1 = targetScreenPt.y + 14;

    if (targetFeature) {
      const bounds = pathGenerator.bounds(targetFeature);
      const bx0 = bounds[0][0];
      const by0 = bounds[0][1];
      const bx1 = bounds[1][0];
      const by1 = bounds[1][1];
      const rawW = bx1 - bx0;
      const rawH = by1 - by0;

      if (Number.isFinite(rawW) && Number.isFinite(rawH) && rawW > 0 && rawH > 0) {
        if (rawW > WIDTH * 0.55) {
          // Antimeridian-wrapping or overseas-territory nations (e.g., Russia, USA, France)
          bw = 185;
          bh = Math.min(130, Math.max(55, rawH * 0.75));
          x0 = targetScreenPt.x - bw / 2;
          x1 = targetScreenPt.x + bw / 2;
          y0 = targetScreenPt.y - bh / 2;
          y1 = targetScreenPt.y + bh / 2;
          boxValidForSafety = true;
        } else {
          bw = Math.max(14, rawW);
          bh = Math.max(14, rawH);
          x0 = bx0;
          y0 = by0;
          x1 = bx1;
          y1 = by1;
          boxValidForSafety = true;
        }
      }
    }

    // Wide, comfortable framing: country fills ~24–28% of frame so neighbors, coastlines & continent stay clearly visible
    const zoomByW = (WIDTH * 0.26) / bw;
    const zoomByH = (HEIGHT * 0.28) / bh;
    let z = Math.min(2.15, Math.max(1.18, Math.min(zoomByW, zoomByH)));

    // Use mainland anchor center (targetScreenPt) so overseas islands never drag focus off-continent
    const computeSafePan = (testZoom: number) =>
      clampPan(CX - targetScreenPt.x, CY - targetScreenPt.y, testZoom);

    let p = computeSafePan(z);

    // Edge-crop safety check: step zoom slightly wider if any edge of the mystery country is close to the viewport border
    if (boxValidForSafety) {
      for (let step = 0; step < 8 && z > 1.02; step += 1) {
        const sx0 = CX + (x0 + p.x - CX) * z;
        const sx1 = CX + (x1 + p.x - CX) * z;
        const sy0 = CY + (y0 + p.y - CY) * z;
        const sy1 = CY + (y1 + p.y - CY) * z;

        const fitsComfortably =
          sx0 >= SAFE_MARGIN_X &&
          sx1 <= WIDTH - SAFE_MARGIN_X &&
          sy0 >= SAFE_MARGIN_Y &&
          sy1 <= HEIGHT - SAFE_MARGIN_Y;

        if (fitsComfortably) break;
        z = Math.max(1, Number((z - 0.14).toFixed(2)));
        p = computeSafePan(z);
      }
    }

    return { zoom: Number(z.toFixed(2)), pan: p };
  }, [targetFeature, pathGenerator, targetScreenPt.x, targetScreenPt.y, clampPan]);

  // Apply comfortable centered default framing whenever a new mystery country loads
  useEffect(() => {
    setZoom(defaultView.zoom);
    setPan(defaultView.pan);
    setIsDragging(false);
  }, [targetCountry.iso3, defaultView]);

  // Global pointer release cleanup so dragging never gets stuck outside the map frame
  useEffect(() => {
    if (!isDragging) return;
    const stopDrag = () => setIsDragging(false);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    return () => {
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, [isDragging]);

  const handleCenterOnTarget = useCallback(() => {
    setZoom(defaultView.zoom);
    setPan(defaultView.pan);
  }, [defaultView]);

  const handleFullWorldView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleZoomIn = () => {
    setZoom((prev) => {
      const next = Math.min(4.2, Number((prev + 0.55).toFixed(2)));
      setPan((p) =>
        prev <= 1.02
          ? clampPan(CX - targetScreenPt.x, CY - targetScreenPt.y, next)
          : clampPan(p.x, p.y, next)
      );
      return next;
    });
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(1, Number((prev - 0.55).toFixed(2)));
      if (next <= 1.02) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  // Attach non-passive wheel listener so mouse-wheel zoom smoothly zooms the map without scrolling the modal
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.3 : -0.3;
      setZoom((prev) => {
        const next = Math.max(1, Math.min(4.2, Number((prev + delta).toFixed(2))));
        if (next <= 1.02) {
          setPan({ x: 0, y: 0 });
          return 1;
        }
        setPan((p) => clampPan(p.x, p.y, next));
        return next;
      });
    };
    el.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleNativeWheel);
  }, [clampPan]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('button, [data-map-control="true"]')) return;
    if (zoom <= 1.01) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setPan((prev) => clampPan(prev.x + dx / zoom, prev.y + dy / zoom, zoom));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const wrongAttempts = useMemo(() => attempts.filter((a) => !a.isCorrect), [attempts]);

  const wrongMarkers = useMemo(() => {
    return wrongAttempts
      .map((attempt) => {
        const coords = coordsLookup.get(attempt.country.iso3);
        if (!coords) return null;
        const pt = projection(coords);
        if (!pt) return null;
        return {
          iso3: attempt.country.iso3,
          name: attempt.country.name,
          x: pt[0],
          y: pt[1],
        };
      })
      .filter(Boolean) as { iso3: string; name: string; x: number; y: number }[];
  }, [wrongAttempts, coordsLookup, projection]);

  const targetPathD = useMemo(
    () => (targetFeature ? pathGenerator(targetFeature) || '' : ''),
    [targetFeature, pathGenerator]
  );

  const scaleFactor = Math.sqrt(zoom);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 select-none touch-none ${
        isDark
          ? 'bg-gradient-to-b from-slate-950 via-[#081529] to-slate-950'
          : 'bg-gradient-to-b from-sky-100/90 via-sky-50 to-blue-100/80'
      } ${zoom > 1.01 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block max-h-[315px] sm:max-h-[345px]"
        role="img"
        aria-label={
          isRevealed
            ? `World map revealing ${targetCountry.name}`
            : 'Interactive world map with mystery country highlighted'
        }
      >
        <defs>
          <filter id="easy-target-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g
          transform={`translate(${CX + pan.x * zoom}, ${CY + pan.y * zoom}) scale(${zoom}) translate(-${CX}, -${CY})`}
        >
          {/* Crisp Ocean Sphere Backdrop */}
          <path
            d={pathGenerator(sphereGeo) || ''}
            fill={isDark ? '#091A33' : '#E0F2FE'}
            stroke={isDark ? '#1E3A5F' : '#BAE6FD'}
            strokeWidth={0.9 / scaleFactor}
            pointerEvents="none"
          />

          {/* Subtle Ocean Graticule Grid */}
          <path
            d={pathGenerator(graticuleGeo) || ''}
            fill="none"
            stroke={isDark ? '#38BDF8' : '#0284C7'}
            strokeOpacity={isDark ? 0.11 : 0.13}
            strokeWidth={0.55 / scaleFactor}
            pointerEvents="none"
          />

          {/* All Continents & Neighboring Countries */}
          {geoFeatures.map((geo, idx) => {
            const rawId = String(geo.id ?? '').padStart(3, '0');
            const isTarget =
              rawId === targetCountry.numericId ||
              String(geo.id) === String(Number(targetCountry.numericId));
            if (isTarget) return null;
            const d = pathGenerator(geo) || '';
            if (!d) return null;
            return (
              <path
                key={`${rawId}-${idx}`}
                d={d}
                fill={isDark ? '#1E293B' : '#E2E8F0'}
                stroke={isDark ? '#334155' : '#FFFFFF'}
                strokeWidth={0.65 / scaleFactor}
              />
            );
          })}

          {/* Highlighted Mystery Country (Bright Gold / Luminous Cyan-Gold) */}
          {targetPathD && (
            <g>
              {/* Soft outer highlight halo */}
              <path
                d={targetPathD}
                fill="none"
                stroke={isRevealed ? (isDark ? '#34D399' : '#059669') : isDark ? '#22D3EE' : '#F59E0B'}
                strokeOpacity={0.6}
                strokeWidth={4.5 / scaleFactor}
                strokeLinejoin="round"
                filter="url(#easy-target-glow)"
                pointerEvents="none"
              />
              {/* Crisp bright fill & border */}
              <path
                d={targetPathD}
                fill={isRevealed ? (isDark ? '#10B981' : '#059669') : isDark ? '#FBBF24' : '#F59E0B'}
                stroke={isRevealed ? (isDark ? '#ECFDF5' : '#064E3B') : isDark ? '#22D3EE' : '#92400E'}
                strokeWidth={1.6 / scaleFactor}
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Subtle Locator Beacon Ring for Small / Island Nations */}
          {isSmallTarget && (
            <g transform={`translate(${targetScreenPt.x}, ${targetScreenPt.y})`} pointerEvents="none">
              <circle
                r={15 / scaleFactor}
                fill={isRevealed ? '#10B981' : isDark ? '#22D3EE' : '#F59E0B'}
                fillOpacity={0.22}
                stroke={isRevealed ? '#10B981' : isDark ? '#22D3EE' : '#D97706'}
                strokeWidth={1.6 / scaleFactor}
              />
              <circle
                r={4 / scaleFactor}
                fill={isRevealed ? '#10B981' : '#F59E0B'}
                stroke={isDark ? '#0F172A' : '#FFFFFF'}
                strokeWidth={1.3 / scaleFactor}
              />
            </g>
          )}

          {/* Wrong Guess Pin + Dashed Line (shown after an incorrect pick) */}
          {wrongMarkers.map((m) => (
            <g key={m.iso3} pointerEvents="none">
              <line
                x1={m.x}
                y1={m.y}
                x2={targetScreenPt.x}
                y2={targetScreenPt.y}
                stroke={isDark ? '#FB7185' : '#E11D48'}
                strokeWidth={1.5 / scaleFactor}
                strokeDasharray={`${4 / scaleFactor} ${3 / scaleFactor}`}
                strokeOpacity={0.82}
              />
              <circle
                cx={m.x}
                cy={m.y}
                r={4.2 / scaleFactor}
                fill={isDark ? '#FB7185' : '#E11D48'}
                stroke={isDark ? '#0F172A' : '#FFFFFF'}
                strokeWidth={1.3 / scaleFactor}
              />
              <text
                x={m.x}
                y={m.y - 7 / scaleFactor}
                textAnchor="middle"
                style={{ fontSize: `${9.5 / scaleFactor}px` }}
                className="fill-rose-800 dark:fill-rose-200 font-semibold select-none"
              >
                {m.name}
              </text>
            </g>
          ))}

          {/* Post-Reveal Country Name Label */}
          {isRevealed && (
            <g transform={`translate(${targetScreenPt.x}, ${targetScreenPt.y})`} pointerEvents="none">
              <text
                y={-12 / scaleFactor}
                textAnchor="middle"
                style={{ fontSize: `${11.5 / scaleFactor}px` }}
                className="fill-emerald-950 dark:fill-emerald-200 font-bold select-none"
              >
                {targetCountry.name}
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* Top-Left Guidance Prompt */}
      <div
        data-map-control="true"
        className="absolute top-2.5 left-2.5 px-2.5 py-1 text-[11px] font-medium bg-white/92 dark:bg-slate-900/92 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xs"
      >
        {isRevealed
          ? `Answer: ${targetCountry.name}`
          : 'Drag or scroll to explore · Pick A–D below'}
      </div>

      {/* Bottom-Right Map Framing & Zoom Controls */}
      <div
        data-map-control="true"
        className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-lg p-1 shadow-xs"
      >
        <button
          type="button"
          onClick={handleCenterOnTarget}
          title="Center on highlighted country"
          aria-label="Center on highlighted country"
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Crosshair className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="hidden sm:inline">Center</span>
        </button>
        <button
          type="button"
          onClick={handleFullWorldView}
          title="Full World View"
          aria-label="Full World View"
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span className="hidden sm:inline">World</span>
        </button>
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in map"
          title="Zoom in"
          className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out map"
          title="Zoom out"
          className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
