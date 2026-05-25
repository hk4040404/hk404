import { Ionicons } from "@expo/vector-icons";
import { Accelerometer } from "expo-sensors";
import React, { useEffect, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const W = Math.min(SW - 40, 280);
const H = 400;

export default function PlumbScreen() {
  const { palette } = useTheme();
  const [{ x, y, z }, setXYZ] = useState({ x: 0, y: 0, z: 1 });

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
      try {
        sub?.remove();
      } catch {}
    };
  }, []);

  const pitch = Math.atan2(y, Math.sqrt(x * x + z * z)) * (180 / Math.PI);
  const roll = Math.atan2(x, Math.sqrt(y * y + z * z)) * (180 / Math.PI);
  const tilt = Math.sqrt(pitch * pitch + roll * roll);
  const plumb = tilt < 1;
  const stateColor = plumb ? palette.accentGreen : tilt < 3 ? palette.accentOrange : palette.accentRed;

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({ tool: "plumb", value: `${tilt.toFixed(1)}° off vertical`, unit: "tilt" });
  };

  const offsetX = Math.max(-1, Math.min(1, roll / 30)) * (W / 2 - 30);

  return (
    <InstrumentScreen title="Plumb Bob" subtitle={plumb ? "Plumb" : `${tilt.toFixed(1)}° off`} accent={stateColor} testID="tool-plumb">
      <View style={styles.body}>
        <Svg width={W} height={H}>
          <Line x1={W / 2} y1={20} x2={W / 2} y2={H - 60} stroke={palette.border} strokeDasharray="4 6" strokeWidth={1} />
          <Line x1={W / 2 + offsetX} y1={20} x2={W / 2 + offsetX} y2={H - 70} stroke={stateColor} strokeWidth={2} />
          <Circle cx={W / 2 + offsetX} cy={H - 50} r={20} fill={stateColor} />
          <Circle cx={W / 2 + offsetX} cy={H - 50} r={6} fill={palette.background} />
        </Svg>

        <View style={styles.readouts}>
          <View style={styles.readoutItem}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Pitch</Text>
            <Text style={[styles.deg, { color: palette.textPrimary }]} testID="plumb-pitch">{pitch.toFixed(1)}°</Text>
          </View>
          <View style={styles.readoutItem}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Roll</Text>
            <Text style={[styles.deg, { color: palette.textPrimary }]} testID="plumb-roll">{roll.toFixed(1)}°</Text>
          </View>
        </View>

        <Pressable
          testID="plumb-save"
          onPress={handleSave}
          style={({ pressed }) => [styles.saveBtn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="bookmark-outline" size={16} color="#000" />
          <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
        </Pressable>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen },
  readouts: { flexDirection: "row", gap: spacing.xl, marginTop: spacing.md },
  readoutItem: { alignItems: "center" },
  deg: { fontSize: 28, fontWeight: "300", fontVariant: ["tabular-nums"] },
  saveBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button, marginTop: spacing.lg },
});
