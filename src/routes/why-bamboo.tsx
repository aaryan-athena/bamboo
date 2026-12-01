import { createFileRoute } from "@tanstack/react-router";

import groveImg from "@/assets/bamboo-grove.jpg";

export const Route = createFileRoute("/why-bamboo")({
  head: () => ({
    meta: [
      { title: "Why Bamboo? — Bamboo Jhali Design Studio" },
      {
        name: "description",
        content:
          "Why bamboo and the traditional jhali make a sustainable pair: fast-renewing material, low embodied energy and passive cooling.",
      },
      { property: "og:title", content: "Why bamboo makes sustainable shade" },
      {
        property: "og:description",
        content: "Fast-renewing material meets a centuries-old passive cooling idea.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WhyBamboo,
});

const FACTS = [
  {
    big: "3–5 yrs",
    text: "Many bamboo species are ready to harvest in a few years — hardwood trees can take decades.",
  },
  {
    big: "Regrows",
    text: "Bamboo is a grass: cut culms regrow from the same root system, so there's no replanting.",
  },
  {
    big: "Local",
    text: "Bamboo grows across South and Southeast Asia, so screens can be made close to where they're used.",
  },
  {
    big: "0 kWh",
    text: "A jhali uses no electricity to cool — it works with sun angles and breezes.",
  },
];

const SECTIONS = [
  {
    title: "An old idea for a hot climate",
    text: "For centuries, buildings across India have used jhalis — perforated screens of stone, wood or brick — to give privacy, block direct sun and let air move through. They turn a solid wall into one that breathes.",
  },
  {
    title: "Swapping stone for a grass",
    text: "Carved stone and concrete take a lot of energy to quarry, cut and transport. Bamboo needs only to be harvested, dried and treated, so a bamboo jhali carries far less embodied energy into the building.",
  },
  {
    title: "Less air-conditioning",
    text: "Shading a wall or window before sunlight hits it is one of the most effective ways to keep a room cool. Paired with cross-ventilation, a good screen can reduce how often fans and AC need to run.",
  },
  {
    title: "Finding the balance",
    text: "Too open and the screen gives little shade; too dense and it blocks light and air. That trade-off is exactly what the Design Studio measures — it helps choose a pattern that suits each wall.",
  },
];

function WhyBamboo() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-12 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <p className="eyebrow">Sustainability</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Why bamboo?</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Buildings use a huge share of the world's energy, and much of it goes to cooling. Bamboo
            jhalis tackle that from two sides: a renewable material, shaped into a screen that cools
            without power.
          </p>
        </div>
        <img
          src={groveImg}
          alt="Tall green bamboo culms in soft morning light"
          className="arch aspect-[4/5] w-full max-w-md justify-self-center object-cover shadow-panel"
          width={1024}
          height={1536}
          loading="lazy"
        />
      </section>

      <section className="bg-weave py-16">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.big} className="rounded-2xl bg-card p-6 shadow-soft">
              <p className="font-display text-4xl font-semibold text-leaf">{f.big}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-20">
        <ol className="space-y-12">
          {SECTIONS.map((s, i) => (
            <li key={s.title} className="grid gap-4 md:grid-cols-[64px_1fr]">
              <span className="font-display text-5xl font-semibold text-bamboo">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="text-2xl font-semibold md:text-3xl">{s.title}</h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
