/**
 * Bamboo jhali geometry and performance maths.
 *
 * A TypeScript port of the original Python/matplotlib design studio
 * (`designing_and_building_bamboo_jhalis.py`). The diamond, honeycomb and chevron
 * generators and the open-area sampler reproduce the Python results exactly
 * (see `jhali.test.ts`). On top of that this module adds:
 *   - the square grid from the Python sketch and a kagome (tri-axial) weave,
 *   - a faster but identical open-area sampler,
 *   - shade/privacy rating and a build sheet (cut list, joints, frame fixings).
 *
 * All dimensions are in centimetres; origin is bottom-left (y grows upward).
 */

export type PatternId = "diamond" | "honeycomb" | "chevron" | "square" | "kagome";
export type Point = readonly [number, number];
export type Segment = readonly [Point, Point];

export interface DesignPreset {
  id: PatternId;
  name: string;
  spacing: number;
  thickness: number;
  blurb: string;
  /** True for the three designs in the original Python studio. */
  original: boolean;
}

export const PANEL_WIDTH = 120;
export const PANEL_HEIGHT = 150;
export const FRAME_WIDTH = 4;

export const DESIGNS: Record<PatternId, DesignPreset> = {
  diamond: {
    id: "diamond",
    name: "Diamond Lattice",
    spacing: 22,
    thickness: 3,
    blurb: "Two sets of crossing diagonals — the classic woven jhali, simple to build by hand.",
    original: true,
  },
  honeycomb: {
    id: "honeycomb",
    name: "Geometric Honeycomb",
    spacing: 16,
    thickness: 3.5,
    blurb: "Hexagonal cells borrowed from nature: strong, even, and generous with light.",
    original: true,
  },
  chevron: {
    id: "chevron",
    name: "Chevron Lattice",
    spacing: 18,
    thickness: 4,
    blurb: "Zig-zag rails on vertical slats — denser shade for hot, west-facing walls.",
    original: true,
  },
  square: {
    id: "square",
    name: "Square Grid",
    spacing: 15,
    thickness: 3,
    blurb: "Straight horizontal and vertical slats — the fastest jhali to cut, lash and repair.",
    original: false,
  },
  kagome: {
    id: "kagome",
    name: "Kagome Weave",
    spacing: 16,
    thickness: 2.5,
    blurb: "Three crossing directions form stars and hexagons — the open weave of bamboo baskets.",
    original: false,
  },
};

export const PATTERN_IDS: PatternId[] = ["diamond", "honeycomb", "chevron", "square", "kagome"];
export const ORIGINAL_PATTERN_IDS: PatternId[] = PATTERN_IDS.filter((id) => DESIGNS[id].original);

/** Allowed ranges for every design parameter, shared by the UI and URL parsing. */
export const LIMITS = {
  spacing: { min: 8, max: 40, step: 1 },
  thickness: { min: 1, max: 8, step: 0.5 },
  width: { min: 40, max: 300, step: 5 },
  height: { min: 40, max: 300, step: 5 },
  frame: { min: 2, max: 12, step: 0.5 },
} as const;

export type ParamKey = keyof typeof LIMITS;

export interface DesignParams {
  pattern: PatternId;
  spacing: number;
  thickness: number;
  width: number;
  height: number;
  frame: number;
}

