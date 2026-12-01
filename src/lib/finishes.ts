/** Surface finishes for the rendered panel. Colours live in `src/styles.css` as `.finish-*`. */
export type FinishId = "natural" | "carbonised" | "weathered" | "ebony";

export interface Finish {
  id: FinishId;
  name: string;
  note: string;
  /** Swatch colours for the picker (bamboo, shadow). */
  swatch: [string, string];
}

export const FINISHES: Finish[] = [
  {
    id: "natural",
    name: "Natural",
    note: "Clear weatherproof varnish over golden bamboo.",
    swatch: ["#C69A58", "#79502D"],
  },
  {
    id: "carbonised",
    name: "Carbonised",
    note: "Heat-treated to a caramel brown; resists insects and fungus.",
    swatch: ["#9A6A3A", "#4E3119"],
  },
  {
    id: "weathered",
    name: "Weathered",
    note: "Left to silver outdoors under a breathable oil sealant.",
    swatch: ["#B5AE9E", "#6F6A5E"],
  },
  {
    id: "ebony",
    name: "Ebony",
    note: "Dark natural stain for bold shadows against pale walls.",
    swatch: ["#4A3B30", "#1F1813"],
  },
];

export const FINISH_IDS = FINISHES.map((f) => f.id) as [FinishId, ...FinishId[]];

export const finishClass = (id: FinishId) => (id === "natural" ? "" : `finish-${id}`);
