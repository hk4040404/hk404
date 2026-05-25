import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Line, Text as SvgText } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SCREEN_W } = Dimensions.get("window");

// Approximate pixel-to-cm based on common phone DPI. Provide calibration.
const DEFAULT_PX_PER_CM = 38.5;

export default function ScreenRulerScreen() {
  const { palette } = useTheme();
  const [pxPerCm, setPxPerCm] = useState(DEFAULT_PX_PER_CM);
  const [unit, setUnit] = useState<"cm" | "in">("cm");

  const width = SCREEN_W - 40;
  const totalCm = width / pxPerCm;
  const totalIn = totalCm / 2.54;

  const ticks: { x: number; long: boolean; label?: string }[] = [];
  if (unit === "cm") {
    const ticksPerUnit = 10;
    const px = pxPerCm / ticksPerUnit;
    for (let i = 0; i * px <= width; i++) {
      ticks.push({
        x: i * px,
        long: i % ticksPerUnit === 0,
        label: i % ticksPerUnit === 0 ? String(i / ticksPerUnit) : undefined,
      });
    }
  } else {
    const ticksPerUnit = 16;
    const inPx = 2.54 * pxPerCm;
    const px = inPx / ticksPerUnit;
    for (let i = 0; i * px <= width; i++) {
      const isInch = i % ticksPerUnit === 0;
      const isHalf = i % (ticksPerUnit / 2) === 0;
      ticks.push({
        x: i * px,
        long: isInch || isHalf,
        label: isInch ? String(i / ticksPerUnit) : undefined,
      });
    }
  }

  const adjust = (delta: number) => {
    haptics.selection();
    setPxPerCm((v) => Math.max(20, Math.min(80, v + delta)));
  };

  return (
    <InstrumentScreen
      title="Ruler"
      subtitle={`${(unit === "cm" ? totalCm : totalIn).toFixed(1)} ${unit}`}
      testID="tool-screen-ruler"
    >
      <View style={styles.body}>
        <View style={styles.unitToggle}>
          {(["cm", "in"] as const).map((u) => (
            <Pressable
              key={u}
              testID={`ruler-unit-${u}`}
              onPress={() => {
                haptics.selection();
                setUnit(u);
              }}
              style={[
                styles.unitBtn,
                {
                  backgroundColor: unit === u ? palette.accentYellow : palette.surface,
                  borderColor: unit === u ? palette.accentYellow : palette.border,
                },
              ]}
            >
              <Text style={{ color: unit === u ? "#000" : palette.textPrimary, fontWeight: "600" }}>{u}</Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.rulerCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Svg width={width} height={120}>
            {ticks.map((t, i) => (
              <Line
                key={i}
                x1={t.x}
                y1={0}
                x2={t.x}
                y2={t.long ? 40 : 20}
                stroke={palette.textPrimary}
                strokeWidth={t.long ? 2 : 1}
              />
            ))}
            {ticks
              .filter((t) => t.label !== undefined)
              .map((t, i) => (
                <SvgText
                  key={`l-${i}`}
                  x={t.x + 3}
                  y={56}
                  fontSize={12}
                  fill={palette.textSecondary}
                  fontWeight="600"
                >
                  {t.label}
                </SvgText>
              ))}
          </Svg>
        </View>

        <View style={[styles.calibration, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[typography.h3CardTitle, { color: palette.textPrimary }]}>Calibrate</Text>
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 4 }]}>
            Place a credit card on screen and tap +/- until it matches.
          </Text>
          <View style={styles.calibRow}>
            <Pressable
              testID="ruler-calib-minus"
              onPress={() => adjust(-1)}
              style={({ pressed }) => [styles.calibBtn, { backgroundColor: palette.background, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
            >
              <Ionicons name="remove" size={20} color={palette.textPrimary} />
            </Pressable>
            <Text style={[typography.monoReadout, { color: palette.textPrimary, fontSize: 18 }]}>{pxPerCm.toFixed(1)} px/cm</Text>
            <Pressable
              testID="ruler-calib-plus"
              onPress={() => adjust(1)}
              style={({ pressed }) => [styles.calibBtn, { backgroundColor: palette.background, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
            >
              <Ionicons name="add" size={20} color={palette.textPrimary} />
            </Pressable>
          </View>
          <Pressable
            testID="ruler-reset"
            onPress={() => {
              haptics.warning();
              setPxPerCm(DEFAULT_PX_PER_CM);
            }}
            style={({ pressed }) => [styles.resetBtn, { borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textSecondary, fontSize: 13, fontWeight: "600" }}>Reset to default</Text>
          </Pressable>
        </View>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing.screen, gap: spacing.md },
  unitToggle: { flexDirection: "row", gap: 8, justifyContent: "center", marginTop: spacing.sm },
  unitBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  rulerCard: { borderRadius: radii.card, borderWidth: 1, padding: 10, alignItems: "flex-start" },
  calibration: { padding: spacing.md, borderRadius: radii.card, borderWidth: 1 },
  calibRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.md },
  calibBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  resetBtn: { alignSelf: "center", paddingVertical: 8, paddingHorizontal: 14, marginTop: spacing.sm, borderRadius: 999, borderWidth: 1 },
});
