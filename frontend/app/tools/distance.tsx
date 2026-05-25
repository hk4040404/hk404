import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useState } from "react";
import { Dimensions, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Text as SvgText } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW, height: SH } = Dimensions.get("window");

interface Pt { x: number; y: number }

// Approximate scale: 100px ≈ 5cm at arms length (very rough — needs ARKit for real)
const PX_TO_CM = 0.05;

function dist(a: Pt, b: Pt) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export default function DistanceScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [points, setPoints] = useState<Pt[]>([]);
  const [unit, setUnit] = useState<"cm" | "in">("cm");

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <InstrumentScreen title="Distance" testID="tool-distance">
        <View style={styles.empty}>
          <Ionicons name="scan-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Distance measure needs the camera
          </Text>
          <Pressable
            testID="dist-permission-btn"
            onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
            style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
          >
            <Text style={{ color: "#000", fontWeight: "700" }}>
              {permission.canAskAgain ? "Allow Camera" : "Open Settings"}
            </Text>
          </Pressable>
          <Text style={[typography.caption, { color: palette.textTertiary, marginTop: spacing.md, textAlign: "center", paddingHorizontal: 20 }]}>
            For true AR measurements, a development build with ARKit is required.
          </Text>
        </View>
      </InstrumentScreen>
    );
  }

  const handleTap = (x: number, y: number) => {
    haptics.light();
    setPoints((p) => (p.length >= 2 ? [{ x, y }] : [...p, { x, y }]));
  };

  const handleClear = () => {
    haptics.warning();
    setPoints([]);
  };

  const handleSave = async () => {
    if (points.length < 2) return;
    haptics.success();
    const d = dist(points[0], points[1]);
    const cm = d * PX_TO_CM;
    await historyStore.save({
      tool: "distance",
      value: unit === "cm" ? `${cm.toFixed(1)} cm` : `${(cm / 2.54).toFixed(2)} in`,
      unit,
      note: "Approximate (no ARKit)",
    });
  };

  const d = points.length === 2 ? dist(points[0], points[1]) : 0;
  const cm = d * PX_TO_CM;
  const display = unit === "cm" ? `${cm.toFixed(1)} cm` : `${(cm / 2.54).toFixed(2)} in`;

  return (
    <InstrumentScreen title="Distance" subtitle={`Tap to place ${2 - points.length} point${2 - points.length === 1 ? "" : "s"}`} testID="tool-distance">
      <View style={styles.body}>
        <Pressable
          style={[styles.preview, { borderColor: palette.border }]}
          onPress={(e) => handleTap(e.nativeEvent.locationX, e.nativeEvent.locationY)}
          testID="dist-canvas"
        >
          <CameraView style={StyleSheet.absoluteFill} facing="back" />
          <Svg style={StyleSheet.absoluteFill}>
            {points.length === 2 ? (
              <>
                <Line
                  x1={points[0].x}
                  y1={points[0].y}
                  x2={points[1].x}
                  y2={points[1].y}
                  stroke={palette.accentYellow}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
                <SvgText
                  x={(points[0].x + points[1].x) / 2}
                  y={(points[0].y + points[1].y) / 2 - 10}
                  fontSize={16}
                  fill={palette.accentYellow}
                  fontWeight="700"
                  textAnchor="middle"
                  stroke={palette.background}
                  strokeWidth={3}
                >
                  {display}
                </SvgText>
                <SvgText
                  x={(points[0].x + points[1].x) / 2}
                  y={(points[0].y + points[1].y) / 2 - 10}
                  fontSize={16}
                  fill={palette.accentYellow}
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {display}
                </SvgText>
              </>
            ) : null}
            {points.map((p, i) => (
              <Circle key={i} cx={p.x} cy={p.y} r={10} fill={palette.accentYellow} opacity={0.4} />
            ))}
            {points.map((p, i) => (
              <Circle key={`d-${i}`} cx={p.x} cy={p.y} r={4} fill={palette.accentYellow} />
            ))}
          </Svg>
        </Pressable>

        <View style={[styles.bottom, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.unitToggle}>
            {(["cm", "in"] as const).map((u) => (
              <Pressable
                key={u}
                testID={`dist-unit-${u}`}
                onPress={() => {
                  haptics.selection();
                  setUnit(u);
                }}
                style={[
                  styles.unitBtn,
                  {
                    backgroundColor: unit === u ? palette.accentYellow : palette.background,
                    borderColor: unit === u ? palette.accentYellow : palette.border,
                  },
                ]}
              >
                <Text style={{ color: unit === u ? "#000" : palette.textPrimary, fontWeight: "600" }}>{u}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              testID="dist-clear"
              onPress={handleClear}
              disabled={points.length === 0}
              style={({ pressed }) => [
                styles.smallBtn,
                { backgroundColor: palette.background, borderColor: palette.border, opacity: points.length === 0 ? 0.4 : pressed ? 0.6 : 1 },
              ]}
            >
              <Ionicons name="refresh" size={16} color={palette.textPrimary} />
            </Pressable>
            <Pressable
              testID="dist-save"
              onPress={handleSave}
              disabled={points.length < 2}
              style={({ pressed }) => [
                styles.smallBtn,
                { backgroundColor: palette.accentYellow, opacity: points.length < 2 ? 0.4 : pressed ? 0.8 : 1, borderColor: palette.accentYellow },
              ]}
            >
              <Ionicons name="bookmark-outline" size={16} color="#000" />
            </Pressable>
          </View>
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: 6, paddingHorizontal: 20 }]}>
          Tap to place 2 points. Approximate distances — for ARKit precision use a development build.
        </Text>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: 8 },
  preview: { flex: 1, borderRadius: radii.card, borderWidth: 1, overflow: "hidden", backgroundColor: "#000" },
  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: radii.button,
    borderWidth: 1,
  },
  unitToggle: { flexDirection: "row", gap: 6 },
  unitBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  smallBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
