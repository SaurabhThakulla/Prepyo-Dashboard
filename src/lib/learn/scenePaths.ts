/**
 * Exact normalized (x, y) centerline waypoints for each generated 756×1344 (9:16)
 * 3D diorama image, ordered from bottom (lesson 1) to top (unit test trophy).
 *
 * Keyed by image URL (not unit id) so reordering scenes never breaks alignment.
 */
export const SCENE_IMG_RATIO = 756 / 1344;

export type NormPoint = readonly [x: number, y: number];

export const SCENE_PATH_POINTS: Record<string, readonly NormPoint[]> = {
  // Parisian cobblestone café street (nearly straight down center)
  '/learn-scenes/fr-sounds.jpg': [
    [0.50, 0.94], [0.50, 0.82], [0.49, 0.70], [0.48, 0.58],
    [0.48, 0.46], [0.50, 0.34], [0.50, 0.22], [0.49, 0.12],
  ],
  // French library village (straight central cobblestone street)
  '/learn-scenes/fr-articles.jpg': [
    [0.50, 0.94], [0.50, 0.82], [0.50, 0.70], [0.50, 0.58],
    [0.50, 0.46], [0.50, 0.34], [0.50, 0.22], [0.50, 0.12],
  ],
  // French street bakery terrace (straight central cobblestone street)
  '/learn-scenes/fr-daily.jpg': [
    [0.50, 0.94], [0.50, 0.82], [0.50, 0.70], [0.50, 0.58],
    [0.50, 0.46], [0.50, 0.34], [0.50, 0.22], [0.50, 0.12],
  ],
  // Golden-hour clocktower town square (slight S-curve between clocktowers, stops below balloons)
  '/learn-scenes/fr-numbers.jpg': [
    [0.52, 0.94], [0.52, 0.82], [0.52, 0.70], [0.52, 0.58],
    [0.48, 0.46], [0.48, 0.34], [0.50, 0.25], [0.46, 0.19],
  ],
  // Provençal lavender market village (sweeping right-left-right curve)
  '/learn-scenes/fr-everyday.jpg': [
    [0.51, 0.94], [0.50, 0.82], [0.45, 0.70], [0.39, 0.58],
    [0.45, 0.46], [0.52, 0.34], [0.48, 0.22], [0.49, 0.12],
  ],
  // Botanical tulip garden (distinctive S-curve)
  '/learn-scenes/fr-int-adj-adv.jpg': [
    [0.42, 0.94], [0.51, 0.82], [0.57, 0.70], [0.46, 0.58],
    [0.45, 0.46], [0.57, 0.34], [0.56, 0.22], [0.59, 0.12],
  ],
  // Enchanted chateau garden maze (rhythmic S-curve up to the gate)
  '/learn-scenes/fr-sentences.jpg': [
    [0.50, 0.94], [0.53, 0.82], [0.47, 0.70], [0.52, 0.58],
    [0.45, 0.46], [0.54, 0.34], [0.49, 0.22], [0.50, 0.14],
  ],
  // Fairytale chateau valley (sweeping gentle S-curve)
  '/learn-scenes/fr-past-future.jpg': [
    [0.47, 0.94], [0.51, 0.82], [0.55, 0.70], [0.48, 0.58],
    [0.46, 0.46], [0.55, 0.34], [0.48, 0.22], [0.49, 0.12],
  ],
  // Pastel canal town (walkway hugs the left side of the canal, curves right past the top bridge)
  '/learn-scenes/fr-int-pronouns.jpg': [
    [0.46, 0.94], [0.46, 0.82], [0.42, 0.70], [0.36, 0.58],
    [0.46, 0.48], [0.54, 0.36], [0.45, 0.26], [0.57, 0.18],
    [0.68, 0.12],
  ],
  // French Riviera seaside boardwalk (straight wide boardwalk)
  '/learn-scenes/fr-present.jpg': [
    [0.50, 0.94], [0.50, 0.82], [0.50, 0.70], [0.50, 0.58],
    [0.50, 0.46], [0.50, 0.34], [0.50, 0.22], [0.50, 0.12],
  ],
  // Floating pastel sky islands (magical S-curve along cobblestone bridge)
  '/learn-scenes/fr-int-cond-subj.jpg': [
    [0.49, 0.94], [0.43, 0.84], [0.55, 0.74], [0.58, 0.64],
    [0.42, 0.54], [0.44, 0.44], [0.58, 0.34], [0.54, 0.24],
    [0.45, 0.14],
  ],
  // French Alps snow village (road begins below the snowy peaks at y=0.35)
  '/learn-scenes/fr-int-preps-verbs.jpg': [
    [0.47, 0.94], [0.52, 0.84], [0.50, 0.74], [0.42, 0.64],
    [0.46, 0.54], [0.48, 0.44], [0.48, 0.35],
  ],
  // Lyon autumn maple park (curved walkway left of the reflective pond)
  '/learn-scenes/fr-int-imperfect-future.jpg': [
    [0.53, 0.94], [0.49, 0.82], [0.43, 0.70], [0.49, 0.58],
    [0.45, 0.46], [0.55, 0.34], [0.56, 0.22], [0.48, 0.12],
  ],
};

