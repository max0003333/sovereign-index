import type { Feature, Geometry, MultiPolygon, Polygon, Position } from 'geojson';

/**
 * Shared boundary segments (Survey of India northern depiction) stitched seamlessly
 * to the exact Natural Earth 110m junction vertices of India (356), Pakistan (586),
 * Afghanistan (004), Tajikistan (762), and China (156):
 *
 *  - Jammu/Sialkot junction:  [74.451, 32.765]  (IND[91] === PAK[6])
 *  - Wakhan/Chitral junction: [72.921, 36.721]  (PAK[59])
 *  - Karakoram/Mintaka jct:   [75.898, 36.666]  (PAK[63] === CHN[212])
 *  - Demchok/Ladakh junction: [79.210, 32.994]  (IND[100] === CHN[207])
 *
 * Applied strictly based on the visitor's actual detected region (`actualVisitorIso3 === 'IND'`),
 * never altered by manual 'My Location' preview dropdown selections.
 * Visitors outside India always retain the unmodified Natural Earth baseline geometry.
 */

// Intermediate points going north from Jammu/Sialkot [74.451, 32.765] to Wakhan/Chitral [72.921, 36.721]
const WEST_JK_INNER: Position[] = [
  [73.82, 33.12], // Mirpur / Bhimber
  [73.6, 33.65], // Jhelum / Kotli
  [73.42, 34.35], // Muzaffarabad
  [73.72, 34.88], // Neelum / Kaghan divide
  [73.32, 35.42], // Chilas / Kohistan divide
  [72.72, 35.85], // Ghizer / Swat-Chitral divide
  [72.62, 36.32], // Shandur / Yasin border
];

// Intermediate points going southeast from Mintaka [75.898, 36.666] to Demchok [79.210, 32.994]
const EAST_LADAKH_INNER: Position[] = [
  [76.58, 36.38], // Aghil / Shaksgam northern rim
  [77.42, 35.92], // Karakoram / Qara Tagh
  [78.28, 35.82], // North Aksai Chin / Kunlun
  [79.15, 35.68], // Northeast Aksai Chin
  [79.88, 35.15], // East Aksai Chin
  [79.68, 34.42], // Lanak La
  [79.35, 33.72], // East Pangong / Spanggur
];

function findClosestVertexIndex(ring: Position[], target: [number, number], maxDistDeg = 0.25): number {
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const dx = ring[i][0] - target[0];
    const dy = ring[i][1] - target[1];
    const dist = Math.hypot(dx, dy);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestDist <= maxDistDeg ? bestIdx : -1;
}

export function applyLocaleMapBoundaries<P extends Record<string, unknown>>(
  baseFeatures: Feature<Geometry, P>[],
  actualVisitorIso3: string
): Feature<Geometry, P>[] {
  if (actualVisitorIso3 !== 'IND') {
    return baseFeatures;
  }

  // Locate exact northern Wakhan corridor vertices from Pakistan's Natural Earth ring
  // so India's northern boundary aligns cleanly against Afghanistan & Tajikistan with zero gaps.
  const pakBase = baseFeatures.find((f) => String(f.id) === '586');
  let wakhanSegment: Position[] = [
    [72.921, 36.721],
    [74.069, 36.836],
    [74.577, 37.02],
    [75.16, 37.134],
    [75.898, 36.666],
  ];

  if (pakBase && pakBase.geometry.type === 'Polygon') {
    const pRing = pakBase.geometry.coordinates[0];
    const idxWakhanStart = findClosestVertexIndex(pRing, [72.921, 36.721]);
    const idxMintaka = findClosestVertexIndex(pRing, [75.898, 36.666]);
    if (idxWakhanStart !== -1 && idxMintaka !== -1 && idxMintaka > idxWakhanStart) {
      wakhanSegment = pRing.slice(idxWakhanStart, idxMintaka + 1).map((pt) => [pt[0], pt[1]]);
    }
  }

  const adjusted = baseFeatures.map((feat) => {
    const id = String(feat.id);

    // 1. India (356): expand northern polygon to full Jammu & Kashmir and Ladakh (including Aksai Chin & Gilgit-Baltistan)
    if (id === '356' && feat.geometry.type === 'Polygon') {
      const ring = feat.geometry.coordinates[0];
      const idxJammu = findClosestVertexIndex(ring, [74.451, 32.765]);
      const idxDemchok = findClosestVertexIndex(ring, [79.21, 32.994]);

      if (idxJammu !== -1 && idxDemchok !== -1 && idxDemchok > idxJammu) {
        const newRing: Position[] = [
          ...ring.slice(0, idxJammu + 1),
          ...WEST_JK_INNER,
          ...wakhanSegment,
          ...EAST_LADAKH_INNER,
          ...ring.slice(idxDemchok),
        ];

        const geometry: Polygon = {
          type: 'Polygon',
          coordinates: [newRing, ...feat.geometry.coordinates.slice(1)],
        };
        return { ...feat, geometry };
      }
    }

    // 2. Pakistan (586): align eastern boundary cleanly along the western J&K border with zero overlap
    if (id === '586' && feat.geometry.type === 'Polygon') {
      const ring = feat.geometry.coordinates[0];
      const idxJammu = findClosestVertexIndex(ring, [74.451, 32.765]);
      const idxWakhanStart = findClosestVertexIndex(ring, [72.921, 36.721]);

      if (idxJammu !== -1 && idxWakhanStart !== -1 && idxWakhanStart > idxJammu) {
        const body = ring.slice(idxJammu, idxWakhanStart + 1);
        const closedRing: Position[] = [
          ...body,
          ...[...WEST_JK_INNER].reverse(),
          body[0],
        ];
        const geometry: Polygon = {
          type: 'Polygon',
          coordinates: [closedRing, ...feat.geometry.coordinates.slice(1)],
        };
        return { ...feat, geometry };
      }
    }

    // 3. China (156): align southwestern Ladakh/Aksai Chin boundary cleanly with zero overlap
    if (id === '156' && feat.geometry.type === 'MultiPolygon') {
      let modified = false;
      const newPolys = feat.geometry.coordinates.map((poly) => {
        const ring = poly[0];
        const idxDemchok = findClosestVertexIndex(ring, [79.21, 32.994]);
        const idxMintaka = findClosestVertexIndex(ring, [75.898, 36.666]);

        if (idxDemchok !== -1 && idxMintaka !== -1 && idxMintaka > idxDemchok) {
          modified = true;
          const newRing: Position[] = [
            ...ring.slice(0, idxDemchok + 1),
            ...[...EAST_LADAKH_INNER].reverse(),
            ...ring.slice(idxMintaka),
          ];
          return [newRing, ...poly.slice(1)];
        }
        return poly;
      });

      if (modified) {
        const geometry: MultiPolygon = {
          type: 'MultiPolygon',
          coordinates: newPolys,
        };
        return { ...feat, geometry };
      }
    }

    return feat;
  });

  // Render India after adjacent polygons for crisp border display
  const indiaIndex = adjusted.findIndex((f) => String(f.id) === '356');
  if (indiaIndex !== -1) {
    const [indiaFeat] = adjusted.splice(indiaIndex, 1);
    adjusted.push(indiaFeat);
  }

  return adjusted;
}
