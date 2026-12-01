import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { JhaliPanel } from "@/components/JhaliPanel";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Project — Bamboo Jhali Design Studio" },
      {
        name: "description",
        content:
          "How Aarin Suri's school passion project models bamboo jhali screens with code to compare shade, daylight and ventilation.",
      },
      { property: "og:title", content: "About the Bamboo Jhali project" },
      {
        property: "og:description",
        content: "A school passion project modelling sustainable bamboo screens with code.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const STEPS = [
  {
    title: "Generate the pattern",
    text: "Each design is built from straight bamboo segments: crossing diagonals for the diamond, hexagon edges for the honeycomb, zig-zag rails on vertical slats for the chevron, a plain square grid, and three crossing directions for the kagome weave.",
  },
  {
    title: "Sample the panel",
    text: "The panel is covered in a grid of 3 points per centimetre — 162,000 points on a 120 × 150 cm panel. A point is blocked if it sits on the frame or within half a slat's thickness of any bamboo segment.",
  },
  {
    title: "Rate the result",
    text: "The share of unblocked points is the open area. 70% or more rates High, 55% Moderate to High, 40% Moderate, and anything lower Reduced — for both daylight and ventilation potential. Shade and privacy rate the other way round.",
  },
  {
    title: "Plan the build",
    text: "The slats are trimmed to the opening inside the frame to give a cut list: total bamboo, number of pieces, the longest piece, every crossing that needs lashing and every end fixed into the frame.",
  },
];

function About() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-20">
      <div className="grid gap-12 md:grid-cols-[1fr_280px]">
        <div>
          <p className="eyebrow">About</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">
            A passion project on designing with nature
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            I'm Aarin Suri. This project started with a question: can a traditional Indian jhali,
            made from bamboo instead of stone, help schools and homes stay cool with less energy? I
            wrote a Python program to draw jhali patterns and measure how open each one is — this
            website brings that program to life so anyone can experiment with it.
          </p>
        </div>
        <div className="hidden rotate-2 rounded-md bg-card p-2 shadow-panel md:block">
          <JhaliPanel pattern="chevron" spacing={18} thickness={4} />
        </div>
      </div>

      <section className="mt-20">
        <h2 className="text-3xl font-semibold md:text-4xl">How the model works</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary font-display font-semibold text-primary-foreground">
                {i + 1}
              </span>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-3xl bg-weave p-8 md:p-12">
        <h2 className="text-2xl font-semibold md:text-3xl">Limitations & next steps</h2>
        <ul className="mt-5 list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            Open area is a geometric estimate — it doesn't model sun angles, wind speed or heat.
          </li>
          <li>Ratings are indicative; real performance needs on-site environmental testing.</li>
          <li>Next: build a physical prototype and measure light and temperature behind it.</li>
        </ul>
        <Button asChild size="lg" className="mt-8 rounded-full">
          <Link to="/studio">
            Try the Design Studio <ArrowRight />
          </Link>
        </Button>
      </section>
    </div>
  );
}