export function clampParam(key: ParamKey, value: number): number {
  const { min, max } = LIMITS[key];
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function presetParams(pattern: PatternId): DesignParams {
  const d = DESIGNS[pattern];
  return {
    pattern,
    spacing: d.spacing,
    thickness: d.thickness,
    width: PANEL_WIDTH,
    height: PANEL_HEIGHT,
    frame: FRAME_WIDTH,
  };
}

function range(start: number, stop: number, step: number): number[] {
  const out: number[] = [];
  for (let v = start; v < stop; v += step) out.push(v);
  return out;
}

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * Family of parallel full-length lines with unit normal (nx, ny) and perpendicular
 * spacing `pitch`, offset so one line sits `offset` cm from the panel centre.
 */
function lineFamily(
  width: number,
  height: number,
  nx: number,
  ny: number,
  pitch: number,
  offset: number,
): Segment[] {
  const cx = width / 2;
  const cy = height / 2;
  const reach = Math.hypot(width, height) / 2 + pitch;
  const dx = -ny; // direction along the line
  const dy = nx;
  const out: Segment[] = [];
  const n = Math.ceil(reach / pitch) + 1;
  for (let k = -n; k <= n; k++) {
    const c = offset + k * pitch;
    const px = cx + nx * c;
    const py = cy + ny * c;
    out.push([
      [px - dx * reach, py - dy * reach],
      [px + dx * reach, py + dy * reach],
    ]);
  }
  return out;
}

export function generatePattern(
  pattern: PatternId,
  width: number,
  height: number,
  spacing: number,
): Segment[] {
  const segments: Segment[] = [];

  if (pattern === "diamond") {
    const pitch = spacing * Math.SQRT2;
    for (const x of range(-height, width + height + pitch, pitch)) {
      segments.push([
        [x, 0],
        [x + height, height],
      ]);
      segments.push([
        [x, 0],
        [x - height, height],
      ]);
    }
  } else if (pattern === "honeycomb") {
    const radius = spacing;
    const dx = 1.5 * radius;
    const dy = Math.sqrt(3) * radius;
    const edges = new Set<string>();
    for (let col = -2; col < Math.floor(width / dx) + 3; col++) {
      for (let row = -2; row < Math.floor(height / dy) + 3; row++) {
        const cx = col * dx;
        const cy = row * dy + (((col % 2) + 2) % 2) * (dy / 2);
        const vertices: Point[] = [];
        for (let k = 0; k < 6; k++) {
          vertices.push([
            round6(cx + radius * Math.cos((k * Math.PI) / 3)),
            round6(cy + radius * Math.sin((k * Math.PI) / 3)),
          ]);
        }
        for (let k = 0; k < 6; k++) {
          const a = vertices[k]!;
          const b = vertices[(k + 1) % 6]!;
          const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? [a, b] : [b, a];
          const key = `${p[0]},${p[1]}|${q[0]},${q[1]}`;
          if (!edges.has(key)) {
            edges.add(key);
            segments.push([a, b]);
          }
        }
      }
    }
  } else if (pattern === "chevron") {
    const step = spacing * 1.5;
    const rise = spacing * 0.65;
    for (const y of range(-spacing, height + spacing, spacing)) {
      for (let col = 0; col < Math.floor(width / step) + 1; col++) {
        const x1 = col * step;
        const x2 = (col + 1) * step;
        if (col % 2 === 0) {
          segments.push([
            [x1, y],
            [x2, y + rise],
          ]);
        } else {
          segments.push([
            [x1, y + rise],
            [x2, y],
          ]);
        }
      }
    }
    // Vertical supporting bamboo slats
    for (const x of range(step, width, step)) {
      segments.push([
        [x, 0],
        [x, height],
      ]);
    }
  } else if (pattern === "square") {
    // Grid from the first sketch in the Python notebook, centred on the panel.
    segments.push(...lineFamily(width, height, 0, 1, spacing, 0));
    segments.push(...lineFamily(width, height, 1, 0, spacing, 0));
  } else {
    // Kagome: three line families 60° apart. Shifting one family by half a pitch
    // stops the lines meeting at a single point, giving hexagons ringed by triangles.
    const s3 = Math.sqrt(3) / 2;
    segments.push(...lineFamily(width, height, 0, 1, spacing, spacing / 4));
    segments.push(...lineFamily(width, height, -s3, -0.5, spacing, spacing / 4));
    segments.push(...lineFamily(width, height, s3, -0.5, spacing, 0));
  }

  return segments;
}

/**
 * Estimated open (see-through) area of the panel, in percent.
 *
 * Same sampling as the Python version — `resolution` points per cm, a point is
 * blocked if it lies on the frame or within thickness/2 of any slat — but each
 * row only tests the narrow band of x-values near the slat's centreline, so
 * results are identical while running far faster.
 */
export function calculateOpenness(
  segments: Segment[],
  width: number,
  height: number,
  thickness: number,
  frameWidth = FRAME_WIDTH,
  resolution = 3,
): number {
  const nx = Math.floor(width * resolution);
  const ny = Math.floor(height * resolution);
  const sx = width / nx;
  const sy = height / ny;
  const blocked = new Uint8Array(nx * ny);
  const r2 = (thickness / 2) ** 2;
  const r = thickness / 2;

  for (let j = 0; j < ny; j++) {
    const y = (j + 0.5) * sy;
    const rowEdge = y <= frameWidth || y >= height - frameWidth;
    for (let i = 0; i < nx; i++) {
      const x = (i + 0.5) * sx;
      if (rowEdge || x <= frameWidth || x >= width - frameWidth) blocked[j * nx + i] = 1;
    }
  }

  for (const [[ax, ay], [bx, by]] of segments) {
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) continue;

    // Sample points inside the segment's padded bounding box
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r) / sx - 0.5));
    const i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + r) / sx - 0.5));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - r) / sy - 0.5));
    const j1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by) + r) / sy - 0.5));
    if (i0 > i1 || j0 > j1) continue;

    // Any covered point is within r of the infinite centreline, i.e. within
    // r·|seg|/|dy| horizontally of where the line crosses this row.
    const band = dy !== 0 ? (r * Math.sqrt(len2)) / Math.abs(dy) + sx : Infinity;

    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5) * sy;
      let lo = i0;
      let hi = i1;
      if (band !== Infinity) {
        const xl = ax + ((y - ay) * dx) / dy;
        lo = Math.max(i0, Math.floor((xl - band) / sx - 0.5));
        hi = Math.min(i1, Math.ceil((xl + band) / sx - 0.5));
      }
      const row = j * nx;
      for (let i = lo; i <= hi; i++) {
        if (blocked[row + i]) continue;
        const x = (i + 0.5) * sx;
        let t = ((x - ax) * dx + (y - ay) * dy) / len2;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const ex = x - (ax + t * dx);
        const ey = y - (ay + t * dy);
        if (ex * ex + ey * ey <= r2) blocked[row + i] = 1;
      }
    }
  }

  let count = 0;
  for (let k = 0; k < blocked.length; k++) count += blocked[k]!;
  return 100 * (1 - count / blocked.length);
}

