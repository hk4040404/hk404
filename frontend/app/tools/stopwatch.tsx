import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

function fmt(ms: number) {
  const total = Math.floor(ms / 10);
  const cs = total % 100;
  const s = Math.floor(total / 100) % 60;
  const m = Math.floor(total / 6000) % 60;
  const h = Math.floor(total / 360000);
  return `${h > 0 ? `${String(h).padStart(2, "0")}:` : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

export default function StopwatchScreen() {
  const { palette } = useTheme();
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const startTs = useRef<number>(0);
  const baseElapsed = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const loop = () => {
      setElapsed(baseElapsed.current + (Date.now() - startTs.current));
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  const handleStartStop = () => {
    haptics.medium();
    if (running) {
      baseElapsed.current = elapsed;
      setRunning(false);
    } else {
      startTs.current = Date.now();
      setRunning(true);
    }
  };

  const handleLap = () => {
    if (!running) return;
    haptics.light();
    setLaps((prev) => [elapsed, ...prev]);
  };

  const handleReset = () => {
    haptics.warning();
    setRunning(false);
    setElapsed(0);
    setLaps([]);
    baseElapsed.current = 0;
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "stopwatch",
      value: fmt(elapsed),
      unit: "time",
      note: laps.length ? `${laps.length} laps` : undefined,
    });
  };

  return (
    <InstrumentScreen title="Stopwatch" subtitle={running ? "Running" : "Paused"} testID="tool-stopwatch">
      <View style={styles.body}>
        <View style={styles.readout}>
          <Text style={[styles.bigTime, { color: palette.textPrimary }]} testID="stopwatch-readout">
            {fmt(elapsed)}
          </Text>
        </View>

        <View style={styles.controls}>
          <Pressable
            testID="stopwatch-lap"
            onPress={handleLap}
            disabled={!running}
            style={({ pressed }) => [
              styles.circleBtn,
              { backgroundColor: palette.surface, borderColor: palette.border, opacity: !running ? 0.4 : pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Lap</Text>
          </Pressable>
          <Pressable
            testID="stopwatch-start"
            onPress={handleStartStop}
            style={({ pressed }) => [
              styles.bigBtn,
              { backgroundColor: running ? palette.accentRed : palette.accentGreen, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={{ color: "#000", fontWeight: "700", fontSize: 17 }}>{running ? "Stop" : "Start"}</Text>
          </Pressable>
          <Pressable
            testID="stopwatch-reset"
            onPress={handleReset}
            style={({ pressed }) => [
              styles.circleBtn,
              { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset</Text>
          </Pressable>
        </View>

        <View style={styles.actionBar}>
          <Pressable
            testID="stopwatch-save"
            onPress={handleSave}
            disabled={elapsed === 0}
            style={({ pressed }) => [
              styles.saveBtn,
              { backgroundColor: palette.accentYellow, opacity: elapsed === 0 ? 0.4 : pressed ? 0.8 : 1 },
            ]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.lapList} contentContainerStyle={{ paddingBottom: 60 }}>
          {laps.map((l, i) => (
            <View key={i} style={[styles.lapRow, { borderBottomColor: palette.border }]}>
              <Text style={[typography.body, { color: palette.textSecondary }]}>Lap {laps.length - i}</Text>
              <Text style={[typography.monoReadout, { color: palette.textPrimary, fontSize: 17 }]}>{fmt(l)}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen },
  readout: { paddingVertical: spacing.xl, alignItems: "center" },
  bigTime: { fontSize: 56, fontWeight: "200", letterSpacing: -1, fontVariant: ["tabular-nums"] },
  controls: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: spacing.md },
  circleBtn: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  bigBtn: { paddingHorizontal: 36, paddingVertical: 22, borderRadius: 999 },
  actionBar: { flexDirection: "row", justifyContent: "center", marginTop: spacing.md },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.button,
  },
  lapList: { flex: 1, marginTop: spacing.md },
  lapRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 0.5 },
});
