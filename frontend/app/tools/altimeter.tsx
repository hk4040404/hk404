import { Ionicons } from "@expo/vector-icons";
import { Barometer } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Polyline } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const W = SW - 40;
const H = 140;
const MAX_POINTS = 60;
const SEA_LEVEL_HPA = 1013.25;

function pressureToAltitude(p: number) {
  return 44330 * (1 - Math.pow(p / SEA_LEVEL_HPA, 1 / 5.255));
}

export default function AltimeterScreen() {
  const { palette } = useTheme();
  const [pressure, setPressure] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const hist = useRef<number[]>([]);

  useEffect(() => {
    let sub: ReturnType<typeof Barometer.addListener> | null = null;
    Barometer.isAvailableAsync()
      .then((avail) => {
        if (!avail) {
          setUnavailable(true);
          return;
        }
        Barometer.setUpdateInterval(1000);
        sub = Barometer.addListener(({ pressure: p }) => {
          setPressure(p);
          hist.current = [...hist.current.slice(-MAX_POINTS + 1), p];
          setHistory([...hist.current]);
        });
      })
      .catch(() => setUnavailable(true));
    return () => sub?.remove();
  }, []);

  const altitude = pressure !== null ? pressureToAltitude(pressure) : 0;
  const trend =
    history.length >= 10
      ? history[history.length - 1] - history[history.length - 10]
      : 0;
  const trendLabel = Math.abs(trend) < 0.05 ? "Steady" : trend > 0 ? "Rising" : "Falling";
  const trendColor = Math.abs(trend) < 0.05 ? palette.textSecondary : trend > 0 ? palette.accentGreen : palette.accentRed;

  const handleSave = async () => {
    if (pressure === null) return;
    haptics.success();
    await historyStore.save({
      tool: "altimeter",
      value: `${altitude.toFixed(0)} m · ${pressure.toFixed(1)} hPa`,
      unit: "altitude",
    });
  };

  if (unavailable) {
    return (
      <InstrumentScreen title="Altimeter" testID="tool-altimeter">
        <View style={styles.empty}>
          <Ionicons name="cloud-offline-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Barometer sensor not available
          </Text>
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 6, textAlign: "center" }]}>
            Some devices and simulators don't include a barometer.
          </Text>
        </View>
      </InstrumentScreen>
    );
  }

  // Chart points
  const minP = Math.min(...history, pressure ?? SEA_LEVEL_HPA) - 0.5;
  const maxP = Math.max(...history, pressure ?? SEA_LEVEL_HPA) + 0.5;
  const points = history
    .map((p, i) => `${(i / MAX_POINTS) * W},${H - ((p - minP) / Math.max(0.01, maxP - minP)) * (H - 10) - 5}`)
    .join(" ");

  return (
    <InstrumentScreen title="Altimeter" subtitle={trendLabel} accent={trendColor} testID="tool-altimeter">
      <View style={styles.body}>
        <View style={styles.readout}>
          <Text style={[styles.big, { color: palette.textPrimary }]} testID="alt-altitude">
            {pressure === null ? "—" : altitude.toFixed(0)}
          </Text>
          <Text style={[typography.body, { color: palette.textSecondary, marginTop: 4 }]}>meters above sea level</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Pressure</Text>
            <Text style={[styles.statVal, { color: palette.textPrimary }]} testID="alt-pressure">
              {pressure === null ? "—" : `${pressure.toFixed(1)}`}
            </Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>hPa</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Trend</Text>
            <Text style={[styles.statVal, { color: trendColor }]} testID="alt-trend">{trend.toFixed(2)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>hPa</Text>
          </View>
        </View>

        <View style={[styles.chart, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          {history.length > 1 ? (
            <Svg width={W} height={H}>
              <Polyline points={points} stroke={palette.accentYellow} strokeWidth={2} fill="none" />
            </Svg>
          ) : (
            <View style={{ width: W, height: H, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: palette.textTertiary }}>Collecting data…</Text>
            </View>
          )}
        </View>

        <Pressable
          testID="alt-save"
          onPress={handleSave}
          disabled={pressure === null}
          style={({ pressed }) => [styles.saveBtn, { backgroundColor: palette.accentYellow, opacity: pressure === null ? 0.4 : pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="bookmark-outline" size={16} color="#000" />
          <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
        </Pressable>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.md },
  readout: { alignItems: "center", paddingVertical: spacing.lg },
  big: { fontSize: 64, fontWeight: "200", letterSpacing: -1, fontVariant: ["tabular-nums"] },
  statsRow: { flexDirection: "row", gap: spacing.md },
  stat: { flex: 1, padding: spacing.md, borderRadius: radii.card, borderWidth: 1, alignItems: "center" },
  statVal: { fontSize: 24, fontWeight: "300", fontVariant: ["tabular-nums"], marginVertical: 2 },
  chart: { borderRadius: radii.card, borderWidth: 1, padding: 4, overflow: "hidden" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 12, borderRadius: radii.button, marginTop: spacing.sm },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
});
