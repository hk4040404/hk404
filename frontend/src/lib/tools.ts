import { ToolId } from "./history";

export interface ToolMeta {
  id: ToolId;
  title: string;
  subtitle: string;
  icon: string; // Ionicons name
  color: string;
  route: string;
}

export const TOOL_CATEGORIES: { title: string; tools: ToolMeta[] }[] = [
  {
    title: "Measure",
    tools: [
      { id: "level", title: "Level", subtitle: "Spirit bubble", icon: "git-compare-outline", color: "#30D158", route: "/tools/level" },
      { id: "distance", title: "Distance", subtitle: "AR ruler", icon: "scan-outline", color: "#FFCC00", route: "/tools/distance" },
      { id: "protractor", title: "Protractor", subtitle: "Angle gauge", icon: "triangle-outline", color: "#FF9F0A", route: "/tools/protractor" },
      { id: "plumb", title: "Plumb Bob", subtitle: "Vertical line", icon: "swap-vertical-outline", color: "#5E5CE6", route: "/tools/plumb" },
      { id: "screen-ruler", title: "Ruler", subtitle: "On-screen", icon: "resize-outline", color: "#FF453A", route: "/tools/screen-ruler" },
      { id: "pedometer", title: "Pedometer", subtitle: "Tape measure", icon: "walk-outline", color: "#64D2FF", route: "/tools/pedometer" },
    ],
  },
  {
    title: "Sense",
    tools: [
      { id: "compass", title: "Compass", subtitle: "True / Magnetic", icon: "compass-outline", color: "#FFCC00", route: "/tools/compass" },
      { id: "gps", title: "GPS Speed", subtitle: "Trip recorder", icon: "speedometer-outline", color: "#30D158", route: "/tools/gps" },
      { id: "altimeter", title: "Altimeter", subtitle: "Pressure & altitude", icon: "trending-up-outline", color: "#64D2FF", route: "/tools/altimeter" },
      { id: "metal-detector", title: "Metal Detect", subtitle: "Magnetometer", icon: "magnet-outline", color: "#FF9F0A", route: "/tools/metal-detector" },
      { id: "sound-meter", title: "Sound Meter", subtitle: "Decibel meter", icon: "mic-outline", color: "#FF453A", route: "/tools/sound-meter" },
      { id: "vibration", title: "Seismometer", subtitle: "3-axis g-force", icon: "pulse-outline", color: "#BF5AF2", route: "/tools/vibration" },
    ],
  },
  {
    title: "Time & Count",
    tools: [
      { id: "stopwatch", title: "Stopwatch", subtitle: "Laps & timer", icon: "stopwatch-outline", color: "#FFCC00", route: "/tools/stopwatch" },
      { id: "counter", title: "Counter", subtitle: "Tally clicker", icon: "add-circle-outline", color: "#30D158", route: "/tools/counter" },
      { id: "heart-rate", title: "Heart Rate", subtitle: "Camera PPG", icon: "heart-outline", color: "#FF453A", route: "/tools/heart-rate" },
    ],
  },
  {
    title: "Utility",
    tools: [
      { id: "converter", title: "Converter", subtitle: "13 categories", icon: "swap-horizontal-outline", color: "#5E5CE6", route: "/tools/converter" },
      { id: "flashlight", title: "Flashlight", subtitle: "SOS & strobe", icon: "flashlight-outline", color: "#FFCC00", route: "/tools/flashlight" },
      { id: "magnifier", title: "Magnifier", subtitle: "10× zoom", icon: "search-outline", color: "#64D2FF", route: "/tools/magnifier" },
      { id: "mirror", title: "Mirror", subtitle: "Front camera", icon: "image-outline", color: "#FF9F0A", route: "/tools/mirror" },
      { id: "qr", title: "QR Scanner", subtitle: "Codes & barcodes", icon: "qr-code-outline", color: "#30D158", route: "/tools/qr" },
      { id: "color-picker", title: "Color Picker", subtitle: "Camera + wheel", icon: "color-palette-outline", color: "#BF5AF2", route: "/tools/color-picker" },
      { id: "lux-meter", title: "Lux Meter", subtitle: "Light intensity", icon: "sunny-outline", color: "#FFCC00", route: "/tools/lux-meter" },
    ],
  },
  {
    title: "Pro",
    tools: [
      { id: "bike-tilt", title: "Bike Tilt", subtitle: "Lean analyser", icon: "bicycle-outline", color: "#30D158", route: "/tools/bike-tilt" },
      { id: "slope", title: "Slope", subtitle: "Gradient %", icon: "trending-up-outline", color: "#FF9F0A", route: "/tools/slope" },
    ],
  },
];

export const ALL_TOOLS: ToolMeta[] = TOOL_CATEGORIES.flatMap((c) => c.tools);

export const TOOL_BY_ID: Record<ToolId, ToolMeta> = ALL_TOOLS.reduce(
  (acc, t) => ({ ...acc, [t.id]: t }),
  {} as Record<ToolId, ToolMeta>,
);
