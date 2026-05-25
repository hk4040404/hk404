import { Ionicons } from "@expo/vector-icons";
import { Accelerometer } from "expo-sensors";
import React, { useEffect, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Line, Path, Rect } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const W = SW - 40;
const H = 200;

export default function SlopeScreen() {
  const { palette } = useTheme();
  const [{ x, y, z }, setXYZ] = useState({ x: 0, y: 0, z: 1 });

  useEffect(() => {
    let sub: ReturnType<typeof Accelerometer.addListener> | null = null;
    (async () => {
      try {
        const ok = await Accelerometer.isAvailableAsync();
        if (!ok) return;
        Accelerometer.setUpdateInterval(80);
        sub = Accelerometer.addListener(setXYZ);
      } catch {}
    })();
    return () => {
      try { sub?.remove(); } catch {}
    };
  }, []);

  // Slope using the long axis (y-tilt). Positive = uphill, negative = downhill.
  const angleDeg = Math.atan2(y, Math.sqrt(x * x + z * z)) * (180 / Math.PI);
  const angleRad = (angleDeg * Math.PI) / 180;
  const gradient = Math.tan(angleRad) * 100; // %
  const riseRun = Math.abs(Math.tan(angleRad)) > 0 ? `1 : ${(1 / Math.tan(angleRad)).toFixed(1)}` : "—";

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "slope",
      value: `${gradient.toFixed(1)}% · ${angleDeg.toFixed(1)}°`,
      unit: "gradient",
    });
  };

  const handleZero = () => {
    haptics.medium();
  };

  // Visualization: triangle that tilts based on angle
  const tiltDeg = Math.max(-30, Math.min(30, angleDeg));
  const triHeight = Math.abs(Math.tan((tiltDeg * Math.PI) / 180)) * (W - 80);
  const ascending = tiltDeg > 0;

  const stateColor = Math.abs(gradient) < 5
    ? palette.accentGreen
    : Math.abs(gradient) < 15
    ? palette.accentYellow
    : Math.abs(gradient) < 30
    ? palette.accentOrange
    : palette.accentRed;

  return (
    <InstrumentScreen
      title="Slope"
      subtitle={angleDeg > 1 ? "Uphill" : angleDeg < -1 ? "Downhill" : "Level"}
      accent={stateColor}
      testID="tool-slope"
    >
      <View style={styles.body}>
        <View style={[styles.scene, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Svg width={W} height={H}>
            <Rect x={0} y={H - 4} width={W} height={4} fill={palette.border} />
            <Path
              d={ascending
                ? `M 40 ${H - 20} L ${W - 40} ${H - 20 - triHeight} L ${W - 40} ${H - 20} Z`
                : `M 40 ${H - 20 - triHeight} L ${W - 40} ${H - 20} L 40 ${H - 20} Z`}
              fill={`${stateColor}33`}
              stroke={stateColor}
              strokeWidth={2}
            />
            <Line
              x1={40}
              y1={ascending ? H - 20 : H - 20 - triHeight}
              x2={W - 40}
              y2={ascending ? H - 20 - triHeight : H - 20}
              stroke={stateColor}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </Svg>
        </View>

        <View style={styles.bigBlock}>
          <Text style={[styles.big, { color: stateColor }]} testID="slope-percent">
            {gradient >= 0 ? "+" : ""}{gradient.toFixed(1)}%
          </Text>
          <Text style={[typography.body, { color: palette.textSecondary, marginTop: 4 }]}>gradient</Text>
        </View>

        <View style={styles.stats}>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Angle</Text>
            <Text style={[styles.statVal, { color: palette.textPrimary }]} testID="slope-angle">{angleDeg.toFixed(1)}°</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Ratio</Text>
            <Text style={[styles.statVal, { color: palette.textPrimary }]}>{riseRun}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="slope-zero"
            onPress={handleZero}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Zero</Text>
          </Pressable>
          <Pressable
            testID="slope-save"
            onPress={handleSave}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.sm, paddingHorizontal: 24 }]}>
          Place phone flat on the surface (long edge along the slope)
        </Text>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen, gap: spacing.md },
  scene: { borderRadius: radii.card, borderWidth: 1, overflow: "hidden", padding: 4, marginTop: spacing.md },
  bigBlock: { alignItems: "center" },
  big: { fontSize: 72, fontWeight: "200", fontVariant: ["tabular-nums"], letterSpacing: -2 },
  stats: { flexDirection: "row", gap: spacing.md, width: "100%" },
  stat: { flex: 1, padding: spacing.md, borderRadius: radii.card, borderWidth: 1, alignItems: "center" },
  statVal: { fontSize: 28, fontWeight: "300", fontVariant: ["tabular-nums"], marginTop: 2 },
  actions: { flexDirection: "row", gap: 12, marginTop: spacing.sm },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button, borderWidth: 1 },
});
