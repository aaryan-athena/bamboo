import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";

import { JhaliPanel } from "@/components/JhaliPanel";
import { Badge } from "@/components/ui/badge";
import type { FinishId } from "@/lib/finishes";
import {
  DESIGNS,
  FRAME_WIDTH,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  PATTERN_IDS,
  analyseParams,
  presetParams,
  type DesignParams,
  type DesignResult,
} from "@/lib/jhali";
import { useSavedDesigns } from "@/lib/saved-designs";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Patterns — Bamboo Jhali Design Studio" },
      {
        name: "description",
        content:
          "Side-by-side results for bamboo jhali designs: open area, daylight, ventilation, shade and material use.",
      },
      { property: "og:title", content: "Comparing bamboo jhali patterns" },
      {
        property: "og:description",
        content: "Open area, daylight and ventilation potential for bamboo lattice designs.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Compare,
});

interface Row extends DesignParams, DesignResult {
  key: string;
  name: string;
  finish: FinishId;
  tag: string;
}

const BAR_CLASS = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

function Compare() {
  const { designs } = useSavedDesigns();

  const presets = useMemo<Row[]>(
    () =>
      PATTERN_IDS.map((id) => {
        const p = presetParams(id);
        return {
          ...p,
          ...analyseParams(p),
          key: id,
          name: DESIGNS[id].name,
          finish: "natural",
          tag: DESIGNS[id].original ? "Original study" : "New pattern",
        };
      }),
    [],
  );

  const saved = useMemo<Row[]>(
    () =>
      designs.map((d) => ({
        ...d,
        ...analyseParams(d),
        key: d.id,
        tag: "My design",
      })),
    [designs],
  );

  const rows = [...presets, ...saved];

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <p className="eyebrow">Results</p>
      <h1 className="mt-3 text-4xl font-semibold md:text-6xl">Performance comparison</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Each preset is a {PANEL_WIDTH} × {PANEL_HEIGHT} cm panel (
        {((PANEL_WIDTH * PANEL_HEIGHT) / 10000).toFixed(2)} m²) with a {FRAME_WIDTH} cm bamboo
        frame. More open area means more daylight and airflow — but less shade and privacy.
        {saved.length > 0 && " Your saved designs are included below."}
      </p>

      <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {rows.map((r) => (
          <Link
            key={r.key}
            to="/studio"
            search={{
              pattern: r.pattern,
              spacing: r.spacing,
              thickness: r.thickness,
              width: r.width,
              height: r.height,
              frame: r.frame,
              finish: r.finish === "natural" ? undefined : r.finish,
            }}
            className="group text-center"
          >
            <div className="mx-auto overflow-hidden rounded-lg shadow-panel transition-transform group-hover:-translate-y-1">
              <JhaliPanel
                pattern={r.pattern}
                spacing={r.spacing}
                thickness={r.thickness}
                width={r.width}
                height={r.height}
                frame={r.frame}
                finish={r.finish}
                title={r.name}
              />
            </div>
            <div className="mt-4">
              <Badge variant="secondary" className="font-medium">
                {r.tag}
              </Badge>
              <h2 className="mt-2 text-lg font-semibold leading-tight md:text-xl">{r.name}</h2>
              <p className="mt-1 font-display text-lg font-semibold text-leaf">
                Open Area: {r.openness.toFixed(1)}%
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Daylight & ventilation: {r.rating}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-20 rounded-3xl border border-border bg-card p-6 shadow-soft md:p-10">
        <h2 className="text-2xl font-semibold md:text-3xl">Estimated open area</h2>
        <div className="mt-8 space-y-4">
          {rows.map((r, i) => (
            <div key={r.key} className="grid items-center gap-2 md:grid-cols-[220px_1fr]">
              <span className="truncate text-sm font-semibold">{r.name}</span>
              <div className="flex items-center gap-3">
                <div className="relative h-8 flex-1 overflow-hidden rounded-md bg-muted">
                  {[40, 55, 70].map((t) => (
                    <span
                      key={t}
                      className="absolute inset-y-0 z-10 w-px bg-foreground/15"
                      style={{ left: `${t}%` }}
                    />
                  ))}
                  <div
                    className={`h-full rounded-md ${BAR_CLASS[i % BAR_CLASS.length]}`}
                    style={{ width: `${r.openness}%` }}
                  />
                </div>
                <span className="w-14 text-right font-display font-semibold tabular-nums">
                  {r.openness.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
          <div className="grid gap-2 text-xs text-muted-foreground md:grid-cols-[220px_1fr]">
            <span />
            <div className="relative mr-[68px] h-4">
              {[0, 40, 55, 70, 100].map((t) => (
                <span key={t} className="absolute -translate-x-1/2" style={{ left: `${t}%` }}>
                  {t}%
                </span>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground md:pl-[228px]">
            Guides mark the rating thresholds: Reduced · Moderate · Moderate to High · High.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold md:text-3xl">Design summary</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-semibold">Design</th>
                <th className="py-3 pr-4 font-semibold">Size</th>
                <th className="py-3 pr-4 font-semibold">Thickness</th>
                <th className="py-3 pr-4 font-semibold">Spacing</th>
                <th className="py-3 pr-4 font-semibold">Open</th>
                <th className="py-3 pr-4 font-semibold">Blocked</th>
                <th className="py-3 pr-4 font-semibold">Slats</th>
                <th className="py-3 pr-4 font-semibold">Joints</th>
                <th className="py-3 pr-4 font-semibold">Daylight / Ventilation</th>
                <th className="py-3 font-semibold">Shade</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-b border-border/60">
                  <td className="py-4 pr-4 font-display text-base font-semibold">{r.name}</td>
                  <td className="py-4 pr-4 whitespace-nowrap">
                    {r.width} × {r.height} cm
                  </td>
                  <td className="py-4 pr-4">{r.thickness} cm</td>
                  <td className="py-4 pr-4">{r.spacing} cm</td>
                  <td className="py-4 pr-4 font-semibold text-leaf">{r.openness.toFixed(1)}%</td>
                  <td className="py-4 pr-4">{r.blocked.toFixed(1)}%</td>
                  <td className="py-4 pr-4 whitespace-nowrap">{r.slatMetres.toFixed(1)} m</td>
                  <td className="py-4 pr-4">{r.joints}</td>
                  <td className="py-4 pr-4">{r.rating}</td>
                  <td className="py-4">{r.shade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-2xl text-sm text-muted-foreground">
            <strong className="text-foreground">Note:</strong> open area is estimated from panel
            geometry. Daylight and ventilation ratings are indicative; actual performance requires
            environmental testing.
          </p>
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline"
          >
            Design your own <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
