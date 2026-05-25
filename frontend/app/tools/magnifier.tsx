import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

export default function MagnifierScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [zoom, setZoom] = useState(0);
  const [torch, setTorch] = useState(false);

  if (!permission) {
    return (
      <InstrumentScreen title="Magnifier" testID="tool-magnifier">
        <View style={styles.empty}>
          <Text style={{ color: palette.textSecondary }}>Loading…</Text>
        </View>
      </InstrumentScreen>
    );
  }

  if (!permission.granted) {
    return (
      <InstrumentScreen title="Magnifier" testID="tool-magnifier">
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Magnifier needs camera access
          </Text>
          <Pressable
            testID="mag-permission-btn"
            onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
            style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
          >
            <Text style={{ color: "#000", fontWeight: "700" }}>
              {permission.canAskAgain ? "Allow Camera" : "Open Settings"}
            </Text>
          </Pressable>
        </View>
      </InstrumentScreen>
    );
  }

  return (
    <InstrumentScreen title="Magnifier" subtitle={`${(1 + zoom * 9).toFixed(1)}× zoom`} testID="tool-magnifier">
      <View style={styles.body}>
        <View style={[styles.preview, { borderColor: palette.border }]}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            zoom={zoom}
            enableTorch={torch}
          />
        </View>

        <View style={[styles.controls, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.zoomRow}>
            <Ionicons name="search" size={16} color={palette.textSecondary} />
            <Slider
              testID="mag-zoom-slider"
              style={{ flex: 1, marginHorizontal: 8 }}
              value={zoom}
              minimumValue={0}
              maximumValue={1}
              onValueChange={setZoom}
              minimumTrackTintColor={palette.accentYellow}
              maximumTrackTintColor={palette.border}
              thumbTintColor={palette.accentYellow}
            />
            <Text style={[typography.monoReadout, { color: palette.accentYellow, fontSize: 15 }]}>
              {(1 + zoom * 9).toFixed(1)}×
            </Text>
          </View>

          <Pressable
            testID="mag-torch"
            onPress={() => {
              haptics.medium();
              setTorch((t) => !t);
            }}
            style={({ pressed }) => [
              styles.torchBtn,
              {
                backgroundColor: torch ? palette.accentYellow : palette.background,
                borderColor: torch ? palette.accentYellow : palette.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Ionicons name="flashlight" size={18} color={torch ? "#000" : palette.textPrimary} />
            <Text style={{ color: torch ? "#000" : palette.textPrimary, fontWeight: "600", marginLeft: 6 }}>
              {torch ? "Torch on" : "Torch off"}
            </Text>
          </Pressable>
        </View>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.md },
  preview: { flex: 1, borderRadius: radii.card, borderWidth: 1, overflow: "hidden", backgroundColor: "#000" },
  controls: { padding: spacing.md, borderRadius: radii.card, borderWidth: 1, gap: spacing.md },
  zoomRow: { flexDirection: "row", alignItems: "center" },
  torchBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, borderRadius: radii.button, borderWidth: 1 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
