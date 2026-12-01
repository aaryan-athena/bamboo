import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bookmark,
  Check,
  Download,
  Image as ImageIcon,
  Link2,
  Ruler,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { JhaliPanel } from "@/components/JhaliPanel";
import { StatTile } from "@/components/StatTile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { downloadPng, downloadSvg } from "@/lib/export";
import { FINISHES, FINISH_IDS, type FinishId } from "@/lib/finishes";
import {
  DESIGNS,
  LIMITS,
  PATTERN_IDS,
  analyseParams,
  clampParam,
  presetParams,
  type DesignParams,
  type ParamKey,
  type PatternId,
} from "@/lib/jhali";
import { useSavedDesigns } from "@/lib/saved-designs";
import { cn } from "@/lib/utils";

const num = z.number().optional().catch(undefined);
const searchSchema = z.object({
  pattern: z
    .enum(PATTERN_IDS as [PatternId, ...PatternId[]])
    .optional()
    .catch(undefined),
  spacing: num,
  thickness: num,
  width: num,
  height: num,
  frame: num,
  finish: z.enum(FINISH_IDS).optional().catch(undefined),
});

type StudioSearch = z.infer<typeof searchSchema>;

export const Route = createFileRoute("/studio")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Design Studio — Bamboo Jhali" },
      {
        name: "description",
        content:
          "Design your own bamboo jhali screen: pick a pattern, size it, and see open area, shade and a full build sheet update live.",
      },
      { property: "og:title", content: "Bamboo Jhali Design Studio" },
      {
        property: "og:description",
        content: "Adjust pattern, spacing and slat thickness and watch the open area change live.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Studio,
});

const FIELDS: { key: ParamKey; label: string; hint: string }[] = [
  { key: "spacing", label: "Pattern spacing", hint: "Distance between slats in the repeat" },
  { key: "thickness", label: "Bamboo thickness", hint: "Width of each slat as seen face-on" },
  { key: "width", label: "Panel width", hint: "Outside edge of the frame" },
  { key: "height", label: "Panel height", hint: "Outside edge of the frame" },
  { key: "frame", label: "Frame width", hint: "Rigid outer frame that holds the lattice" },
];

const PARAM_KEYS: ParamKey[] = ["spacing", "thickness", "width", "height", "frame"];

function fromSearch(search: StudioSearch): DesignParams {
  const base = presetParams(search.pattern ?? "diamond");
  for (const k of PARAM_KEYS) {
    const v = search[k];
    if (v !== undefined) base[k] = clampParam(k, v);
  }
  return base;
}

const sameParams = (a: DesignParams, b: DesignParams) =>
  a.pattern === b.pattern && PARAM_KEYS.every((k) => a[k] === b[k]);

