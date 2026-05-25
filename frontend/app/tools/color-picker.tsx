import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Clipboard from "expo-clipboard";
import React, { useState } from "react";
import { Dimensions, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, G, RadialGradient, Stop } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const WHEEL = Math.min(SW - 80, 280);

function hsvToRgb(h: number, s: number, v: number) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

function rgbToHex({ r, g, b }: { r: number; g: number; b: number }) {
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export default function ColorPickerScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<"camera" | "wheel">("wheel");
  const [hue, setHue] = useState(0);
  const [sat, setSat] = useState(0.85);
  const [val, setVal] = useState(0.9);

  const rgb = hsvToRgb(hue, sat, val);
  const hex = rgbToHex(rgb);

  const handleWheelTap = (e: { nativeEvent: { locationX: number; locationY: number } }) => {
    const cx = WHEEL / 2;
    const cy = WHEEL / 2;
    const dx = e.nativeEvent.locationX - cx;
    const dy = e.nativeEvent.locationY - cy;
    const r = Math.sqrt(dx * dx + dy * dy);
    const maxR = WHEEL / 2 - 10;
    if (r > maxR) return;
    haptics.selection();
    let h = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (h < 0) h += 360;
    setHue(h);
    setSat(Math.min(1, r / maxR));
  };

  const handleCopy = async () => {
    haptics.success();
    await Clipboard.setStringAsync(hex);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "color-picker",
      value: hex,
      unit: "color",
      note: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    });
  };

  return (
    <InstrumentScreen title="Color Picker" subtitle={mode === "wheel" ? "Wheel mode" : "Camera mode"} testID="tool-color-picker">
      <View style={styles.body}>
        <View style={styles.modeToggle}>
          <Pressable
            testID="color-mode-wheel"
            onPress={() => {
              haptics.selection();
              setMode("wheel");
            }}
            style={[
              styles.modeBtn,
              {
                backgroundColor: mode === "wheel" ? palette.accentYellow : palette.surface,
                borderColor: mode === "wheel" ? palette.accentYellow : palette.border,
              },
            ]}
          >
            <Text style={{ color: mode === "wheel" ? "#000" : palette.textPrimary, fontWeight: "600", fontSize: 13 }}>Color Wheel</Text>
          </Pressable>
          <Pressable
            testID="color-mode-camera"
            onPress={() => {
              haptics.selection();
              setMode("camera");
            }}
            style={[
              styles.modeBtn,
              {
                backgroundColor: mode === "camera" ? palette.accentYellow : palette.surface,
                borderColor: mode === "camera" ? palette.accentYellow : palette.border,
              },
            ]}
          >
            <Text style={{ color: mode === "camera" ? "#000" : palette.textPrimary, fontWeight: "600", fontSize: 13 }}>Camera</Text>
          </Pressable>
        </View>

        {mode === "wheel" ? (
          <Pressable onPress={handleWheelTap} testID="color-wheel">
            <Svg width={WHEEL} height={WHEEL}>
              <Defs>
                <RadialGradient id="sat" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor="#FFFFFF" />
                  <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              {/* Hue ring made of slices */}
              <G>
                {Array.from({ length: 60 }).map((_, i) => {
                  const startA = (i * 6 * Math.PI) / 180;
                  const endA = ((i + 1) * 6 * Math.PI) / 180;
                  const r = WHEEL / 2 - 10;
                  const cx = WHEEL / 2;
                  const cy = WHEEL / 2;
                  const sx = cx + r * Math.cos(startA);
                  const sy = cy + r * Math.sin(startA);
                  const ex = cx + r * Math.cos(endA);
                  const ey = cy + r * Math.sin(endA);
                  const color = rgbToHex(hsvToRgb(i * 6, 1, 1));
                  return (
                    <G key={i}>
                      <Circle cx={cx} cy={cy} r={r} fill="none" />
                      <Circle
                        cx={(sx + ex) / 2}
                        cy={(sy + ey) / 2}
                        r={(2 * Math.PI * r) / 60 / 2 + 3}
                        fill={color}
                      />
                    </G>
                  );
                })}
              </G>
              <Circle cx={WHEEL / 2} cy={WHEEL / 2} r={WHEEL / 2 - 16} fill="url(#sat)" />
              <Circle cx={WHEEL / 2} cy={WHEEL / 2} r={WHEEL / 2 - 50} fill={hex} stroke={palette.background} strokeWidth={4} />
              {/* Indicator */}
              <Circle
                cx={WHEEL / 2 + sat * (WHEEL / 2 - 10) * Math.cos((hue * Math.PI) / 180)}
                cy={WHEEL / 2 + sat * (WHEEL / 2 - 10) * Math.sin((hue * Math.PI) / 180)}
                r={8}
                fill="transparent"
                stroke="#FFFFFF"
                strokeWidth={3}
              />
            </Svg>
          </Pressable>
        ) : !permission ? null : !permission.granted ? (
          <View style={styles.empty}>
            <Ionicons name="color-palette-outline" size={48} color={palette.textSecondary} />
            <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center", paddingHorizontal: 24 }]}>
              Camera color picking needs the camera
            </Text>
            <Pressable
              testID="color-permission-btn"
              onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
              style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
            >
              <Text style={{ color: "#000", fontWeight: "700" }}>
                {permission.canAskAgain ? "Allow Camera" : "Open Settings"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.camWrap, { borderColor: palette.border }]}>
            <CameraView style={StyleSheet.absoluteFill} facing="back" />
            <View style={[styles.cursor, { borderColor: palette.accentYellow }]} pointerEvents="none">
              <View style={[styles.cursorDot, { backgroundColor: palette.accentYellow }]} />
            </View>
            <Text style={[styles.camHint, { color: "#FFFFFF" }]}>
              Frame analysis requires a dev build. Use Color Wheel for now.
            </Text>
          </View>
        )}

        <View style={[styles.swatch, { backgroundColor: hex }]} testID="color-swatch" />

        <View style={[styles.valuesCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.valRow}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>HEX</Text>
            <Text style={[styles.valText, { color: palette.textPrimary }]} testID="color-hex">{hex}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: palette.border }]} />
          <View style={styles.valRow}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>RGB</Text>
            <Text style={[styles.valText, { color: palette.textPrimary }]}>
              {rgb.r}, {rgb.g}, {rgb.b}
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: palette.border }]} />
          <View style={styles.valRow}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>HSV</Text>
            <Text style={[styles.valText, { color: palette.textPrimary }]}>
              {hue.toFixed(0)}°, {(sat * 100).toFixed(0)}%, {(val * 100).toFixed(0)}%
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="color-copy"
            onPress={handleCopy}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name="copy-outline" size={16} color={palette.textPrimary} />
            <Text style={{ color: palette.textPrimary, fontWeight: "600", marginLeft: 6 }}>Copy hex</Text>
          </Pressable>
          <Pressable
            testID="color-save"
            onPress={handleSave}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen, gap: spacing.md },
  modeToggle: { flexDirection: "row", gap: 8 },
  modeBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  camWrap: { width: WHEEL, height: WHEEL, borderRadius: radii.card, borderWidth: 1, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  cursor: { width: 40, height: 40, borderRadius: 20, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  cursorDot: { width: 8, height: 8, borderRadius: 4 },
  camHint: { position: "absolute", bottom: 8, fontSize: 11, textAlign: "center", paddingHorizontal: 12 },
  swatch: { width: "100%", height: 50, borderRadius: radii.button },
  valuesCard: { width: "100%", padding: spacing.md, borderRadius: radii.card, borderWidth: 1 },
  valRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 },
  valText: { fontSize: 17, fontVariant: ["tabular-nums"], fontWeight: "500" },
  divider: { height: 1 },
  actions: { flexDirection: "row", gap: 12 },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button, borderWidth: 1 },
  empty: { width: WHEEL, height: WHEEL, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
