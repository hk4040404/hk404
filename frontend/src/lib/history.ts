import { storage } from "@/src/utils/storage";

import { uuidv4 } from "./uuid";

export type ToolId =
  | "compass"
  | "level"
  | "distance"
  | "protractor"
  | "plumb"
  | "screen-ruler"
  | "pedometer"
  | "gps"
  | "altimeter"
  | "metal-detector"
  | "sound-meter"
  | "vibration"
  | "heart-rate"
  | "stopwatch"
  | "counter"
  | "converter"
  | "flashlight"
  | "magnifier"
  | "mirror"
  | "qr"
  | "bike-tilt"
  | "color-picker"
  | "lux-meter"
  | "slope";

export interface HistoryEntry {
  id: string;
  tool: ToolId;
  value: string;
  unit?: string;
  note?: string;
  timestamp: number;
  starred?: boolean;
  meta?: Record<string, string | number | boolean>;
}

const KEY = "history:entries";

export const historyStore = {
  async list(): Promise<HistoryEntry[]> {
    const raw = await storage.getItem<string>(KEY, "[]");
    try {
      const arr = JSON.parse(raw ?? "[]");
      if (Array.isArray(arr)) return arr as HistoryEntry[];
    } catch {}
    return [];
  },

  async save(entry: Omit<HistoryEntry, "id" | "timestamp">): Promise<HistoryEntry> {
    const all = await historyStore.list();
    const full: HistoryEntry = {
      ...entry,
      id: uuidv4(),
      timestamp: Date.now(),
    };
    all.unshift(full);
    await storage.setItem(KEY, JSON.stringify(all.slice(0, 500)));
    return full;
  },

  async remove(id: string): Promise<void> {
    const all = await historyStore.list();
    const next = all.filter((e) => e.id !== id);
    await storage.setItem(KEY, JSON.stringify(next));
  },

  async toggleStar(id: string): Promise<void> {
    const all = await historyStore.list();
    const next = all.map((e) => (e.id === id ? { ...e, starred: !e.starred } : e));
    await storage.setItem(KEY, JSON.stringify(next));
  },

  async clear(): Promise<void> {
    await storage.setItem(KEY, "[]");
  },

  async toCsv(): Promise<string> {
    const all = await historyStore.list();
    const header = "id,tool,value,unit,note,timestamp,starred";
    const rows = all.map((e) =>
      [
        e.id,
        e.tool,
        JSON.stringify(e.value ?? ""),
        e.unit ?? "",
        JSON.stringify(e.note ?? ""),
        new Date(e.timestamp).toISOString(),
        e.starred ? "true" : "false",
      ].join(","),
    );
    return [header, ...rows].join("\n");
  },
};
