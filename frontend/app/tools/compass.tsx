import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useMemo, useState } from "react";
import { Dimensions, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const SIZE = Math.min(SW - 40, 320);
const R = SIZE / 2 - 10;

function cardinal(deg: number): string {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(((deg % 360) / 22.5)) % 16];
}

export default function CompassScreen() {
  const { palette } = useTheme();
  const [permission, setPermission] = useState<"undetermined" | "granted" | "denied">("undetermined");
  const [heading, setHeading] = useState<number>(0);
  const [trueHeading, setTrueHeading] = useState<number | null>(null);
  const [coords, setCoords] = useState<Location.LocationObjectCoords | null>(null);
  const [useTrue, setUseTrue] = useState(false);
  const [locked, setLocked] = useState<number | null>(null);
  const lastTick = React.useRef<number>(0);

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let locSub: Location.LocationSubscription | null = null;
    (async () => {
      const res = await Location.requestForegroundPermissionsAsync();
      if (res.status !== "granted") {
        setPermission("denied");
        return;
      }
      setPermission("granted");
      sub = await Location.watchHeadingAsync((h) => {
        const mag = h.magHeading ?? 0;
        const tru = h.trueHeading ?? null;
        setHeading(mag);
        setTrueHeading(tru);
        const tick = Math.floor(mag / 15);
        if (tick !== lastTick.current) {
          lastTick.current = tick;
          haptics.light();
        }
      });
      locSub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 5, timeInterval: 5000 },
        (loc) => setCoords(loc.coords),
      );
    })();
    return () => {
      sub?.remove();
      locSub?.remove();
    };
  }, []);

  const displayDeg = useTrue && trueHeading !== null ? trueHeading : heading;
  const card = cardinal(displayDeg);

  const handleLock = () => {
    haptics.medium();
    setLocked(locked === null ? displayDeg : null);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "compass",
      value: `${Math.round(displayDeg)}° ${card}`,
      unit: "bearing",
      note: coords ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : undefined,
    });
  };

  const dialMarks = useMemo(() => {
    const marks = [];
    for (let i = 0; i < 360; i += 5) {
      const isMajor = i % 30 === 0;
      const isMid = i % 10 === 0;
      const angle = (i - 90) * (Math.PI / 180);
      const inner = isMajor ? R - 20 : isMid ? R - 12 : R - 6;
      const outer = R;
      marks.push({
        x1: SIZE / 2 + inner * Math.cos(angle),
        y1: SIZE / 2 + inner * Math.sin(angle),
        x2: SIZE / 2 + outer * Math.cos(angle),
        y2: SIZE / 2 + outer * Math.sin(angle),
        major: isMajor,
      });
    }
    return marks;
  }, []);

  const labels = ["N", "E", "S", "W"];

  if (permission === "denied") {
    return (
      <InstrumentScreen title="Compass" testID="tool-compass">
        <View style={styles.permWrap}>
          <Ionicons name="location-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Compass needs location access
          </Text>
          <Pressable
            testID="compass-open-settings"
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
    <InstrumentScreen title="Compass" subtitle={trueHeading !== null ? "True north available" : "Magnetic"} testID="tool-compass">
      <View style={styles.body}>
        <View style={styles.toggleRow}>
          <Pressable
            testID="compass-toggle-magnetic"
            onPress={() => {
              haptics.selection();
              setUseTrue(false);
            }}
            style={[
              styles.toggleBtn,
              {
                backgroundColor: !useTrue ? palette.accentYellow : palette.surface,
                borderColor: !useTrue ? palette.accentYellow : palette.border,
              },
            ]}
          >
            <Text style={{ color: !useTrue ? "#000" : palette.textPrimary, fontWeight: "600", fontSize: 13 }}>Magnetic</Text>
          </Pressable>
          <Pressable
            testID="compass-toggle-true"
            onPress={() => {
              if (trueHeading === null) return;
              haptics.selection();
              setUseTrue(true);
            }}
            disabled={trueHeading === null}
            style={[
              styles.toggleBtn,
              {
                backgroundColor: useTrue ? palette.accentYellow : palette.surface,
                borderColor: useTrue ? palette.accentYellow : palette.border,
                opacity: trueHeading === null ? 0.4 : 1,
              },
            ]}
          >
            <Text style={{ color: useTrue ? "#000" : palette.textPrimary, fontWeight: "600", fontSize: 13 }}>True</Text>
          </Pressable>
        </View>

        <View style={styles.dialWrap}>
          <Svg width={SIZE} height={SIZE}>
            <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={palette.border} strokeWidth={1} fill="transparent" />
            <G transform={`rotate(${-displayDeg}, ${SIZE / 2}, ${SIZE / 2})`}>
              {dialMarks.map((m, i) => (
                <Line
                  key={i}
                  x1={m.x1}
                  y1={m.y1}
                  x2={m.x2}
                  y2={m.y2}
                  stroke={m.major ? palette.textPrimary : palette.textTertiary}
                  strokeWidth={m.major ? 2 : 1}
                />
              ))}
              {labels.map((lab, i) => {
                const ang = ((i * 90) - 90) * (Math.PI / 180);
                const x = SIZE / 2 + (R - 38) * Math.cos(ang);
                const y = SIZE / 2 + (R - 38) * Math.sin(ang) + 6;
                const color = lab === "N" ? palette.accentRed : palette.textPrimary;
                return (
                  <SvgText
                    key={lab}
                    x={x}
                    y={y}
                    fontSize={20}
                    fontWeight="700"
                    fill={color}
                    textAnchor="middle"
                  >
                    {lab}
                  </SvgText>
                );
              })}
            </G>
            <Path
              d={`M ${SIZE / 2} ${SIZE / 2 - R + 4} L ${SIZE / 2 - 8} ${SIZE / 2 - R + 24} L ${SIZE / 2 + 8} ${SIZE / 2 - R + 24} Z`}
              fill={palette.accentYellow}
            />
            <Circle cx={SIZE / 2} cy={SIZE / 2} r={4} fill={palette.accentYellow} />
          </Svg>
        </View>

        <View style={styles.readout}>
          <Text style={[styles.big, { color: palette.textPrimary }]} testID="compass-degrees">
            {Math.round(displayDeg)}°
          </Text>
          <Text style={[typography.body, { color: palette.textSecondary, marginTop: 4 }]} testID="compass-cardinal">{card}</Text>
        </View>

        {coords ? (
          <View style={[styles.coordsBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>
              {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
            </Text>
            {coords.altitude != null ? (
              <Text style={[typography.caption, { color: palette.textTertiary, marginTop: 2 }]}>
                Alt {coords.altitude.toFixed(0)} m · ±{coords.accuracy?.toFixed(0) ?? "?"} m
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            testID="compass-lock"
            onPress={handleLock}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name={locked !== null ? "lock-closed" : "lock-open-outline"} size={16} color={palette.textPrimary} />
            <Text style={{ color: palette.textPrimary, fontWeight: "600", marginLeft: 6 }}>
              {locked !== null ? `Locked ${Math.round(locked)}°` : "Lock"}
            </Text>
          </Pressable>
          <Pressable
            testID="compass-save"
            onPress={handleSave}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
          </Pressable>
        </View>
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: "center", paddingHorizontal: spacing.screen },
  toggleRow: { flexDirection: "row", gap: 8, marginVertical: spacing.sm },
  toggleBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  dialWrap: { alignItems: "center", justifyContent: "center" },
  readout: { alignItems: "center", marginTop: -spacing.md },
  big: { fontSize: 56, fontWeight: "200", letterSpacing: -1, fontVariant: ["tabular-nums"] },
  coordsBox: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, marginTop: spacing.md },
  actions: { flexDirection: "row", gap: 12, marginTop: spacing.md },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.button, borderWidth: 1 },
  permWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
