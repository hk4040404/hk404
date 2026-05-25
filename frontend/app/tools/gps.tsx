import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Polyline } from "react-native-svg";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const { width: SW } = Dimensions.get("window");
const MAP_W = SW - 40;
const MAP_H = 240;

interface Pt { lat: number; lng: number; ts: number }

function haversine(a: Pt, b: Pt) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const la1 = toRad(a.lat);
  const la2 = toRad(b.lat);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export default function GpsScreen() {
  const { palette } = useTheme();
  const [permission, setPermission] = useState<"undetermined" | "granted" | "denied">("undetermined");
  const [coords, setCoords] = useState<Location.LocationObjectCoords | null>(null);
  const [recording, setRecording] = useState(false);
  const [track, setTrack] = useState<Pt[]>([]);
  const [distance, setDistance] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(0);
  const startTs = useRef<number>(0);
  const [, force] = useState(0);

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    (async () => {
      const res = await Location.requestForegroundPermissionsAsync();
      if (res.status !== "granted") {
        setPermission("denied");
        return;
      }
      setPermission("granted");
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Highest, distanceInterval: 1, timeInterval: 1000 },
        (loc) => {
          setCoords(loc.coords);
          const speed = Math.max(0, loc.coords.speed ?? 0);
          setMaxSpeed((m) => Math.max(m, speed));
          if (recording) {
            const pt: Pt = { lat: loc.coords.latitude, lng: loc.coords.longitude, ts: Date.now() };
            setTrack((prev) => {
              const next = [...prev, pt];
              if (prev.length > 0) {
                setDistance((d) => d + haversine(prev[prev.length - 1], pt));
              }
              return next;
            });
          }
        },
      );
    })();
    return () => sub?.remove();
  }, [recording]);

  // tick for timer
  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => force((v) => v + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  const elapsedSec = recording && startTs.current > 0 ? Math.floor((Date.now() - startTs.current) / 1000) : 0;
  const elapsed = `${String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:${String(elapsedSec % 60).padStart(2, "0")}`;

  const handleToggleRecord = () => {
    haptics.medium();
    if (!recording) {
      setTrack([]);
      setDistance(0);
      setMaxSpeed(0);
      startTs.current = Date.now();
    }
    setRecording((r) => !r);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "gps",
      value: `${(distance / 1000).toFixed(2)} km · max ${(maxSpeed * 3.6).toFixed(1)} km/h`,
      unit: "trip",
      note: `${track.length} points, ${elapsed}`,
    });
  };

  if (permission === "denied") {
    return (
      <InstrumentScreen title="GPS Speed" testID="tool-gps">
        <View style={styles.perm}>
          <Ionicons name="location-outline" size={48} color={palette.textSecondary} />
          <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.md, textAlign: "center" }]}>
            Location access needed
          </Text>
          <Pressable
            testID="gps-open-settings"
            onPress={() => Linking.openSettings()}
            style={[styles.permBtn, { backgroundColor: palette.accentYellow }]}
          >
            <Text style={{ color: "#000", fontWeight: "700" }}>Open Settings</Text>
          </Pressable>
        </View>
      </InstrumentScreen>
    );
  }

  const speedKmh = coords ? Math.max(0, (coords.speed ?? 0) * 3.6) : 0;

  // Render track polyline scaled to bounds
  let polyline = "";
  if (track.length > 1) {
    const lats = track.map((p) => p.lat);
    const lngs = track.map((p) => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const rangeLat = Math.max(0.00001, maxLat - minLat);
    const rangeLng = Math.max(0.00001, maxLng - minLng);
    polyline = track
      .map(
        (p) =>
          `${((p.lng - minLng) / rangeLng) * (MAP_W - 20) + 10},${
            MAP_H - ((p.lat - minLat) / rangeLat) * (MAP_H - 20) - 10
          }`,
      )
      .join(" ");
  }

  return (
    <InstrumentScreen title="GPS Speed" subtitle={recording ? "Recording" : "Idle"} accent={recording ? palette.accentRed : undefined} testID="tool-gps">
      <View style={styles.body}>
        <View style={styles.speedBlock}>
          <Text style={[styles.speed, { color: palette.textPrimary }]} testID="gps-speed">{speedKmh.toFixed(1)}</Text>
          <Text style={[typography.body, { color: palette.textSecondary }]}>km/h</Text>
        </View>

        <View style={styles.stats}>
          <Stat label="Distance" value={`${(distance / 1000).toFixed(2)}`} unit="km" palette={palette} testID="gps-distance" />
          <Stat label="Max" value={`${(maxSpeed * 3.6).toFixed(0)}`} unit="km/h" palette={palette} testID="gps-max" />
          <Stat label="Time" value={elapsed} unit="" palette={palette} testID="gps-time" />
        </View>

        <View style={[styles.map, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Svg width={MAP_W} height={MAP_H}>
            {/* Grid lines for graphite canvas */}
            {Array.from({ length: 6 }).map((_, i) => (
              <Polyline
                key={`h-${i}`}
                points={`0,${(MAP_H / 5) * i} ${MAP_W},${(MAP_H / 5) * i}`}
                stroke={palette.border}
                strokeWidth={0.5}
              />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
              <Polyline
                key={`v-${i}`}
                points={`${(MAP_W / 5) * i},0 ${(MAP_W / 5) * i},${MAP_H}`}
                stroke={palette.border}
                strokeWidth={0.5}
              />
            ))}
            {polyline ? <Polyline points={polyline} stroke={palette.accentYellow} strokeWidth={3} fill="none" /> : null}
            {track.length > 0 ? (
              <Circle
                cx={parseFloat(polyline.split(" ").pop()?.split(",")[0] ?? `${MAP_W / 2}`)}
                cy={parseFloat(polyline.split(" ").pop()?.split(",")[1] ?? `${MAP_H / 2}`)}
                r={6}
                fill={palette.accentRed}
              />
            ) : (
              <Text style={[styles.mapHint, { color: palette.textTertiary }]}>Start recording to draw your route</Text>
            )}
          </Svg>
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="gps-record"
            onPress={handleToggleRecord}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: recording ? palette.accentRed : palette.accentGreen, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Ionicons name={recording ? "stop" : "play"} size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>{recording ? "Stop" : "Record"}</Text>
          </Pressable>
          <Pressable
            testID="gps-save"
            onPress={handleSave}
            disabled={distance === 0}
            style={({ pressed }) => [styles.btn, { backgroundColor: palette.accentYellow, opacity: distance === 0 ? 0.4 : pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="bookmark-outline" size={16} color="#000" />
            <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save trip</Text>
          </Pressable>
        </View>
      </View>
    </InstrumentScreen>
  );
}

function Stat({ label, value, unit, palette, testID }: any) {
  return (
    <View style={styles.statBox} testID={testID}>
      <Text style={[typography.caption, { color: palette.textSecondary }]}>{label}</Text>
      <Text style={{ color: palette.textPrimary, fontSize: 22, fontWeight: "300", fontVariant: ["tabular-nums"] }}>{value}</Text>
      {unit ? <Text style={[typography.caption, { color: palette.textSecondary }]}>{unit}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.screen, gap: spacing.md },
  speedBlock: { alignItems: "center", marginTop: spacing.md },
  speed: { fontSize: 80, fontWeight: "200", letterSpacing: -2, fontVariant: ["tabular-nums"] },
  stats: { flexDirection: "row", justifyContent: "space-around" },
  statBox: { alignItems: "center" },
  map: { borderRadius: radii.card, borderWidth: 1, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  mapHint: { position: "absolute", top: MAP_H / 2 - 8, alignSelf: "center", fontSize: 12 },
  actions: { flexDirection: "row", gap: 12, justifyContent: "center" },
  btn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12, borderRadius: radii.button },
  perm: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  permBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, marginTop: spacing.md },
});
