import { ColorSchemeName } from "react-native";

export const palette = {
  dark: {
    background: "#000000",
    surface: "#15151A",
    surfaceElevated: "#1C1C1E",
    border: "#2A2A30",
    textPrimary: "#FFFFFF",
    textSecondary: "#8E8E93",
    textTertiary: "#48484A",
    accentBlue: "#007AFF",
    accentYellow: "#FFCC00",
    accentGreen: "#30D158",
    accentRed: "#FF453A",
    accentOrange: "#FF9F0A",
    overlayVignette: "rgba(10, 10, 12, 0.85)",
  },
  light: {
    background: "#F2F2F7",
    surface: "#FFFFFF",
    surfaceElevated: "#FFFFFF",
    border: "#E5E5EA",
    textPrimary: "#000000",
    textSecondary: "#8E8E93",
    textTertiary: "#C7C7CC",
    accentBlue: "#007AFF",
    accentYellow: "#FFCC00",
    accentGreen: "#34C759",
    accentRed: "#FF3B30",
    accentOrange: "#FF9500",
    overlayVignette: "rgba(255, 255, 255, 0.5)",
  },
};

export type Palette = typeof palette.dark;

export const getPalette = (scheme: ColorSchemeName | null | undefined): Palette =>
  scheme === "light" ? palette.light : palette.dark;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  screen: 20,
  touchMin: 44,
};

export const radii = {
  card: 24,
  button: 14,
  pill: 9999,
};

export const typography = {
  h1Instrument: {
    fontSize: 64,
    fontWeight: "300" as const,
    letterSpacing: -1.5,
    fontVariant: ["tabular-nums" as const],
  },
  h2Category: {
    fontSize: 22,
    fontWeight: "700" as const,
    letterSpacing: 0.35,
  },
  h3CardTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    letterSpacing: -0.4,
  },
  body: {
    fontSize: 17,
    fontWeight: "400" as const,
    letterSpacing: -0.4,
  },
  caption: {
    fontSize: 13,
    fontWeight: "500" as const,
    letterSpacing: -0.08,
  },
  monoReadout: {
    fontSize: 24,
    fontWeight: "500" as const,
    fontVariant: ["tabular-nums" as const],
  },
};
