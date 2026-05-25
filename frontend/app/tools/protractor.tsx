import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const SIZE = Math.min(SW - 40, 340);
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = SIZE / 2 - 30;

interface Pt { x: number; y: number }

function angleBetween(a: Pt, b: Pt, c: Pt) {
  const ba = { x: a.x - b.x, y: a.y - b.y };
  const bc = { x: c.x - b.x, y: c.y - b.y };
  const dot = ba.x * bc.x + ba.y * bc.y;
  const magA = Math.sqrt(ba.x ** 2 + ba.y ** 2);
  const magC = Math.sqrt(bc.x ** 2 + bc.y ** 2);
  if (magA === 0 || magC === 0) return 0;
  return Math.acos(Math.max(-1, Math.min(1, dot / (magA * magC)))) * (180 / Math.PI);
}

export default function ProtractorScreen() {
  const { palette } = useTheme();
  const [points, setPoints] = useState<Pt[]>([
    { x: CX + R, y: CY },
    { x: CX, y: CY },
    { x: CX, y: CY - R },
  ]);
  const [dragging, setDragging] = useState<number | null>(null);

  const angle = angleBetween(points[0], points[1], points[2]);

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "protractor",
      value: `${angle.toFixed(1)}°`,
      unit: "degrees",
    });
  };

  const handleReset = () => {
    haptics.warning();
    setPoints([
      { x: CX + R, y: CY },
      { x: CX, y: CY },
      { x: CX, y: CY - R },
    ]);
  };

  return (
    <InstrumentScreen title="Protractor" subtitle="Drag the 3 points" testID="tool-protractor">
      <View style={styles.body}>
        <View style={[styles.canvasWrap, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Svg
            width={SIZE}
            height={SIZE}
            onTouchMove={(e) => {
              if (dragging === null) return;
              const t = e.nativeEvent.touches[0];
              const x = t.locationX ?? 0;
              const y = t.locationY ?? 0;
              setPoints((prev) => prev.map((p, i) => (i === dragging ? { x, y } : p)));
            }}
            onTouchEnd={() => setDragging(null)}
          >
            {/* Reference circle */}
            <Circle cx={CX} cy={CY} r={R} stroke={palette.border} strokeWidth={1} strokeDasharray="4 4" fill="transparent" />
            {/* Reference angles */}
            {[0, 30, 45, 60, 90, 120, 135, 150, 180].map((deg) => {
              const a = (deg - 90) * (Math.PI / 180);
              return (
                <Line
                  key={deg}
                  x1={CX}
                  y1={CY}
                  x2={CX + R * Math.cos(a)}
                  y2={CY + R * Math.sin(a)}
                  stroke={palette.textTertiary}
                  strokeWidth={0.5}
                  opacity={0.6}
                />
              );
            })}

            {/* Lines */}
            <Line x1={points[1].x} y1={points[1].y} x2={points[0].x} y2={points[0].y} stroke={palette.accentYellow} strokeWidth={2.5} />
            <Line x1={points[1].x} y1={points[1].y} x2={points[2].x} y2={points[2].y} stroke={palette.accentYellow} strokeWidth={2.5} />

            {/* Angle arc */}
            <G>
              {(() => {
                const ang1 = Math.atan2(points[0].y - points[1].y, points[0].x - points[1].x);
                const ang2 = Math.atan2(points[2].y - points[1].y, points[2].x - points[1].x);
                const arcR = 40;
                const x1 = points[1].x + arcR * Math.cos(ang1);
                const y1 = points[1].y + arcR * Math.sin(ang1);
                const x2 = points[1].x + arcR * Math.cos(ang2);
                const y2 = points[1].y + arcR * Math.sin(ang2);
                const large = Math.abs(ang2 - ang1) > Math.PI ? 1 : 0;
                return (
                  <Path
                    d={`M ${x1} ${y1} A ${arcR} ${arcR} 0 ${large} 1 ${x2} ${y2}`}
                    stroke={palette.accentGreen}
                    strokeWidth={2}
                    fill="none"
                  />
                );
              })()}
            </G>

            {/* Points */}
            {points.map((p, i) => (
              <G key={i}>
                <Circle cx={p.x} cy={p.y} r={18} fill={palette.accentYellow} opacity={0.25} />
                <Circle
                  cx={p.x}
                  cy={p.y}
                  r={10}
                  fill={i === 1 ? palette.accentGreen : palette.accentYellow}
                  onTouchStart={() => {
                    haptics.light();
                    setDragging(i);
                  }}
                />
              </G>
            ))}

            <SvgText
              x={CX}
              y={SIZE - 16}
              fontSize={28}
              fill={palette.textPrimary}
              fontWeight="300"
              textAnchor="middle"
            >
              {angle.toFixed(1)}°
            </SvgText>
          </Svg>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="protractor-reset"
            onPress={handleReset}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={{ color: palette.textPrimary, fontWeight: "600" }}>Reset</Text>
          </Pressable>
          <Pressable
            testID="protractor-save"
            onPress={handleSave}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.sm }]}>
          Green dot is the vertex. Drag any point to measure.
        </Text>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen, gap: spacing.md },
  canvasWrap: { borderRadius: radii.card, borderWidth: 1, padding: 8, marginTop: spacing.md },
  actions: { flexDirection: "row", gap: 12 },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button, borderWidth: 1 },
});
