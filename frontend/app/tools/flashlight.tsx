import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useEffect, useRef, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

type Mode = "off" | "on" | "sos" | "strobe" | "screen";

const SOS = [3, 1, 3, 1, 3, 3, 1, 1, 1, 1, 1, 1, 3, 1, 3, 1, 3, 7]; // dots/dashes (units)
const UNIT = 200; // ms per unit

export default function FlashlightScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>("off");
  const [strobeHz, setStrobeHz] = useState(5);
  const [torch, setTorch] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (intervalRef.current) {
      clearTimeout(intervalRef.current);
      intervalRef.current = null;
    }
    if (mode === "off" || mode === "screen") {
      setTorch(false);
      return;
    }
    if (mode === "on") {
      setTorch(true);
      return;
    }
    if (mode === "sos") {
      let i = 0;
      let isOn = true;
      const step = () => {
        const unit = SOS[i];
        setTorch(isOn);
        intervalRef.current = setTimeout(() => {
          i = (i + 1) % SOS.length;
          isOn = !isOn;
          step();
        }, unit * UNIT);
      };
      step();
      return;
    }
    if (mode === "strobe") {
      let isOn = true;
      const step = () => {
        setTorch(isOn);
        intervalRef.current = setTimeout(() => {
          isOn = !isOn;
          step();
        }, 1000 / (strobeHz * 2));
      };
      step();
    }
  }, [mode, strobeHz]);

  const set = (m: Mode) => {
    haptics.medium();
    setMode((cur) => (cur === m ? "off" : m));
  };

  if (!permission) {
    return (
      <InstrumentScreen title="Flashlight" testID="tool-flashlight">
        <View style={styles.empty}>
          <Text style={{ color: palette.textSecondary }}>Loading…</Text>
        </View>
      </InstrumentScreen>
    );
  }

  if (!permission.granted) {
    return (
      <InstrumentScreen title="Flashlight" testID="tool-flashlight">
        <View style={styles.empty}>
          <Ionicons name="flashlight-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Flashlight uses the camera torch
          </Text>
          {permission.canAskAgain ? (
            <Pressable
              testID="flash-permission-btn"
              onPress={requestPermission}
              style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
            >
              <Text style={{ color: "#000", fontWeight: "700" }}>Allow Camera</Text>
            </Pressable>
          ) : (
            <Pressable
              testID="flash-settings-btn"
              onPress={() => Linking.openSettings()}
              style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
            >
              <Text style={{ color: "#000", fontWeight: "700" }}>Open Settings</Text>
            </Pressable>
          )}
          <Text style={[typography.caption, { color: palette.textTertiary, marginTop: spacing.md, textAlign: "center" }]}>
            You can still use Screen Light without camera
          </Text>
          <Pressable
            testID="flash-screen-only"
            onPress={() => set("screen")}
            style={[styles.permBtn, { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, marginTop: 8 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Use Screen Light</Text>
          </Pressable>
        </View>
        {mode === "screen" ? <ScreenLight onClose={() => setMode("off")} /> : null}
      </InstrumentScreen>
    );
  }

  return (
    <InstrumentScreen title="Flashlight" subtitle={mode === "off" ? "Off" : mode.toUpperCase()} testID="tool-flashlight">
      {Platform.OS !== "web" ? (
        <CameraView style={{ width: 1, height: 1, opacity: 0 }} enableTorch={torch} facing="back" />
      ) : null}

      <View style={styles.body}>
        <View style={[styles.bulb, { backgroundColor: torch ? palette.accentYellow : palette.surface, borderColor: palette.border }]}>
          <Ionicons name="flashlight" size={80} color={torch ? "#000" : palette.textSecondary} />
        </View>

        <View style={styles.modeGrid}>
          <ModeBtn label="On" icon="bulb" active={mode === "on"} onPress={() => set("on")} palette={palette} testID="flash-mode-on" />
          <ModeBtn label="SOS" icon="warning" active={mode === "sos"} onPress={() => set("sos")} palette={palette} testID="flash-mode-sos" />
          <ModeBtn label="Strobe" icon="flash" active={mode === "strobe"} onPress={() => set("strobe")} palette={palette} testID="flash-mode-strobe" />
          <ModeBtn label="Screen" icon="square" active={mode === "screen"} onPress={() => set("screen")} palette={palette} testID="flash-mode-screen" />
        </View>

        {mode === "strobe" ? (
          <View style={[styles.sliderBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.sliderHead}>
              <Text style={[typography.body, { color: palette.textPrimary }]}>Strobe rate</Text>
              <Text style={[typography.monoReadout, { color: palette.accentYellow, fontSize: 17 }]}>{strobeHz} Hz</Text>
            </View>
            <Slider
              testID="flash-strobe-slider"
              value={strobeHz}
              minimumValue={1}
              maximumValue={20}
              step={1}
              onValueChange={setStrobeHz}
              minimumTrackTintColor={palette.accentYellow}
              maximumTrackTintColor={palette.border}
              thumbTintColor={palette.accentYellow}
            />
          </View>
        ) : null}

        {mode === "screen" ? <ScreenLight onClose={() => setMode("off")} /> : null}
      </View>
    </InstrumentScreen>
  );
}

function ModeBtn({ label, icon, active, onPress, palette, testID }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.modeBtn,
        {
          backgroundColor: active ? palette.accentYellow : palette.surface,
          borderColor: active ? palette.accentYellow : palette.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
      testID={testID}
    >
      <Ionicons name={icon} size={22} color={active ? "#000" : palette.textPrimary} />
      <Text style={{ color: active ? "#000" : palette.textPrimary, fontWeight: "600", marginTop: 4, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

function ScreenLight({ onClose }: { onClose: () => void }) {
  return (
    <Pressable
      onPress={onClose}
      testID="flash-screen-overlay"
      style={{ position: "absolute", inset: 0, top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "flex-end", padding: 40 }}
    >
      <Text style={{ color: "#999", fontSize: 14 }}>Tap to exit</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen, gap: spacing.lg },
  bulb: { width: 180, height: 180, borderRadius: 90, alignItems: "center", justifyContent: "center", borderWidth: 1, marginTop: spacing.lg },
  modeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },
  modeBtn: { width: 80, height: 80, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  sliderBox: { width: "100%", padding: spacing.md, borderRadius: radii.card, borderWidth: 1 },
  sliderHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
