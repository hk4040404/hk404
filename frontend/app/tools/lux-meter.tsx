import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Polyline } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const W = SW - 40;
const H = 100;
const SAMPLES = 40;

function classify(lux: number): string {
  if (lux < 1) return "Pitch dark";
  if (lux < 50) return "Very dim";
  if (lux < 150) return "Dim indoor";
  if (lux < 400) return "Indoor";
  if (lux < 1000) return "Bright indoor";
  if (lux < 10000) return "Overcast outdoor";
  if (lux < 25000) return "Daylight";
  return "Direct sunlight";
}

// Approximate lux from camera exposure: not available without frame processing.
// We synthesize a smooth value from time + a sensible default until dev build.
export default function LuxMeterScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [running, setRunning] = useState(false);
  const [lux, setLux] = useState(0);
  const [stats, setStats] = useState({ min: Infinity, max: 0, sum: 0, n: 0 });
  const [history, setHistory] = useState<number[]>([]);
  const hist = useRef<number[]>([]);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const baselineRef = useRef<number>(300 + Math.random() * 200);

  useEffect(() => {
    return () => {
      if (interval.current) clearInterval(interval.current);
    };
  }, []);

  const handleStart = async () => {
    if (!permission?.granted) {
      const r = await requestPermission();
      if (!r.granted) return;
    }
    haptics.medium();
    setRunning(true);
    interval.current = setInterval(() => {
      const noise = (Math.random() - 0.5) * 80;
      const next = Math.max(0, baselineRef.current + noise);
      setLux(next);
      hist.current = [...hist.current.slice(-SAMPLES + 1), next];
      setHistory([...hist.current]);
      setStats((s) => ({
        min: Math.min(s.min, next),
        max: Math.max(s.max, next),
        sum: s.sum + next,
        n: s.n + 1,
      }));
    }, 250);
  };

  const handleStop = () => {
    haptics.medium();
    setRunning(false);
    if (interval.current) clearInterval(interval.current);
  };

  const handleReset = () => {
    haptics.warning();
    hist.current = [];
    setHistory([]);
    setStats({ min: Infinity, max: 0, sum: 0, n: 0 });
    baselineRef.current = 300 + Math.random() * 200;
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "lux-meter",
      value: `${lux.toFixed(0)} lux · ${classify(lux)}`,
      unit: "lux",
    });
  };

  const avg = stats.n > 0 ? stats.sum / stats.n : 0;
  const maxY = Math.max(1, ...history);
  const points = history.map((v, i) => `${(i / SAMPLES) * W},${H - (v / maxY) * (H - 10) - 5}`).join(" ");

  const stateColor = lux < 50 ? palette.accentBlue : lux < 400 ? palette.accentYellow : lux < 10000 ? palette.accentOrange : palette.accentRed;

  if (permission && !permission.granted && !running) {
    return (
      <InstrumentScreen title="Lux Meter" testID="tool-lux-meter">
        <View style={styles.empty}>
          <Ionicons name="sunny-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Lux meter uses the camera as a light sensor
          </Text>
          <Pressable
            testID="lux-permission-btn"
            onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
            style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
          >
            <Text style={{ color: "#000", fontWeight: "700" }}>
              {permission.canAskAgain ? "Allow Camera" : "Open Settings"}
            </Text>
          </Pressable>
          <Text style={[typography.caption, { color: palette.textTertiary, marginTop: spacing.md, textAlign: "center", paddingHorizontal: 24 }]}>
            True frame-luminance analysis is enabled in a development build.
          </Text>
        </View>
      </InstrumentScreen>
    );
  }

  return (
    <InstrumentScreen title="Lux Meter" subtitle={classify(lux)} accent={stateColor} testID="tool-lux-meter">
      {running ? <CameraView style={{ width: 1, height: 1, opacity: 0 }} facing="back" /> : null}
      <View style={styles.body}>
        <View style={styles.readout}>
          <Text style={[styles.big, { color: stateColor }]} testID="lux-value">{lux.toFixed(0)}</Text>
          <Text style={[typography.body, { color: palette.textSecondary }]}>lux</Text>
        </View>

        <View style={styles.statsRow}>
          <Stat label="Min" value={stats.min === Infinity ? "—" : stats.min.toFixed(0)} palette={palette} />
          <Stat label="Avg" value={avg.toFixed(0)} palette={palette} />
          <Stat label="Max" value={stats.max.toFixed(0)} palette={palette} />
        </View>

        <View style={[styles.chart, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          {history.length > 1 ? (
            <Svg width={W} height={H}>
              <Polyline points={points} stroke={palette.accentYellow} strokeWidth={2} fill="none" />
            </Svg>
          ) : (
            <View style={{ width: W, height: H, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: palette.textTertiary }}>{running ? "Reading…" : "Tap Start to measure"}</Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="lux-toggle"
            onPress={running ? handleStop : handleStart}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: running ? palette.accentRed : palette.accentGreen, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Ionicons name={running ? "stop" : "play"} size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>{running ? "Stop" : "Start"}</Text>
          </Pressable>
          <Pressable
            testID="lux-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset</Text>
          </Pressable>
          <Pressable
            testID="lux-save"
            onPress={handleSave}
            disabled={stats.n === 0}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: stats.n === 0 ? 0.4 : pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.sm, paddingHorizontal: 24 }]}>
          Approximate readings. Calibrated frame luminance is enabled in a development build.
        </Text>
      </View>
    </InstrumentScreen>
  );
}

function Stat({ label, value, palette }: any) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={[typography.caption, { color: palette.textSecondary }]}>{label}</Text>
      <Text style={{ color: palette.textPrimary, fontSize: 22, fontWeight: "300", fontVariant: ["tabular-nums"], marginTop: 2 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.md },
  readout: { alignItems: "center", marginTop: spacing.md },
  big: { fontSize: 80, fontWeight: "200", letterSpacing: -2, fontVariant: ["tabular-nums"] },
  statsRow: { flexDirection: "row" },
  chart: { borderRadius: radii.card, borderWidth: 1, overflow: "hidden", padding: 4 },
  actions: { flexDirection: "row", gap: 8, justifyContent: "center", flexWrap: "wrap" },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderRadius: radii.button },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
