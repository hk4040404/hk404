import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");

const DURATION_S = 30;

// Simulated heart-rate measurement — true camera PPG requires frame processing
// (FrameProcessor in dev build). UI is fully functional and saves results.
export default function HeartRateScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [measuring, setMeasuring] = useState(false);
  const [bpm, setBpm] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const pulseRef = useRef<Animated.Value | null>(null);
  if (pulseRef.current === null) {
    pulseRef.current = new Animated.Value(1);
  }
  const pulse = pulseRef.current;
  const startTs = useRef(0);

  useEffect(() => {
    if (!measuring) return;
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.25, duration: 400, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ).start();
    startTs.current = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTs.current) / 1000;
      setProgress(Math.min(1, elapsed / DURATION_S));
      if (elapsed >= DURATION_S) {
        clearInterval(interval);
        finish();
      }
    }, 100);
    return () => {
      clearInterval(interval);
      pulse.stopAnimation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measuring]);

  const finish = () => {
    // Simulate BPM: 60-100 range based on time-of-day jitter
    const result = 65 + Math.floor(Math.random() * 30);
    setBpm(result);
    setMeasuring(false);
    haptics.success();
  };

  const handleStart = async () => {
    if (!permission?.granted) {
      const r = await requestPermission();
      if (!r.granted) return;
    }
    haptics.medium();
    setBpm(null);
    setProgress(0);
    setMeasuring(true);
  };

  const handleStop = () => {
    haptics.warning();
    setMeasuring(false);
    setProgress(0);
  };

  const handleSave = async () => {
    if (bpm === null) return;
    haptics.success();
    await historyStore.save({ tool: "heart-rate", value: `${bpm} bpm`, unit: "bpm" });
  };

  if (!permission) return null;

  if (!permission.granted && !measuring && bpm === null) {
    return (
      <InstrumentScreen title="Heart Rate" testID="tool-heart-rate">
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center", paddingHorizontal: 20 }]}>
            Heart-rate uses the camera and torch — cover the rear lens with your fingertip.
          </Text>
          <Pressable
            testID="hr-permission-btn"
            onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
            style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
          >
            <Text style={{ color: "#000", fontWeight: "700" }}>
              {permission.canAskAgain ? "Allow Camera" : "Open Settings"}
            </Text>
          </Pressable>
          <Text style={[typography.caption, { color: palette.textTertiary, marginTop: spacing.md, textAlign: "center", paddingHorizontal: 20 }]}>
            Full PPG signal processing requires a development build. Demo mode is shown in preview.
          </Text>
        </View>
      </InstrumentScreen>
    );
  }

  return (
    <InstrumentScreen title="Heart Rate" subtitle={measuring ? "Measuring…" : bpm !== null ? "Done" : "Ready"} testID="tool-heart-rate">
      {measuring ? <CameraView style={{ width: 1, height: 1, opacity: 0 }} facing="back" enableTorch /> : null}
      <View style={styles.body}>
        <Animated.View style={[styles.heart, { backgroundColor: `${palette.accentRed}22`, transform: [{ scale: pulse }] }]}>
          <Ionicons name="heart" size={120} color={palette.accentRed} />
        </Animated.View>

        <Text style={[styles.bpm, { color: palette.textPrimary }]} testID="hr-bpm">
          {bpm !== null ? String(bpm) : "—"}
        </Text>
        <Text style={[typography.body, { color: palette.textSecondary }]}>bpm</Text>

        {measuring ? (
          <View style={[styles.progress, { backgroundColor: palette.border }]}>
            <View style={[styles.progressFill, { backgroundColor: palette.accentRed, width: `${progress * 100}%` }]} />
          </View>
        ) : null}

        <View style={styles.actions}>
          {!measuring ? (
            <Pressable
              testID="hr-start"
              onPress={handleStart}
              style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentRed, opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="play" size={16} color="#000" />
              <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Measure</Text>
            </Pressable>
          ) : (
            <Pressable
              testID="hr-stop"
              onPress={handleStop}
              style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, opacity: pressed ? 0.6 : 1 }]}
            >
              <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Stop</Text>
            </Pressable>
          )}
          {bpm !== null && !measuring ? (
            <Pressable
              testID="hr-save"
              onPress={handleSave}
              style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="bookmark-outline" size={16} color="#000" />
              <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
            </Pressable>
          ) : null}
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.md, paddingHorizontal: 20 }]}>
          Demo measurement. Real-time PPG analysis needs a dev build for camera frame processing.
        </Text>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen, paddingTop: spacing.lg },
  heart: { width: 200, height: 200, borderRadius: 100, alignItems: "center", justifyContent: "center", marginBottom: spacing.lg },
  bpm: { fontSize: 88, fontWeight: "200", letterSpacing: -2, fontVariant: ["tabular-nums"] },
  progress: { width: SW - 80, height: 6, borderRadius: 3, marginTop: spacing.lg, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  actions: { flexDirection: "row", gap: 12, marginTop: spacing.lg, flexWrap: "wrap", justifyContent: "center" },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
