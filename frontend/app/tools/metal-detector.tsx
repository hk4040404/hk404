import { Ionicons } from "@expo/vector-icons";
import { Magnetometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const SIZE = Math.min(SW - 40, 280);

export default function MetalDetectorScreen() {
  const { palette } = useTheme();
  const [{ x, y, z }, setXYZ] = useState({ x: 0, y: 0, z: 0 });
  const [baseline, setBaseline] = useState<number>(0);
  const lastTick = useRef<number>(0);

  useEffect(() => {
    let sub: ReturnType<typeof Magnetometer.addListener> | null = null;
    (async () => {
      try {
        const ok = await Magnetometer.isAvailableAsync();
        if (!ok) return;
        Magnetometer.setUpdateInterval(80);
        sub = Magnetometer.addListener(setXYZ);
      } catch {}
    })();
    return () => {
      try {
        sub?.remove();
      } catch {}
    };
  }, []);

  const total = Math.sqrt(x * x + y * y + z * z);
  const delta = Math.max(0, total - baseline);
  const intensity = Math.min(1, delta / 200);

  useEffect(() => {
    const tick = Math.floor(intensity * 10);
    if (tick > lastTick.current && tick > 1) {
      lastTick.current = tick;
      haptics.light();
    } else if (tick < lastTick.current) {
      lastTick.current = tick;
    }
  }, [intensity]);

  const handleCalibrate = () => {
    haptics.success();
    setBaseline(total);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({ tool: "metal-detector", value: `${total.toFixed(1)} µT`, unit: "µT" });
  };

  const needleAngle = -90 + intensity * 180; // -90 to +90

  const status = intensity > 0.6 ? "Strong field" : intensity > 0.3 ? "Detected" : intensity > 0.05 ? "Slight" : "Clear";
  const statusColor =
    intensity > 0.6 ? palette.accentRed : intensity > 0.3 ? palette.accentOrange : intensity > 0.05 ? palette.accentYellow : palette.accentGreen;

  return (
    <InstrumentScreen title="Metal Detector" subtitle={status} accent={statusColor} testID="tool-metal-detector">
      <View style={styles.body}>
        <View style={styles.dialWrap}>
          <Svg width={SIZE} height={SIZE / 2 + 20}>
            <G>
              <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2 - 10} stroke={palette.border} strokeWidth={1} fill={palette.surface} />
              {Array.from({ length: 11 }).map((_, i) => {
                const a = (-90 + (i * 180) / 10) * (Math.PI / 180);
                const inner = SIZE / 2 - 24;
                const outer = SIZE / 2 - 14;
                return (
                  <Line
                    key={i}
                    x1={SIZE / 2 + inner * Math.cos(a)}
                    y1={SIZE / 2 + inner * Math.sin(a)}
                    x2={SIZE / 2 + outer * Math.cos(a)}
                    y2={SIZE / 2 + outer * Math.sin(a)}
                    stroke={i > 6 ? palette.accentRed : i > 3 ? palette.accentOrange : palette.textPrimary}
                    strokeWidth={2}
                  />
                );
              })}
            </G>
            <G transform={`rotate(${needleAngle}, ${SIZE / 2}, ${SIZE / 2})`}>
              <Line
                x1={SIZE / 2}
                y1={SIZE / 2}
                x2={SIZE / 2}
                y2={30}
                stroke={statusColor}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </G>
            <Circle cx={SIZE / 2} cy={SIZE / 2} r={6} fill={palette.textPrimary} />
          </Svg>
        </View>

        <View style={styles.readouts}>
          <View style={styles.statBox}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Field</Text>
            <Text style={[styles.big, { color: palette.textPrimary }]} testID="metal-total">{total.toFixed(0)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>µT</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Above baseline</Text>
            <Text style={[styles.big, { color: statusColor }]} testID="metal-delta">+{delta.toFixed(0)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>µT</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="metal-calibrate"
            onPress={handleCalibrate}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Zero</Text>
          </Pressable>
          <Pressable
            testID="metal-save"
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
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen },
  dialWrap: { alignItems: "center", marginTop: spacing.md },
  readouts: { flexDirection: "row", gap: spacing.lg, marginTop: -spacing.md },
  statBox: { alignItems: "center" },
  big: { fontSize: 44, fontWeight: "200", fontVariant: ["tabular-nums"] },
  actions: { flexDirection: "row", gap: 12, marginTop: spacing.lg },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button, borderWidth: 1 },
});