export type Rating = "High" | "Moderate to High" | "Moderate" | "Reduced";
export type ShadeRating = "High" | "Moderate to High" | "Moderate" | "Light";

/** Indicative daylight and ventilation potential from open area (Python thresholds). */
export function performanceRating(openness: number): Rating {
  if (openness >= 70) return "High";
  if (openness >= 55) return "Moderate to High";
  if (openness >= 40) return "Moderate";
  return "Reduced";
}

/** The flip side of openness: how much sun and view the screen holds back. */
export function shadeRating(openness: number): ShadeRating {
  if (openness < 40) return "High";
  if (openness < 55) return "Moderate to High";
  if (openness < 70) return "Moderate";
  return "Light";
}

/** Clip a segment to an axis-aligned rectangle (Liang–Barsky). Returns null if outside. */
export function clipSegment(
  seg: Segment,
  x0r: number,
  y0r: number,
  x1r: number,
  y1r: number,
): Segment | null {
  const [[x0, y0], [x1, y1]] = seg;
  const dx = x1 - x0;
  const dy = y1 - y0;
  let t0 = 0;
  let t1 = 1;
  const p = [-dx, dx, -dy, dy];
  const q = [x0 - x0r, x1r - x0, y0 - y0r, y1r - y0];
  for (let k = 0; k < 4; k++) {
    const pk = p[k]!;
    const qk = q[k]!;
    if (pk === 0) {
      if (qk < 0) return null;
    } else {
      const t = qk / pk;
      if (pk < 0) {
        if (t > t1) return null;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return null;
        if (t < t1) t1 = t;
      }
    }
  }
  if (t1 - t0 <= 0) return null;
  return [
    [x0 + t0 * dx, y0 + t0 * dy],
    [x0 + t1 * dx, y0 + t1 * dy],
  ];
}

/** Lattice segments trimmed to the opening inside the frame — the pieces you actually cut. */
export function cutPieces(
  segments: Segment[],
  width: number,
  height: number,
  frameWidth = FRAME_WIDTH,
): Segment[] {
  const out: Segment[] = [];
  for (const s of segments) {
    const c = clipSegment(s, frameWidth, frameWidth, width - frameWidth, height - frameWidth);
    if (c && Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) > 0.5) out.push(c);
  }
  return out;
}

const pointKey = (x: number, y: number) => `${Math.round(x * 20)},${Math.round(y * 20)}`;

