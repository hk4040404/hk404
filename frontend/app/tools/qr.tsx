import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Linking from "expo-linking";
import React, { useState } from "react";
import { Linking as RNLinking, Pressable, StyleSheet, Text, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

export default function QrScreen() {
  const { palette } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState<string | null>(null);

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <InstrumentScreen title="QR Scanner" testID="tool-qr">
        <View style={styles.empty}>
          <Ionicons name="qr-code-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            QR Scanner needs camera access
          </Text>
          <Pressable
            testID="qr-permission-btn"
            onPress={permission.canAskAgain ? requestPermission : () => RNLinking.openSettings()}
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

  const handleScan = async (data: string) => {
    if (scanned) return;
    haptics.success();
    setScanned(data);
    await historyStore.save({ tool: "qr", value: data, unit: "code" });
  };

  const isUrl = (str: string) => /^https?:\/\//i.test(str);

  return (
    <InstrumentScreen title="QR Scanner" subtitle={scanned ? "Scanned" : "Point at a code"} testID="tool-qr">
      <View style={styles.body}>
        <View style={[styles.preview, { borderColor: palette.border }]}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr", "ean13", "code128", "pdf417", "code39", "upc_a"] }}
            onBarcodeScanned={scanned ? undefined : ({ data }) => handleScan(data)}
          />
          {!scanned ? (
            <View style={styles.frame} pointerEvents="none">
              <View style={[styles.corner, styles.tl, { borderColor: palette.accentYellow }]} />
              <View style={[styles.corner, styles.tr, { borderColor: palette.accentYellow }]} />
              <View style={[styles.corner, styles.bl, { borderColor: palette.accentYellow }]} />
              <View style={[styles.corner, styles.br, { borderColor: palette.accentYellow }]} />
            </View>
          ) : null}
        </View>

        {scanned ? (
          <View style={[styles.resultCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>Result</Text>
            <Text style={[typography.body, { color: palette.textPrimary, marginTop: 4 }]} numberOfLines={4} testID="qr-result">
              {scanned}
            </Text>
            <View style={styles.resultActions}>
              {isUrl(scanned) ? (
                <Pressable
                  testID="qr-open"
                  onPress={() => {
                    haptics.light();
                    Linking.openURL(scanned).catch(() => {});
                  }}
                  style={({ pressed }) => [styles.actionBtn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
                >
                  <Ionicons name="open-outline" size={16} color="#000" />
                  <Text style={{ color: "#000", fontWeight: "700", marginLeft: 4 }}>Open</Text>
                </Pressable>
              ) : null}
              <Pressable
                testID="qr-rescan"
                onPress={() => {
                  haptics.light();
                  setScanned(null);
                }}
                style={({ pressed }) => [styles.actionBtn, { backgroundColor: palette.background, borderColor: palette.border, borderWidth: 1, opacity: pressed ? 0.6 : 1 }]}
              >
                <Ionicons name="refresh" size={16} color={palette.textPrimary} />
                <Text style={{ color: palette.textPrimary, fontWeight: "600", marginLeft: 4 }}>Scan again</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.md },
  preview: { flex: 1, borderRadius: radii.card, borderWidth: 1, overflow: "hidden", backgroundColor: "#000" },
  frame: { ...StyleSheet.absoluteFillObject, margin: 40 },
  corner: { position: "absolute", width: 28, height: 28, borderWidth: 3 },
  tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  resultCard: { padding: spacing.md, borderRadius: radii.card, borderWidth: 1 },
  resultActions: { flexDirection: "row", gap: 8, marginTop: spacing.md, flexWrap: "wrap" },
  actionBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, borderRadius: radii.button },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
