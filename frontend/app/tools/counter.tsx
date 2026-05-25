import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

export default function CounterScreen() {
  const { palette } = useTheme();
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);

  const change = (delta: number) => {
    haptics.light();
    setCount((c) => Math.max(0, c + delta));
  };

  const handleReset = () => {
    haptics.warning();
    setCount(0);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({ tool: "counter", value: String(count), unit: "count" });
  };

  return (
    <InstrumentScreen title="Counter" subtitle={`Step ${step}`} testID="tool-counter">
      <View style={styles.body}>
        <Pressable
          testID="counter-tap-area"
          onPress={() => change(step)}
          style={({ pressed }) => [
            styles.tapArea,
            { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.bigNumber, { color: palette.textPrimary }]} testID="counter-value">
            {count}
          </Text>
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 8 }]}>Tap anywhere to count</Text>
        </Pressable>

        <View style={styles.actions}>
          <Pressable
            testID="counter-decrement"
            onPress={() => change(-step)}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Ionicons name="remove" size={28} color={palette.accentRed} />
          </Pressable>

          <View style={styles.stepRow}>
            {[1, 5, 10].map((n) => (
              <Pressable
                key={n}
                testID={`counter-step-${n}`}
                onPress={() => {
                  haptics.selection();
                  setStep(n);
                }}
                style={[
                  styles.stepBtn,
                  {
                    backgroundColor: step === n ? palette.accentYellow : palette.surface,
                    borderColor: step === n ? palette.accentYellow : palette.border,
                  },
                ]}
              >
                <Text style={{ color: step === n ? "#000" : palette.textPrimary, fontWeight: "600" }}>×{n}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            testID="counter-increment"
            onPress={() => change(step)}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Ionicons name="add" size={28} color={palette.accentGreen} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Pressable
            testID="counter-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.footerBtn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name="refresh" size={16} color={palette.textPrimary} />
            <Text style={{ color: palette.textPrimary, fontWeight: "600", marginLeft: 6 }}>Reset</Text>
          </Pressable>
          <Pressable
            testID="counter-save"
            onPress={handleSave}
            style={({ pressed }) => [styles.footerBtn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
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
  body: { flex: 1, paddingHorizontal: spacing.screen, paddingTop: spacing.md },
  tapArea: { flex: 1, borderRadius: radii.card, borderWidth: 1, alignItems: "center", justifyContent: "center", minHeight: 280 },
  bigNumber: { fontSize: 120, fontWeight: "200", letterSpacing: -2, fontVariant: ["tabular-nums"] },
  actions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.lg },
  actionBtn: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  stepRow: { flexDirection: "row", gap: 8 },
  stepBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, minWidth: 48, alignItems: "center" },
  footer: { flexDirection: "row", justifyContent: "center", gap: 12, marginTop: spacing.lg, paddingBottom: spacing.lg },
  footerBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.button, borderWidth: 1 },
});
