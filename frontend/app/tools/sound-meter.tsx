import { Ionicons } from "@expo/vector-icons";
import { AudioModule, useAudioRecorder, RecordingPresets } from "expo-audio";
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
const H = 140;
const MAX = 60;

function classify(db: number): string {
  if (db < 35) return "Whisper";
  if (db < 50) return "Quiet";
  if (db < 65) return "Normal";
  if (db < 80) return "Loud";
  if (db < 95) return "Very loud";
  return "Dangerous";
}

export default function SoundMeterScreen() {
  const { palette } = useTheme();
  const recorder = useAudioRecorder(RecordingPresets.LOW_QUALITY);
  const [permission, setPermission] = useState<"undetermined" | "granted" | "denied">("undetermined");
  const [running, setRunning] = useState(false);
  const [db, setDb] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [stats, setStats] = useState({ min: Infinity, max: 0, sum: 0, n: 0 });
  const hist = useRef<number[]>([]);
  const sampleInt = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    AudioModule.requestRecordingPermissionsAsync()
      .then((r) => setPermission(r.granted ? "granted" : "denied"))
      .catch(() => setPermission("denied"));
    return () => {
      if (sampleInt.current) clearInterval(sampleInt.current);
      recorder.stop().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = async () => {
    if (permission !== "granted") {
      const r = await AudioModule.requestRecordingPermissionsAsync();
      if (!r.granted) {
        setPermission("denied");
        return;
      }
      setPermission("granted");
    }
    haptics.medium();
    try {
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRunning(true);
      sampleInt.current = setInterval(() => {
        const status = recorder.getStatus();
        // metering is in dBFS (negative). Convert roughly to SPL.
        const m = (status as any).metering ?? -160;
        const spl = Math.max(0, Math.min(120, 90 + m)); // crude mapping
        setDb(spl);
        hist.current = [...hist.current.slice(-MAX + 1), spl];
        setHistory([...hist.current]);
        setStats((s) => ({
          min: Math.min(s.min, spl),
          max: Math.max(s.max, spl),
          sum: s.sum + spl,
          n: s.n + 1,
        }));
      }, 200);
    } catch {
      setRunning(false);
    }
  };

  const handleStop = async () => {
    haptics.medium();
    if (sampleInt.current) clearInterval(sampleInt.current);
    try {
      await recorder.stop();
    } catch {}
    setRunning(false);
  };

  const handleReset = () => {
    haptics.warning();
    hist.current = [];
    setHistory([]);
    setStats({ min: Infinity, max: 0, sum: 0, n: 0 });
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "sound-meter",
      value: `${db.toFixed(0)} dB · ${classify(db)}`,
      unit: "dB SPL",
    });
  };

  const avg = stats.n > 0 ? stats.sum / stats.n : 0;
  const points = history.map((v, i) => `${(i / MAX) * W},${H - (v / 120) * (H - 10) - 5}`).join(" ");
  const stateColor = db > 80 ? palette.accentRed : db > 60 ? palette.accentOrange : palette.accentGreen;

  if (permission === "denied") {
    return (
      <InstrumentScreen title="Sound Meter" testID="tool-sound-meter">
        <View style={styles.empty}>
          <Ionicons name="mic-off-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Microphone access needed
          </Text>
          <Pressable
            testID="sound-settings"
            onPress={() => Linking.openSettings()}
            style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
          >
            <Text style={{ color: "#000", fontWeight: "700" }}>Open Settings</Text>
          </Pressable>
        </View>
      </InstrumentScreen>
    );
  }

  return (
    <InstrumentScreen title="Sound Meter" subtitle={classify(db)} accent={stateColor} testID="tool-sound-meter">
      <View style={styles.body}>
        <View style={styles.readout}>
          <Text style={[styles.big, { color: stateColor }]} testID="sound-db">{db.toFixed(0)}</Text>
          <Text style={[typography.body, { color: palette.textSecondary }]}>dB SPL</Text>
        </View>

        <View style={styles.stats}>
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
              <Text style={{ color: palette.textTertiary }}>
                {running ? "Listening…" : "Tap Start to begin"}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="sound-toggle"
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
            testID="sound-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset</Text>
          </Pressable>
          <Pressable
            testID="sound-save"
            onPress={handleSave}
            disabled={stats.n === 0}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: stats.n === 0 ? 0.4 : pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>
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
  big: { fontSize: 88, fontWeight: "200", letterSpacing: -2, fontVariant: ["tabular-nums"] },
  stats: { flexDirection: "row" },
  chart: { borderRadius: radii.card, borderWidth: 1, overflow: "hidden", padding: 4 },
  actions: { flexDirection: "row", gap: 8, justifyContent: "center", flexWrap: "wrap" },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderRadius: radii.button },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
