import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

export default function MirrorScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [ringIntensity, setRingIntensity] = useState(0);
  const [zoom, setZoom] = useState(0);

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <InstrumentScreen title="Mirror" testID="tool-mirror">
        <View style={styles.empty}>
          <Ionicons name="image-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Mirror uses the front camera
          </Text>
          <Pressable
            testID="mirror-permission-btn"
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
    <InstrumentScreen title="Mirror" subtitle="Front camera" testID="tool-mirror">
      <View style={styles.body}>
        <View style={[styles.preview, { borderColor: palette.border }]}>
          <CameraView style={StyleSheet.absoluteFill} facing="front" zoom={zoom} mirror />
          {ringIntensity > 0 ? (
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                {
                  borderWidth: 12 + ringIntensity * 30,
                  borderColor: "rgba(255, 255, 255, 1)",
                  borderRadius: radii.card,
                  opacity: 0.4 + ringIntensity * 0.5,
                },
              ]}
            />
          ) : null}
        </View>

        <View style={[styles.controls, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.sliderRow}>
            <Ionicons name="sunny-outline" size={16} color={palette.textSecondary} />
            <Slider
              testID="mirror-ring-slider"
              style={{ flex: 1, marginHorizontal: 8 }}
              value={ringIntensity}
              minimumValue={0}
              maximumValue={1}
              onValueChange={(v) => {
                if (v > 0 && ringIntensity === 0) haptics.light();
                setRingIntensity(v);
              }}
              minimumTrackTintColor={palette.accentYellow}
              maximumTrackTintColor={palette.border}
              thumbTintColor={palette.accentYellow}
            />
            <Text style={[typography.caption, { color: palette.textSecondary, width: 60, textAlign: "right" }]}>
              Ring light
            </Text>
          </View>
          <View style={styles.sliderRow}>
            <Ionicons name="search" size={16} color={palette.textSecondary} />
            <Slider
              testID="mirror-zoom-slider"
              style={{ flex: 1, marginHorizontal: 8 }}
              value={zoom}
              minimumValue={0}
              maximumValue={0.5}
              onValueChange={setZoom}
              minimumTrackTintColor={palette.accentYellow}
              maximumTrackTintColor={palette.border}
              thumbTintColor={palette.accentYellow}
            />
            <Text style={[typography.caption, { color: palette.textSecondary, width: 60, textAlign: "right" }]}>
              {(1 + zoom * 4).toFixed(1)}×
            </Text>
          </View>
        </View>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.md },
  preview: { flex: 1, borderRadius: radii.card, borderWidth: 1, overflow: "hidden", backgroundColor: "#000" },
  controls: { padding: spacing.md, borderRadius: radii.card, borderWidth: 1, gap: spacing.md },
  sliderRow: { flexDirection: "row", alignItems: "center" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