const cm = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)} cm`;

function Studio() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/studio" });
  const [values, setValues] = useState<DesignParams>(() => fromSearch(search));
  const [finish, setFinish] = useState<FinishId>(search.finish ?? "natural");
  const [showDims, setShowDims] = useState(true);
  const [pricePerMetre, setPricePerMetre] = useState("");
  const [designName, setDesignName] = useState("");
  const svgRef = useRef<SVGSVGElement>(null);
  const { designs, save, remove } = useSavedDesigns();

  const deferred = useDeferredValue(values);
  const result = useMemo(() => analyseParams(deferred), [deferred]);
  const preset = DESIGNS[values.pattern];
  const isPreset = sameParams(values, presetParams(values.pattern));

  // Keep the URL in step with the design so it can be bookmarked or shared.
  useEffect(() => {
    const t = setTimeout(() => {
      navigate({
        search: { ...values, finish: finish === "natural" ? undefined : finish },
        replace: true,
        resetScroll: false,
      });
    }, 250);
    return () => clearTimeout(t);
  }, [values, finish, navigate]);

  const setParam = (key: ParamKey, v: number) =>
    setValues((s) => ({ ...s, [key]: clampParam(key, v) }));

  const choosePattern = (id: PatternId) =>
    setValues((s) => ({
      ...s,
      pattern: id,
      spacing: DESIGNS[id].spacing,
      thickness: DESIGNS[id].thickness,
    }));

  const fileName = `jhali-${values.pattern}-${values.width}x${values.height}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied", { description: "Anyone with the link sees this exact design." });
    } catch {
      toast.error("Couldn't copy the link — copy it from the address bar instead.");
    }
  };

  const exportImage = async (kind: "svg" | "png") => {
    const svg = svgRef.current;
    if (!svg) return;
    try {
      if (kind === "svg") downloadSvg(svg, fileName);
      else await downloadPng(svg, fileName);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export failed");
    }
  };

  const saveDesign = () => {
    const name = designName.trim() || `${preset.name} ${values.width}×${values.height}`;
    if (save({ ...values, finish, name })) {
      setDesignName("");
      toast.success(`Saved “${name}”`, {
        description: "Find it under My designs and on the Compare page.",
      });
    } else {
      toast.error("This browser blocked saving. Use Copy link to keep the design instead.");
    }
  };

  const price = Number.parseFloat(pricePerMetre);
  const totalMetres = (result.slatMetres + result.frameMetres) * 1.1;

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Interactive</p>
          <h1 className="mt-3 text-4xl font-semibold md:text-6xl">Design Studio</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Pick a pattern, size the panel and choose a finish. Open area, shade and a full build
            sheet update as you go — measured by sampling every third of a centimetre across the
            panel.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-full" onClick={copyLink}>
            <Link2 /> Copy link
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => exportImage("svg")}>
            <Download /> SVG
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => exportImage("png")}>
            <ImageIcon /> PNG
          </Button>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* Left: drawing + build sheet */}
        <div className="min-w-0 space-y-8">
          <div className="rounded-3xl border border-border bg-weave">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-card/70 px-5 py-3 backdrop-blur-sm rounded-t-3xl">
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold">{preset.name}</p>
                <p className="text-xs text-muted-foreground">
                  {cm(values.width)} × {cm(values.height)} · spacing {cm(values.spacing)} · slat{" "}
                  {cm(values.thickness)}
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground">
                <Ruler className="size-4" /> Dimensions
                <Switch
                  checked={showDims}
                  onCheckedChange={setShowDims}
                  aria-label="Show dimensions"
                />
              </label>
            </div>
            <div className="flex items-start justify-center p-6 md:p-10">
              <div
                className="w-full drop-shadow-xl"
                style={{ maxWidth: `min(100%, ${(values.width / values.height) * 560}px)` }}
              >
                <JhaliPanel
                  ref={svgRef}
                  pattern={values.pattern}
                  spacing={values.spacing}
                  thickness={values.thickness}
                  width={values.width}
                  height={values.height}
                  frame={values.frame}
                  finish={finish}
                  showDimensions={showDims}
                  title={`${preset.name}, ${values.width} by ${values.height} centimetres`}
                />
              </div>
            </div>
          </div>

          <section aria-labelledby="build-sheet">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Build sheet</p>
                <h2 id="build-sheet" className="mt-2 text-2xl font-semibold md:text-3xl">
                  What it takes to make
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">Quantities update with every change.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatTile
                label="Lattice slats"
                value={`${result.slatMetres.toFixed(1)} m`}
                hint="inside the frame"
              />
              <StatTile
                label="Frame"
                value={`${result.frameMetres.toFixed(1)} m`}
                hint={`${cm(values.frame)} members`}
              />
              <StatTile
                label="Pieces to cut"
                value={String(result.pieces)}
                hint={`longest ${cm(Math.round(result.longestPiece))}`}
              />
              <StatTile
                label="Bamboo to buy"
                value={`${totalMetres.toFixed(1)} m`}
                hint="incl. 10% cutting waste"
              />
              <StatTile
                label="Lashing joints"
                value={String(result.joints)}
                hint="where slats cross or meet"
              />
              <StatTile
                label="Frame fixings"
                value={String(result.frameFixings)}
                hint="slat ends into frame"
              />
              <StatTile label="Panel area" value={`${result.areaM2.toFixed(2)} m²`} />
              <StatTile
                label="Slat per m²"
                value={`${(result.slatMetres / result.areaM2).toFixed(1)} m`}
                hint="material intensity"
              />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 rounded-2xl border border-border bg-card p-6 shadow-soft md:grid-cols-[1fr_260px]">
              <ol className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                {[
                  <>
                    <strong className="text-foreground">Select & treat.</strong> Choose mature,
                    treated bamboo and split it into uniform {cm(values.thickness)} slats.
                  </>,
                  <>
                    <strong className="text-foreground">Draw to scale.</strong> Export this drawing
                    and print it at full size as a cutting template.
                  </>,
                  <>
                    <strong className="text-foreground">Build the frame.</strong> Join{" "}
                    {result.frameMetres.toFixed(1)} m of {cm(values.frame)} bamboo into a rigid{" "}
                    {cm(values.width)} × {cm(values.height)} rectangle.
                  </>,
                  <>
                    <strong className="text-foreground">Cut, sand, seal.</strong> Cut{" "}
                    {result.pieces} pieces (the longest is {cm(Math.round(result.longestPiece))}),
                    sand the ends and seal them.
                  </>,
                  <>
                    <strong className="text-foreground">Assemble.</strong> Fix {result.frameFixings}{" "}
                    slat ends into the frame, then tie {result.joints} crossings with natural twine
                    or galvanised fixings.
                  </>,
                  <>
                    <strong className="text-foreground">Finish.</strong>{" "}
                    {FINISHES.find((x) => x.id === finish)?.note} Re-coat every one to two years.
                  </>,
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="self-start rounded-xl bg-secondary p-4">
                <label
                  htmlFor="price"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Bamboo price per metre (₹)
                </label>
                <Input
                  id="price"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  placeholder="e.g. 40"
                  value={pricePerMetre}
                  onChange={(e) => setPricePerMetre(e.target.value)}
                  className="mt-2 bg-card"
                />
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Estimated bamboo cost
                </p>
                <p className="mt-1 font-display text-3xl font-semibold">
                  {Number.isFinite(price) && price > 0
                    ? `₹${Math.round(price * totalMetres).toLocaleString("en-IN")}`
                    : "—"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {totalMetres.toFixed(1)} m of slat and frame; twine and sealant extra.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right: controls + results */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Open area</p>
            <p className="font-display text-6xl font-semibold tabular-nums">
              {result.openness.toFixed(1)}%
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-primary-foreground/20">
              <div
                className="h-full rounded-full bg-sage transition-all"
                style={{ width: `${result.openness}%` }}
              />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
              {[
                ["Daylight", result.rating],
                ["Ventilation", result.rating],
                ["Shade & privacy", result.shade],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] uppercase tracking-wider opacity-70">{k}</dt>
                  <dd className="mt-0.5 font-semibold leading-tight text-bamboo-light">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-sm font-semibold">Pattern</p>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {PATTERN_IDS.map((id) => (
                <button
                  key={id}
                  onClick={() => choosePattern(id)}
                  className={cn(
                    "group rounded-lg border p-1 transition-all",
                    id === values.pattern
                      ? "border-bamboo-shadow ring-2 ring-bamboo"
                      : "border-border hover:-translate-y-0.5 hover:border-bamboo",
                  )}
                  aria-pressed={id === values.pattern}
                  aria-label={DESIGNS[id].name}
                  title={DESIGNS[id].name}
                >
                  <div className="overflow-hidden rounded-sm">
                    <JhaliPanel
                      pattern={id}
                      spacing={DESIGNS[id].spacing}
                      thickness={DESIGNS[id].thickness}
                      width={60}
                      height={75}
                      frame={3}
                      finish={finish}
                    />
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              <strong className="text-foreground">{preset.name}.</strong> {preset.blurb}
            </p>
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-soft">
            {FIELDS.map((f) => (
              <ParamControl
                key={f.key}
                field={f}
                value={values[f.key]}
                onChange={(v) => setParam(f.key, v)}
              />
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 rounded-full"
              disabled={isPreset}
              onClick={() => setValues(presetParams(values.pattern))}
            >
              <RotateCcw /> Reset to {preset.original ? "original" : "default"} design
            </Button>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-sm font-semibold">Finish</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {FINISHES.map((fi) => (
                <button
                  key={fi.id}
                  onClick={() => setFinish(fi.id)}
                  aria-pressed={finish === fi.id}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-lg border p-2 text-xs font-medium transition-colors",
                    finish === fi.id
                      ? "border-bamboo-shadow ring-2 ring-bamboo"
                      : "border-border hover:border-bamboo",
                  )}
                >
                  <span
                    className="size-7 rounded-full border border-black/10"
                    style={{
                      background: `linear-gradient(135deg, ${fi.swatch[0]} 50%, ${fi.swatch[1]} 50%)`,
                    }}
                  />
                  {fi.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-sm font-semibold">My designs</p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                saveDesign();
              }}
            >
              <Input
                value={designName}
                onChange={(e) => setDesignName(e.target.value)}
                placeholder="Name this design"
                maxLength={60}
                aria-label="Design name"
              />
              <Button type="submit" className="shrink-0">
                <Bookmark /> Save
              </Button>
            </form>
            {designs.length > 0 ? (
              <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
                {designs.map((d) => {
                  const active = sameParams(d, values) && d.finish === finish;
                  return (
                    <li
                      key={d.id}
                      className="flex items-center gap-3 rounded-lg border border-border p-2"
                    >
                      <button
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        onClick={() => {
                          setValues({
                            pattern: d.pattern,
                            spacing: d.spacing,
                            thickness: d.thickness,
                            width: d.width,
                            height: d.height,
                            frame: d.frame,
                          });
                          setFinish(d.finish);
                        }}
                      >
                        <span className="w-9 shrink-0 overflow-hidden rounded-sm">
                          <JhaliPanel
                            pattern={d.pattern}
                            spacing={d.spacing}
                            thickness={d.thickness}
                            width={d.width}
                            height={d.height}
                            frame={d.frame}
                            finish={d.finish}
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{d.name}</span>
                          <span className="block text-xs text-muted-foreground">
                            {DESIGNS[d.pattern].name} · {d.width}×{d.height} cm
                          </span>
                        </span>
                        {active && <Check className="ml-auto size-4 shrink-0 text-leaf" />}
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 shrink-0 text-muted-foreground"
                        onClick={() => remove(d.id)}
                        aria-label={`Delete ${d.name}`}
                      >
                        <Trash2 />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                Saved designs stay in this browser and appear on the Compare page.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ParamControl({
  field,
  value,
  onChange,
}: {
  field: (typeof FIELDS)[number];
  value: number;
  onChange: (v: number) => void;
}) {
  const lim = LIMITS[field.key];
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const v = Number.parseFloat(draft);
    if (Number.isFinite(v)) onChange(Math.round(v * 10) / 10);
    setDraft(null);
  };
  const id = `param-${field.key}`;

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="min-w-0">
          <span className="block text-sm font-semibold text-foreground">{field.label}</span>
          <span className="block truncate text-xs text-muted-foreground">{field.hint}</span>
        </label>
        <div className="flex shrink-0 items-center gap-1.5">
          <Input
            id={id}
            type="number"
            inputMode="decimal"
            min={lim.min}
            max={lim.max}
            step={lim.step}
            value={draft ?? String(value)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && commit()}
            className="h-8 w-20 text-right font-semibold tabular-nums"
          />
          <span className="text-xs text-muted-foreground">cm</span>
        </div>
      </div>
      <Slider
        min={lim.min}
        max={lim.max}
        step={lim.step}
        value={[value]}
        onValueChange={([v]) => v !== undefined && onChange(v)}
        aria-label={field.label}
      />
    </div>
  );
}
