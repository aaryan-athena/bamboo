# Bamboo Jhali Design Studio

A sustainability passion project that designs bamboo **jhalis** — traditional lattice screens
that give shade, privacy and airflow — and measures how much light and air each pattern lets
through.

The maths comes from the Python notebook `designing_and_building_bamboo_jhalis.py`, ported to
TypeScript in `src/lib/jhali.ts` and pinned to the Python results by `src/lib/jhali.test.ts`.

## Features

- **Design Studio** — five patterns (Diamond, Honeycomb, Chevron from the original study, plus
  Square Grid and Kagome Weave), adjustable spacing, slat thickness, panel size and frame width,
  four bamboo finishes and a scale drawing with dimensions.
- **Live performance** — open area, daylight/ventilation potential and shade/privacy rating.
- **Build sheet** — slat and frame length, pieces to cut, longest piece, lashing joints, frame
  fixings, bamboo to buy and an optional cost estimate.
- **Share & export** — every design is encoded in the URL; download as SVG or high-resolution PNG;
  save designs in the browser and compare them side by side.

## Development

Requires Node.js 22+ and [Bun](https://bun.sh).

```sh
bun install
bun run dev     # start the dev server
bun run test    # run the unit tests
bun run build   # production build
```
