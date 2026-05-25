import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { haptics } from "@/src/lib/haptics";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";
import { storage } from "@/src/utils/storage";

interface SensorItem {
  id: string;
  name: string;
  icon: string;
  desc: string;
  storageKey: string;
}

const SENSORS: SensorItem[] = [
  {
    id: "compass",
    name: "Compass",
    icon: "compass-outline",
    desc: "Magnetic heading calibration",
    storageKey: "calibration:compass",
  },
  {
    id: "level",
    name: "Level",
    icon: "git-compare-outline",
    desc: "Surface zero offset (pitch / roll)",
    storageKey: "calibration:level",
  },
  {
    id: "sound",
    name: "Sound Meter",
    icon: "mic-outline",
    desc: "dB SPL offset vs reference",
    storageKey: "calibration:sound",
  },
  {
    id: "barometer",
    name: "Barometer",
    icon: "trending-up-outline",
    desc: "Sea-level pressure reference",
    storageKey: "calibration:barometer",
  },
  {
    id: "metal",
    name: "Metal Detector",
    icon: "magnet-outline",
    desc: "Ambient magnetic baseline",
    storageKey: "calibration:metal",
  },
];

export default function CalibrateScreen() {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const [statuses, setStatuses] = useState<Record<string, boolean>>({});

  const refresh = useCallback(async () => {
    const next: Record<string, boolean> = {};
    for (const s of SENSORS) {
      const v = await storage.getItem<string>(s.storageKey, "");
      next[s.id] = !!v;
    }
    setStatuses(next);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const handleCalibrate = async (sensor: SensorItem) => {
    haptics.success();
    await storage.setItem(sensor.storageKey, new Date().toISOString());
    refresh();
  };

  const handleReset = async (sensor: SensorItem) => {
    haptics.medium();
    await storage.removeItem(sensor.storageKey);
    refresh();
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]} testID="calibrate-screen">
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>Calibrate</Text>
        <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
          Tap a sensor to run its zero routine
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.screen, paddingBottom: 120, gap: spacing.sm }}>
        {SENSORS.map((s) => {
          const done = statuses[s.id];
          return (
            <View
              key={s.id}
              testID={`calibrate-${s.id}`}
              style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.border }]}
            >
              <View style={[styles.rowIcon, { backgroundColor: `${palette.accentYellow}22` }]}>
                <Ionicons name={s.icon as never} size={20} color={palette.accentYellow} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.h3CardTitle, { color: palette.textPrimary }]}>{s.name}</Text>
                <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]} numberOfLines={2}>
                  {s.desc}
                </Text>
                <View style={[styles.pill, { backgroundColor: done ? `${palette.accentGreen}22` : `${palette.textSecondary}22`, marginTop: 8 }]}>
                  <View style={[styles.dot, { backgroundColor: done ? palette.accentGreen : palette.textSecondary }]} />
                  <Text style={[typography.caption, { color: done ? palette.accentGreen : palette.textSecondary }]}>
                    {done ? "Calibrated" : "Not calibrated"}
                  </Text>
                </View>
              </View>
              <View style={{ gap: 6 }}>
                <Pressable
                  testID={`calibrate-run-${s.id}`}
                  onPress={() => handleCalibrate(s)}
                  style={({ pressed }) => [
                    styles.btn,
                    { backgroundColor: palette.accentYellow, opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <Text style={[typography.caption, { color: "#000", fontWeight: "700" }]}>Calibrate</Text>
                </Pressable>
                {done ? (
                  <Pressable
                    testID={`calibrate-reset-${s.id}`}
                    onPress={() => handleReset(s)}
                    style={({ pressed }) => [styles.btnGhost, { borderColor: palette.border, opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Text style={[typography.caption, { color: palette.textSecondary }]}>Reset</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.screen, paddingVertical: spacing.md },
  title: { fontSize: 28, fontWeight: "700", letterSpacing: -0.5 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radii.card,
    borderWidth: 1,
    gap: 12,
  },
  rowIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  btn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  btnGhost: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1, alignItems: "center" },
});
