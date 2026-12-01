/** "My designs" — custom jhalis kept in this browser's localStorage. */
import { useSyncExternalStore } from "react";

import { FINISH_IDS, type FinishId } from "@/lib/finishes";
import { PATTERN_IDS, type DesignParams } from "@/lib/jhali";

export interface SavedDesign extends DesignParams {
  id: string;
  name: string;
  finish: FinishId;
  savedAt: number;
}

const KEY = "bamboo-jhali:designs";
const EVENT = "bamboo-jhali:designs-changed";
const EMPTY: SavedDesign[] = [];

let cacheRaw: string | null = null;
let cache: SavedDesign[] = EMPTY;

function isDesign(v: unknown): v is SavedDesign {
  if (!v || typeof v !== "object") return false;
  const d = v as Record<string, unknown>;
  return (
    typeof d["id"] === "string" &&
    typeof d["name"] === "string" &&
    PATTERN_IDS.includes(d["pattern"] as never) &&
    FINISH_IDS.includes(d["finish"] as never) &&
    ["spacing", "thickness", "width", "height", "frame"].every((k) => typeof d[k] === "number")
  );
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function getSnapshot(): SavedDesign[] {
  const raw = readRaw();
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(parsed) ? parsed.filter(isDesign) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(designs: SavedDesign[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(designs));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function useSavedDesigns() {
  const designs = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  return {
    designs,
    save(design: Omit<SavedDesign, "id" | "savedAt">): boolean {
      const entry: SavedDesign = {
        ...design,
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        savedAt: Date.now(),
      };
      return write([entry, ...getSnapshot()]);
    },
    remove(id: string) {
      write(getSnapshot().filter((d) => d.id !== id));
    },
  };
}