/** Linearly samples a point at t ∈ [0, 1] along a normalized polyline. */
export function samplePolyline(points: readonly NormPoint[], t: number): NormPoint {
  if (points.length === 0) return [0.5, 0.5];
  if (points.length === 1 || t <= 0) return points[0];
  if (t >= 1) return points[points.length - 1];
  const scaled = t * (points.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const [x1, y1] = points[idx];
  const [x2, y2] = points[idx + 1];
  return [x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac];
}

/**
 * Returns the road's normalized X coordinate at a given normalized Y ∈ [0, 1].
 * Assumes `points` are ordered from bottom (high y) to top (low y), matching
 * the Learn map climb direction. Clamps cleanly outside the polyline ends.
 */
export function xAtY(points: readonly NormPoint[], yNorm: number): number {
  if (points.length === 0) return 0.5;
  if (yNorm >= points[0][1]) return points[0][0];
  const last = points[points.length - 1];
  if (yNorm <= last[1]) return last[0];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    if (yNorm <= y1 && yNorm >= y2) {
      const span = y1 - y2;
      const frac = span > 0 ? (y1 - yNorm) / span : 0;
      return x1 + (x2 - x1) * frac;
    }
  }
  return 0.5;
}

/**
 * Inverse vertical mapping of `background-size: cover; background-position: center center`:
 * given a pixel Y inside a box of size (boxW, boxH), returns the normalized image Y ∈ [0, 1]
 * drawn right behind that row.
 */
export function boxYToImageY(boxW: number, boxH: number, yPx: number, imgRatio = SCENE_IMG_RATIO): number {
  if (boxW <= 0 || boxH <= 0) return 0.5;
  const boxRatio = boxW / boxH;
  if (boxRatio >= imgRatio) {
    const renderH = boxW / imgRatio;
    const cropY = (renderH - boxH) / 2;
    return (yPx + cropY) / renderH;
  }
  return yPx / boxH;
}

/**
 * Converts a normalized (x, y) point inside an `imgRatio` image into exact pixel
 * coordinates inside a container rendered with `background-size: cover; background-position: center center`.
 */
export function coverPointToPx(
  boxW: number,
  boxH: number,
  xNorm: number,
  yNorm: number,
  imgRatio = SCENE_IMG_RATIO,
): [px: number, py: number] {
  const boxRatio = boxW / boxH;
  if (boxRatio >= imgRatio) {
    const renderH = boxW / imgRatio;
    const cropY = (renderH - boxH) / 2;
    return [xNorm * boxW, yNorm * renderH - cropY];
  }
  const renderW = boxH * imgRatio;
  const cropX = (renderW - boxW) / 2;
  return [xNorm * renderW - cropX, yNorm * boxH];
}
