import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

import { storage } from "@/src/utils/storage";

import { getPalette, Palette } from "./tokens";

export type ThemeMode = "auto" | "light" | "dark";

interface ThemeCtx {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  scheme: "light" | "dark";
  palette: Palette;
}

const ThemeContext = createContext<ThemeCtx | null>(null);

const STORAGE_KEY = "settings:themeMode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("auto");

  useEffect(() => {
    (async () => {
      const saved = await storage.getItem<string>(STORAGE_KEY, "auto");
      if (saved === "light" || saved === "dark" || saved === "auto") {
        setModeState(saved);
      }
    })();
  }, []);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    storage.setItem(STORAGE_KEY, m);
  };

  const scheme: "light" | "dark" =
    mode === "auto" ? (system === "light" ? "light" : "dark") : mode;

  const value = useMemo<ThemeCtx>(
    () => ({ mode, setMode, scheme, palette: getPalette(scheme) }),
    [mode, scheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
