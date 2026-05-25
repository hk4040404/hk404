import { Ionicons } from "@expo/vector-icons";
import { Accelerometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Polyline, Rect } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const W = SW - 40;
const H = 220;
const SAMPLES = 80;

export default function VibrationScreen() {
  const { palette } = useTheme();
  const [magnitude, setMagnitude] = useState(0);
  const [peak, setPeak] = useState(0);
  const [history, setHistory] = useState<{ x: number[]; y: number[]; z: number[] }>({ x: [], y: [], z: [] });
  const xRef = useRef<number[]>([]);
  const yRef = useRef<number[]>([]);
  const zRef = useRef<number[]>([]);

  useEffect(() => {
    let sub: ReturnType<typeof Accelerometer.addListener> | null = null;
    (async () => {
      try {
        const ok = await Accelerometer.isAvailableAsync();
        if (!ok) return;
        Accelerometer.setUpdateInterval(50);
        sub = Accelerometer.addListener(({ x, y, z }) => {
          const mag = Math.sqrt(x * x + y * y + z * z) - 1;
          setMagnitude(Math.abs(mag));
          setPeak((p) => Math.max(p, Math.abs(mag)));
          xRef.current = [...xRef.current.slice(-SAMPLES + 1), x];
          yRef.current = [...yRef.current.slice(-SAMPLES + 1), y];
          zRef.current = [...zRef.current.slice(-SAMPLES + 1), z - 1];
          setHistory({ x: [...xRef.current], y: [...yRef.current], z: [...zRef.current] });
        });
      } catch {}
    })();
    return () => {
      try {
        sub?.remove();
      } catch {}
    };
  }, []);

  const handleReset = () => {
    haptics.warning();
    setPeak(0);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({ tool: "vibration", value: `peak ${peak.toFixed(2)} g`, unit: "g" });
  };

  const renderLine = (arr: number[], color: string) => {
    const points = arr.map((v, i) => `${(i / SAMPLES) * W},${H / 2 + Math.max(-1, Math.min(1, v)) * (H / 2 - 10)}`).join(" ");
    return <Polyline points={points} stroke={color} strokeWidth={1.5} fill="none" />;
  };

  return (
    <InstrumentScreen title="Seismometer" subtitle="3-axis g-force" testID="tool-vibration">
      <View style={styles.body}>
        <View style={styles.readouts}>
          <View style={styles.statBox}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Current</Text>
            <Text style={[styles.big, { color: palette.textPrimary }]} testID="vib-current">{magnitude.toFixed(2)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>g</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Peak</Text>
            <Text style={[styles.big, { color: palette.accentRed }]} testID="vib-peak">{peak.toFixed(2)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>g</Text>
          </View>
        </View>

        <View style={[styles.chart, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Svg width={W} height={H}>
            <Rect x={0} y={H / 2 - 1} width={W} height={1} fill={palette.border} />
            {renderLine(history.x, palette.accentRed)}
            {renderLine(history.y, palette.accentGreen)}
            {renderLine(history.z, palette.accentBlue)}
          </Svg>
        </View>

        <View style={styles.legend}>
          <Legend color={palette.accentRed} label="X" />
          <Legend color={palette.accentGreen} label="Y" />
          <Legend color={palette.accentBlue} label="Z" />
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="vib-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset peak</Text>
          </Pressable>
          <Pressable
            testID="vib-save"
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

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={{ width: 12, height: 2, backgroundColor: color }} />
      <Text style={{ color, fontWeight: "600", fontSize: 12 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.md },
  readouts: { flexDirection: "row", gap: spacing.md },
  statBox: { flex: 1, alignItems: "center", paddingVertical: spacing.md },
  big: { fontSize: 44, fontWeight: "200", fontVariant: ["tabular-nums"] },
  chart: { borderRadius: radii.card, borderWidth: 1, padding: 4, overflow: "hidden" },
  legend: { flexDirection: "row", justifyContent: "center", gap: spacing.lg },
  actions: { flexDirection: "row", gap: 12, justifyContent: "center", marginTop: spacing.sm },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.button, borderWidth: 1 },
});
