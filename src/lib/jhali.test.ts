import { describe, expect, it } from "vitest";

import {
  DESIGNS,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  PATTERN_IDS,
  analyseDesign,
  calculateOpenness,
  generatePattern,
  performanceRating,
  shadeRating,
} from "./jhali";

describe("performanceRating thresholds", () => {
  it("rates 70% open area and above as High", () => {
    expect(performanceRating(70)).toBe("High");
  });
  it("rates 55% up to 70% as Moderate to High", () => {
    expect(performanceRating(69.9)).toBe("Moderate to High");
    expect(performanceRating(55)).toBe("Moderate to High");
  });
  it("rates 40% up to 55% as Moderate", () => {
    expect(performanceRating(54.9)).toBe("Moderate");
    expect(performanceRating(40)).toBe("Moderate");
  });
  it("rates below 40% as Reduced", () => {
    expect(performanceRating(39.9)).toBe("Reduced");
  });
});

describe("calculateOpenness", () => {
  it("counts only the 4 cm frame as blocked on an empty 120 × 150 panel", () => {
    expect(calculateOpenness([], 120, 150, 3)).toBeCloseTo(88.36, 2);
  });
});

describe("matches the original Python design studio results", () => {
  const expected = { diamond: 65.95, honeycomb: 66.84, chevron: 57.6 } as const;
  for (const id of ["diamond", "honeycomb", "chevron"] as const) {
    it(`${DESIGNS[id].name} open area`, () => {
      const d = DESIGNS[id];
      const segs = generatePattern(id, PANEL_WIDTH, PANEL_HEIGHT, d.spacing);
      expect(calculateOpenness(segs, PANEL_WIDTH, PANEL_HEIGHT, d.thickness)).toBeCloseTo(
        expected[id],
        1,
      );
    });
  }
});

/** Direct transcription of the Python sampler (every point against every segment). */
function bruteOpenness(
  segs: ReturnType<typeof generatePattern>,
  width: number,
  height: number,
  thickness: number,
  frame: number,
) {
  const nx = Math.floor(width * 3);
  const ny = Math.floor(height * 3);
  const r2 = (thickness / 2) ** 2;
  let blocked = 0;
  for (let j = 0; j < ny; j++) {
    const y = ((j + 0.5) * height) / ny;
    for (let i = 0; i < nx; i++) {
      const x = ((i + 0.5) * width) / nx;
      let b = x <= frame || x >= width - frame || y <= frame || y >= height - frame;
      for (const [[ax, ay], [bx, by]] of segs) {
        if (b) break;
        const dx = bx - ax;
        const dy = by - ay;
        const l2 = dx * dx + dy * dy;
        if (l2 === 0) continue;
        const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l2));
        b = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= r2;
      }
      if (b) blocked++;
    }
  }
  return 100 * (1 - blocked / (nx * ny));
}

describe("fast open-area sampler", () => {
  const cases = [
    ["diamond", 70, 90, 12, 4, 5],
    ["honeycomb", 60, 80, 9, 2.5, 3],
    ["chevron", 75, 60, 11, 3, 4],
    ["square", 64, 70, 10, 3.5, 6],
    ["kagome", 80, 66, 13, 2, 4],
  ] as const;
  for (const [id, w, h, s, t, f] of cases) {
    it(`matches the brute-force Python algorithm for ${id}`, () => {
      const segs = generatePattern(id, w, h, s);
      expect(calculateOpenness(segs, w, h, t, f)).toBe(bruteOpenness(segs, w, h, t, f));
    });
  }
});

describe("build sheet", () => {
  it("counts pieces, joints and frame fixings on the square grid", () => {
    // 15 cm grid centred on a 120 × 150 panel: 7 vertical and 9 horizontal slats.
    const r = analyseDesign("square", 120, 150, 15, 3);
    expect(r.pieces).toBe(16);
    expect(r.joints).toBe(63);
    expect(r.frameFixings).toBe(32);
    expect(r.slatMetres).toBeCloseTo((7 * 142 + 9 * 112) / 100, 6);
    expect(r.longestPiece).toBeCloseTo(142, 6);
    expect(r.frameMetres).toBeCloseTo((2 * 116 + 2 * 146) / 100, 6);
  });

  it("finds crossings for every pattern", () => {
    for (const id of PATTERN_IDS) {
      const r = analyseDesign(
        id,
        PANEL_WIDTH,
        PANEL_HEIGHT,
        DESIGNS[id].spacing,
        DESIGNS[id].thickness,
      );
      expect(r.joints).toBeGreaterThan(10);
      expect(r.frameFixings).toBeGreaterThan(4);
      expect(r.openness).toBeGreaterThan(30);
      expect(r.openness).toBeLessThan(88.4);
    }
  });

  it("rates shade inversely to openness", () => {
    expect(shadeRating(30)).toBe("High");
    expect(shadeRating(50)).toBe("Moderate to High");
    expect(shadeRating(60)).toBe("Moderate");
    expect(shadeRating(80)).toBe("Light");
  });
});
