import { Ionicons } from "@expo/vector-icons";
import { Accelerometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const SIZE = Math.min(SW - 40, 320);

export default function LevelScreen() {
  const { palette } = useTheme();
  const [{ x, y, z }, setXYZ] = useState({ x: 0, y: 0, z: 1 });
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const lastInLevel = useRef<boolean>(false);

  useEffect(() => {
    let sub: ReturnType<typeof Accelerometer.addListener> | null = null;
    (async () => {
      try {
        const ok = await Accelerometer.isAvailableAsync();
        if (!ok) return;
        Accelerometer.setUpdateInterval(60);
        sub = Accelerometer.addListener((data) => setXYZ(data));
      } catch {
        // sensor unavailable (e.g. web preview) — UI still renders with default values
      }
    })();
    return () => {
      try {
        sub?.remove();
      } catch {}
    };
  }, []);

  const ax = x - offset.x;
  const ay = y - offset.y;

  // Pitch (forward/backward tilt) and roll (left/right tilt) in degrees
  const pitch = Math.atan2(ay, Math.sqrt(ax * ax + z * z)) * (180 / Math.PI);
  const roll = Math.atan2(ax, Math.sqrt(ay * ay + z * z)) * (180 / Math.PI);

  const isFlat = Math.abs(z) > 0.85;
  const totalTilt = Math.sqrt(pitch * pitch + roll * roll);
  const inLevel = totalTilt < 1;

  useEffect(() => {
    if (inLevel && !lastInLevel.current) {
      haptics.success();
    }
    lastInLevel.current = inLevel;
  }, [inLevel]);

  const stateColor = inLevel ? palette.accentGreen : totalTilt < 3 ? palette.accentOrange : palette.accentRed;

  const handleZero = () => {
    haptics.medium();
    setOffset({ x, y });
  };

  const handleReset = () => {
    haptics.warning();
    setOffset({ x: 0, y: 0 });
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "level",
      value: `pitch ${pitch.toFixed(1)}° roll ${roll.toFixed(1)}°`,
      unit: "degrees",
    });
  };

  // For 2D bubble: map pitch/roll to position in disc
  const maxAngle = 20;
  const cx = SIZE / 2 + Math.max(-1, Math.min(1, roll / maxAngle)) * (SIZE / 2 - 30);
  const cy = SIZE / 2 + Math.max(-1, Math.min(1, pitch / maxAngle)) * (SIZE / 2 - 30);

  return (
    <InstrumentScreen
      title="Level"
      subtitle={isFlat ? "2D surface mode" : "1D edge mode"}
      accent={stateColor}
      testID="tool-level"
    >
      <View style={styles.body}>
        <View style={styles.bubbleWrap}>
          {isFlat ? (
            <Svg width={SIZE} height={SIZE}>
              <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2 - 4} stroke={palette.border} strokeWidth={2} fill={palette.surface} />
              <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 4} stroke={palette.border} strokeWidth={1} fill="transparent" />
              <Line x1={0} y1={SIZE / 2} x2={SIZE} y2={SIZE / 2} stroke={palette.border} strokeWidth={1} />
              <Line x1={SIZE / 2} y1={0} x2={SIZE / 2} y2={SIZE} stroke={palette.border} strokeWidth={1} />
              <Circle cx={cx} cy={cy} r={20} fill={stateColor} opacity={0.85} />
              <Circle cx={cx} cy={cy} r={10} fill={palette.background} opacity={0.5} />
            </Svg>
          ) : (
            <View style={[styles.tube, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View
                style={[
                  styles.tubeBubble,
                  {
                    backgroundColor: stateColor,
                    transform: [
                      {
                        translateX:
                          Math.max(-1, Math.min(1, roll / 30)) * (SIZE / 2 - 40),
                      },
                    ],
                  },
                ]}
              />
              <View style={[styles.tubeMark, { left: SIZE / 2 - 12, backgroundColor: palette.textPrimary }]} />
              <View style={[styles.tubeMark, { left: SIZE / 2 + 11, backgroundColor: palette.textPrimary }]} />
            </View>
          )}
        </View>

        <View style={styles.readouts}>
          <View style={styles.readoutItem}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Pitch</Text>
            <Text style={[styles.degs, { color: palette.textPrimary }]} testID="level-pitch">{pitch.toFixed(1)}°</Text>
          </View>
          <View style={[styles.bigCenter, { borderColor: stateColor }]} testID="level-tilt">
            <Text style={[styles.degsBig, { color: stateColor }]}>{totalTilt.toFixed(1)}°</Text>
            <Text style={[typography.caption, { color: stateColor, marginTop: 2 }]}>
              {inLevel ? "Level" : totalTilt < 3 ? "Near" : "Off"}
            </Text>
          </View>
          <View style={styles.readoutItem}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Roll</Text>
            <Text style={[styles.degs, { color: palette.textPrimary }]} testID="level-roll">{roll.toFixed(1)}°</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="level-zero"
            onPress={handleZero}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Zero</Text>
          </Pressable>
          <Pressable
            testID="level-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset</Text>
          </Pressable>
          <Pressable
            testID="level-save"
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
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen, paddingTop: spacing.md },
  bubbleWrap: { width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" },
  tube: {
    width: SIZE,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: "center",
    overflow: "hidden",
  },
  tubeBubble: { width: 50, height: 50, borderRadius: 25, marginLeft: SIZE / 2 - 25 },
  tubeMark: { position: "absolute", top: 4, width: 1, height: 52 },
  readouts: { flexDirection: "row", justifyContent: "space-between", width: "100%", alignItems: "center", marginTop: spacing.md },
  readoutItem: { alignItems: "center", flex: 1 },
  degs: { fontSize: 22, fontWeight: "300", fontVariant: ["tabular-nums"], marginTop: 2 },
  bigCenter: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 12, borderWidth: 2, alignItems: "center", minWidth: 120 },
  degsBig: { fontSize: 36, fontWeight: "300", fontVariant: ["tabular-nums"] },
  actions: { flexDirection: "row", gap: 12, marginTop: spacing.lg },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.button, borderWidth: 1 },
});
