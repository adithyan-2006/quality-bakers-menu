export interface CubicSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3: number;
  y3: number;
}

export const DESKTOP_SNOW_SEGMENTS: CubicSegment[] = [
  { x0: 0, y0: 41, x1: 30, y1: 41, x2: 42, y2: 31, x3: 70, y3: 31 },
  { x0: 70, y0: 31, x1: 104, y1: 31, x2: 116, y2: 45, x3: 150, y3: 45 },
  { x0: 150, y0: 45, x1: 228, y1: 45, x2: 252, y2: 30, x3: 330, y3: 30 },
  { x0: 330, y0: 30, x1: 408, y1: 30, x2: 432, y2: 46, x3: 510, y3: 46 },
  { x0: 510, y0: 46, x1: 588, y1: 46, x2: 612, y2: 30, x3: 690, y3: 30 },
  { x0: 690, y0: 30, x1: 768, y1: 30, x2: 792, y2: 48, x3: 870, y3: 48 },
  { x0: 870, y0: 48, x1: 948, y1: 48, x2: 972, y2: 29, x3: 1050, y3: 29 },
  { x0: 1050, y0: 29, x1: 1134, y1: 29, x2: 1158, y2: 51, x3: 1240, y3: 51 },
  { x0: 1240, y0: 51, x1: 1300, y1: 51, x2: 1320, y2: 31, x3: 1380, y3: 31 },
  { x0: 1380, y0: 31, x1: 1408, y1: 31, x2: 1416, y2: 39, x3: 1440, y3: 39 },
];

export const MOBILE_SNOW_SEGMENTS: CubicSegment[] = [
  { x0: 0, y0: 41, x1: 28, y1: 41, x2: 38, y2: 31, x3: 65, y3: 31 },
  { x0: 65, y0: 31, x1: 97, y1: 31, x2: 108, y2: 46, x3: 140, y3: 46 },
  { x0: 140, y0: 46, x1: 179, y1: 46, x2: 192, y2: 30, x3: 230, y3: 30 },
  { x0: 230, y0: 30, x1: 269, y1: 30, x2: 282, y2: 47, x3: 320, y3: 47 },
  { x0: 320, y0: 47, x1: 359, y1: 47, x2: 372, y2: 30, x3: 410, y3: 30 },
  { x0: 410, y0: 30, x1: 440, y1: 30, x2: 451, y2: 45, x3: 480, y3: 45 },
  { x0: 480, y0: 45, x1: 499, y1: 45, x2: 507, y2: 39, x3: 525, y3: 39 },
];

export const DESKTOP_CREAM_WAVE_SEGMENTS: CubicSegment[] = [
  { x0: 0, y0: 52, x1: 32, y1: 52, x2: 39, y2: 42, x3: 70, y3: 42 },
  { x0: 70, y0: 42, x1: 106, y1: 42, x2: 114, y2: 64, x3: 150, y3: 64 },
  { x0: 150, y0: 64, x1: 231, y1: 64, x2: 249, y2: 40, x3: 330, y3: 40 },
  { x0: 330, y0: 40, x1: 411, y1: 40, x2: 429, y2: 66, x3: 510, y3: 66 },
  { x0: 510, y0: 66, x1: 591, y1: 66, x2: 609, y2: 40, x3: 690, y3: 40 },
  { x0: 690, y0: 40, x1: 771, y1: 40, x2: 789, y2: 70, x3: 870, y3: 70 },
  { x0: 870, y0: 70, x1: 951, y1: 70, x2: 969, y2: 40, x3: 1050, y3: 40 },
  { x0: 1050, y0: 40, x1: 1136, y1: 40, x2: 1155, y2: 78, x3: 1240, y3: 78 },
  { x0: 1240, y0: 78, x1: 1303, y1: 78, x2: 1317, y2: 42, x3: 1380, y3: 42 },
  { x0: 1380, y0: 42, x1: 1407, y1: 42, x2: 1413, y2: 50, x3: 1440, y3: 50 },
];

export const MOBILE_CREAM_WAVE_SEGMENTS: CubicSegment[] = [
  { x0: 0, y0: 52, x1: 29, y1: 52, x2: 36, y2: 42, x3: 65, y3: 42 },
  { x0: 65, y0: 42, x1: 99, y1: 42, x2: 106, y2: 66, x3: 140, y3: 66 },
  { x0: 140, y0: 66, x1: 181, y1: 66, x2: 190, y2: 40, x3: 230, y3: 40 },
  { x0: 230, y0: 40, x1: 271, y1: 40, x2: 280, y2: 68, x3: 320, y3: 68 },
  { x0: 320, y0: 68, x1: 361, y1: 68, x2: 370, y2: 40, x3: 410, y3: 40 },
  { x0: 410, y0: 40, x1: 442, y1: 40, x2: 449, y2: 64, x3: 480, y3: 64 },
  { x0: 480, y0: 64, x1: 500, y1: 64, x2: 505, y2: 50, x3: 525, y3: 50 },
];

function evalCubic(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t;
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
}

export function sampleContourYAtX(segments: CubicSegment[], maxX: number, targetX: number): number {
  const clampedX = Math.max(0, Math.min(maxX, targetX));
  const seg =
    segments.find((s) => clampedX >= s.x0 && clampedX <= s.x3) ?? segments[segments.length - 1]!;

  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) * 0.5;
    const x = evalCubic(seg.x0, seg.x1, seg.x2, seg.x3, mid);
    if (x < clampedX) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return evalCubic(seg.y0, seg.y1, seg.y2, seg.y3, (lo + hi) * 0.5);
}
