import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Leaf, Sun, Wind } from "lucide-react";

import heroImg from "@/assets/hero-jhali.jpg";
import { JhaliPanel } from "@/components/JhaliPanel";
import { Button } from "@/components/ui/button";
import { DESIGNS, PATTERN_IDS } from "@/lib/jhali";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bamboo Jhali Design Studio — Shade Grown, Not Manufactured" },
      {
        name: "description",
        content:
          "A school passion project exploring bamboo jhali screens as a low-carbon way to shade buildings and let them breathe.",
      },
      { property: "og:title", content: "Bamboo Jhali Design Studio" },
      {
        property: "og:description",
        content: "Low-carbon bamboo lattice screens for natural shade and ventilation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const PILLARS = [
  {
    icon: Leaf,
    title: "Grown, not mined",
    text: "Bamboo is a fast-growing grass that regrows from its roots after harvest — no replanting, no quarry.",
  },
  {
    icon: Sun,
    title: "Filtered daylight",
    text: "A jhali breaks harsh sun into soft dappled light, cutting glare and heat on walls and windows.",
  },
  {
    icon: Wind,
    title: "Breathing walls",
    text: "Open lattices let breezes pass through, cooling spaces passively instead of with electricity.",
  },
];

function Home() {
  return (
    <>
      <section className="bg-sun">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:grid-cols-[1.1fr_0.9fr] md:pt-20">
          <div className="animate-rise">
            <p className="eyebrow">A sustainability passion project</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.02] text-foreground md:text-7xl">
              Shade that is <em className="font-normal text-leaf">grown</em>, not manufactured.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
              Jhalis are the traditional lattice screens of South Asian architecture. This project
              re-imagines them in bamboo — and uses code to measure how much light and air each
              pattern lets through.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link to="/studio">
                  Open the Design Studio <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/why-bamboo">Why bamboo?</Link>
              </Button>
            </div>
          </div>
          <div className="relative animate-rise [animation-delay:150ms]">
            <img
              src={heroImg}
              alt="A golden bamboo lattice screen casting diamond shadows across a school corridor"
              className="arch aspect-[4/5] w-full object-cover shadow-panel"
              width={1024}
              height={1536}
            />
            <div className="absolute -bottom-6 -left-6 hidden w-28 rotate-[-4deg] rounded-md bg-card p-1.5 shadow-soft md:block">
              <JhaliPanel pattern="honeycomb" spacing={16} thickness={3.5} />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-sage/40 text-leaf">
                <p.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-weave py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Five patterns, one panel</p>
              <h2 className="mt-3 text-4xl font-semibold md:text-5xl">120 × 150 cm of bamboo</h2>
            </div>
            <Link
              to="/compare"
              className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline"
            >
              See the results <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {PATTERN_IDS.map((id) => {
              const d = DESIGNS[id];
              return (
                <Link
                  key={id}
                  to="/studio"
                  search={{ pattern: id }}
                  className="group rounded-2xl bg-card p-4 shadow-soft transition-transform hover:-translate-y-1"
                >
                  <div className="overflow-hidden rounded-lg">
                    <JhaliPanel
                      pattern={id}
                      spacing={d.spacing}
                      thickness={d.thickness}
                      title={d.name}
                    />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold leading-tight">{d.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{d.blurb}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-leaf">
                    Try it{" "}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20 text-center">
        <h2 className="text-3xl font-semibold leading-tight md:text-5xl">
          “The most sustainable energy is the energy a building never needs.”
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
          Every hour a room stays cool without air-conditioning is electricity saved. A
          well-designed jhali is a small, beautiful way to get there.
        </p>
      </section>
    </>
  );
}