/**
 * Where slats cross or meet inside the opening (each needs a lashing or pin),
 * and where slats butt into the frame (each needs a frame fixing).
 */
export function countJoints(
  pieces: Segment[],
  width: number,
  height: number,
  frameWidth = FRAME_WIDTH,
): { joints: number; frameFixings: number } {
  const eps = 1e-6;
  const onFrame = (x: number, y: number) =>
    Math.abs(x - frameWidth) < 0.01 ||
    Math.abs(x - (width - frameWidth)) < 0.01 ||
    Math.abs(y - frameWidth) < 0.01 ||
    Math.abs(y - (height - frameWidth)) < 0.01;

  const fixings = new Set<string>();
  for (const [a, b] of pieces) {
    for (const [x, y] of [a, b]) if (onFrame(x, y)) fixings.add(pointKey(x, y));
  }

  const boxes = pieces.map(([[ax, ay], [bx, by]]) => [
    Math.min(ax, bx),
    Math.max(ax, bx),
    Math.min(ay, by),
    Math.max(ay, by),
  ]);
  const joints = new Set<string>();
  for (let i = 0; i < pieces.length; i++) {
    const [[ax, ay], [bx, by]] = pieces[i]!;
    const bi = boxes[i]!;
    const rx = bx - ax;
    const ry = by - ay;
    for (let j = i + 1; j < pieces.length; j++) {
      const bj = boxes[j]!;
      if (bj[0]! > bi[1]! + eps || bj[1]! < bi[0]! - eps) continue;
      if (bj[2]! > bi[3]! + eps || bj[3]! < bi[2]! - eps) continue;
      const [[cx, cy], [dx, dy]] = pieces[j]!;
      const sx = dx - cx;
      const sy = dy - cy;
      const den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) continue; // parallel slats never cross
      const t = ((cx - ax) * sy - (cy - ay) * sx) / den;
      const u = ((cx - ax) * ry - (cy - ay) * rx) / den;
      if (t < -eps || t > 1 + eps || u < -eps || u > 1 + eps) continue;
      const x = ax + t * rx;
      const y = ay + t * ry;
      if (!onFrame(x, y)) joints.add(pointKey(x, y));
    }
  }
  return { joints: joints.size, frameFixings: fixings.size };
}

/** Total length of bamboo slats inside the panel, in metres (frame excluded). */
export function slatLength(
  segments: Segment[],
  width: number,
  height: number,
  frameWidth = FRAME_WIDTH,
): number {
  let total = 0;
  for (const [a, b] of cutPieces(segments, width, height, frameWidth)) {
    total += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return total / 100;
}

export interface DesignResult {
  openness: number;
  blocked: number;
  rating: Rating;
  shade: ShadeRating;
  /** Lattice slat length inside the frame, metres. */
  slatMetres: number;
  /** Frame member length (centreline of the four sides), metres. */
  frameMetres: number;
  areaM2: number;
  pieces: number;
  /** Longest single lattice piece, cm. */
  longestPiece: number;
  joints: number;
  frameFixings: number;
}

export function analyseDesign(
  pattern: PatternId,
  width: number,
  height: number,
  spacing: number,
  thickness: number,
  frameWidth = FRAME_WIDTH,
): DesignResult {
  const segments = generatePattern(pattern, width, height, spacing);
  const openness = calculateOpenness(segments, width, height, thickness, frameWidth);
  const pieces = cutPieces(segments, width, height, frameWidth);
  let slat = 0;
  let longest = 0;
  for (const [a, b] of pieces) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    slat += l;
    if (l > longest) longest = l;
  }
  const { joints, frameFixings } = countJoints(pieces, width, height, frameWidth);
  return {
    openness,
    blocked: 100 - openness,
    rating: performanceRating(openness),
    shade: shadeRating(openness),
    slatMetres: slat / 100,
    frameMetres: (2 * (width - frameWidth) + 2 * (height - frameWidth)) / 100,
    areaM2: (width * height) / 10000,
    pieces: pieces.length,
    longestPiece: longest,
    joints,
    frameFixings,
  };
}

export function analyseParams(p: DesignParams): DesignResult {
  return analyseDesign(p.pattern, p.width, p.height, p.spacing, p.thickness, p.frame);
}
