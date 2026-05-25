import { Ionicons } from "@expo/vector-icons";
import { Accelerometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Path } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const SIZE = Math.min(SW - 40, 320);

export default function BikeTiltScreen() {
  const { palette } = useTheme();
  const [{ x, y, z }, setXYZ] = useState({ x: 0, y: 0, z: 1 });
  const [maxLeft, setMaxLeft] = useState(0);
  const [maxRight, setMaxRight] = useState(0);
  const lastTick = useRef<number>(0);

  useEffect(() => {
    let sub: ReturnType<typeof Accelerometer.addListener> | null = null;
    (async () => {
      try {
        const ok = await Accelerometer.isAvailableAsync();
        if (!ok) return;
        Accelerometer.setUpdateInterval(50);
        sub = Accelerometer.addListener(setXYZ);
      } catch {}
    })();
    return () => {
      try { sub?.remove(); } catch {}
    };
  }, []);

  // Lean angle from roll component (sideways tilt)
  const lean = Math.atan2(x, Math.sqrt(y * y + z * z)) * (180 / Math.PI);
  const absLean = Math.abs(lean);

  useEffect(() => {
    if (lean < -2) setMaxLeft((m) => Math.max(m, -lean));
    if (lean > 2) setMaxRight((m) => Math.max(m, lean));
    const tick = Math.floor(absLean / 10);
    if (tick !== lastTick.current && tick > 1) {
      lastTick.current = tick;
      haptics.light();
    }
  }, [lean, absLean]);

  const danger = absLean > 45;
  const warning = absLean > 30;
  const stateColor = danger ? palette.accentRed : warning ? palette.accentOrange : palette.accentGreen;

  const handleReset = () => {
    haptics.warning();
    setMaxLeft(0);
    setMaxRight(0);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "bike-tilt",
      value: `L ${maxLeft.toFixed(1)}° · R ${maxRight.toFixed(1)}°`,
      unit: "lean",
    });
  };

  // Half-circle bike lean gauge from -60 to +60 degrees
  const clampedLean = Math.max(-60, Math.min(60, lean));
  const needleAngle = (clampedLean / 60) * 90; // -90 to +90

  return (
    <InstrumentScreen
      title="Bike Tilt"
      subtitle={danger ? "Danger" : warning ? "Hard lean" : "Cruising"}
      accent={stateColor}
      testID="tool-bike-tilt"
    >
      <View style={styles.body}>
        <Svg width={SIZE} height={SIZE / 2 + 40}>
          {/* Arc */}
          <Path
            d={`M ${SIZE / 2 - SIZE / 2 + 20} ${SIZE / 2} A ${SIZE / 2 - 20} ${SIZE / 2 - 20} 0 0 1 ${SIZE - 20} ${SIZE / 2}`}
            stroke={palette.border}
            strokeWidth={1}
            fill="none"
          />
          {/* Tick marks at -45, -30, -15, 0, 15, 30, 45 */}
          {[-60, -45, -30, -15, 0, 15, 30, 45, 60].map((deg) => {
            const a = ((deg + 90 - 90) * Math.PI) / 180; // -90 to +90 in radians from +x axis from top
            const inner = SIZE / 2 - 38;
            const outer = SIZE / 2 - 22;
            const cx = SIZE / 2;
            const cy = SIZE / 2;
            const rad = ((deg / 60) * Math.PI) / 2; // map -60..60 to -PI/2..PI/2
            return (
              <Line
                key={deg}
                x1={cx + inner * Math.sin(rad)}
                y1={cy - inner * Math.cos(rad)}
                x2={cx + outer * Math.sin(rad)}
                y2={cy - outer * Math.cos(rad)}
                stroke={Math.abs(deg) >= 45 ? palette.accentRed : Math.abs(deg) >= 30 ? palette.accentOrange : palette.textPrimary}
                strokeWidth={Math.abs(deg) % 15 === 0 ? 2 : 1}
              />
            );
          })}
          {/* Needle: bike icon rotates */}
          <G transform={`translate(${SIZE / 2}, ${SIZE / 2}) rotate(${needleAngle})`}>
            <Line x1={0} y1={0} x2={0} y2={-(SIZE / 2 - 30)} stroke={stateColor} strokeWidth={3} strokeLinecap="round" />
            <Circle cx={0} cy={-(SIZE / 2 - 30)} r={8} fill={stateColor} />
          </G>
          <Circle cx={SIZE / 2} cy={SIZE / 2} r={6} fill={palette.textPrimary} />
        </Svg>

        <View style={styles.bigBlock}>
          <Text style={[styles.big, { color: stateColor }]} testID="bike-lean">
            {lean >= 0 ? `R ${lean.toFixed(1)}` : `L ${(-lean).toFixed(1)}`}°
          </Text>
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>Current lean</Text>
        </View>

        <View style={styles.stats}>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Max Left</Text>
            <Text style={[styles.statVal, { color: palette.accentBlue }]}>{maxLeft.toFixed(1)}°</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Max Right</Text>
            <Text style={[styles.statVal, { color: palette.accentOrange }]}>{maxRight.toFixed(1)}°</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="bike-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset</Text>
          </Pressable>
          <Pressable
            testID="bike-save"
            onPress={handleSave}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.sm, paddingHorizontal: 24 }]}>
          Mount phone in landscape on handlebar mount for accurate tracking
        </Text>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen },
  bigBlock: { alignItems: "center", marginTop: -spacing.md },
  big: { fontSize: 56, fontWeight: "200", fontVariant: ["tabular-nums"], letterSpacing: -1 },
  stats: { flexDirection: "row", gap: spacing.md, marginTop: spacing.md, width: "100%" },
  stat: { flex: 1, padding: spacing.md, borderRadius: radii.card, borderWidth: 1, alignItems: "center" },
  statVal: { fontSize: 28, fontWeight: "300", fontVariant: ["tabular-nums"], marginTop: 2 },
  actions: { flexDirection: "row", gap: 12, marginTop: spacing.md },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button, borderWidth: 1 },
});
