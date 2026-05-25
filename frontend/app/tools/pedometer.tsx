import { Ionicons } from "@expo/vector-icons";
import { Pedometer } from "expo-sensors";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const STEP_LEN_M = 0.762; // average step length in meters

export default function PedometerScreen() {
  const { palette } = useTheme();
  const [available, setAvailable] = useState<boolean | null>(null);
  const [steps, setSteps] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    Pedometer.isAvailableAsync().then(setAvailable);
  }, []);

  useEffect(() => {
    if (!running) return;
    let sub: ReturnType<typeof Pedometer.watchStepCount> | null = null;
    sub = Pedometer.watchStepCount((res) => {
      setSteps((s) => s + (res.steps ?? 0));
    });
    return () => sub?.remove();
  }, [running]);

  const distance = steps * STEP_LEN_M;
  const calories = steps * 0.04;

  const handleToggle = async () => {
    haptics.medium();
    if (!running) {
      const perm = await Pedometer.requestPermissionsAsync();
      if (perm.status !== "granted") return;
      setRunning(true);
    } else {
      setRunning(false);
    }
  };

  const handleReset = () => {
    haptics.warning();
    setSteps(0);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "pedometer",
      value: `${steps} steps · ${(distance / 1000).toFixed(2)} km`,
      unit: "walk",
    });
  };

  if (available === false) {
    return (
      <InstrumentScreen title="Pedometer" testID="tool-pedometer">
        <View style={styles.empty}>
          <Ionicons name="walk-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Step counter not available on this device
          </Text>
        </View>
      </InstrumentScreen>
    );
  }

  return (
    <InstrumentScreen title="Pedometer" subtitle={running ? "Recording" : "Idle"} testID="tool-pedometer">
      <View style={styles.body}>
        <View style={styles.bigBlock}>
          <Text style={[styles.big, { color: palette.textPrimary }]} testID="ped-steps">{steps}</Text>
          <Text style={[typography.body, { color: palette.textSecondary, marginTop: 4 }]}>steps</Text>
        </View>

        <View style={styles.stats}>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Distance</Text>
            <Text style={[styles.statVal, { color: palette.textPrimary }]}>{(distance / 1000).toFixed(2)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>km</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Calories</Text>
            <Text style={[styles.statVal, { color: palette.textPrimary }]}>{calories.toFixed(0)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>kcal</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="ped-toggle"
            onPress={handleToggle}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: running ? palette.accentRed : palette.accentGreen, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Ionicons name={running ? "stop" : "play"} size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>{running ? "Stop" : "Start"}</Text>
          </Pressable>
          <Pressable
            testID="ped-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset</Text>
          </Pressable>
          <Pressable
            testID="ped-save"
            onPress={handleSave}
            disabled={steps === 0}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: steps === 0 ? 0.4 : pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.md }]}>
          Avg step length {STEP_LEN_M}m
        </Text>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.lg },
  bigBlock: { alignItems: "center", marginTop: spacing.lg },
  big: { fontSize: 96, fontWeight: "200", letterSpacing: -2, fontVariant: ["tabular-nums"] },
  stats: { flexDirection: "row", gap: spacing.md },
  stat: { flex: 1, padding: spacing.md, borderRadius: radii.card, borderWidth: 1, alignItems: "center" },
  statVal: { fontSize: 28, fontWeight: "300", fontVariant: ["tabular-nums"], marginVertical: 2 },
  actions: { flexDirection: "row", gap: 8, justifyContent: "center", flexWrap: "wrap" },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderRadius: radii.button },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
});
