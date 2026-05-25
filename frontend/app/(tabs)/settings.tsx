import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { haptics, invalidateHapticsCache } from "@/src/lib/haptics";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";
import { storage } from "@/src/utils/storage";

type ThemeMode = "auto" | "light" | "dark";
type Units = "metric" | "imperial";

export default function SettingsScreen() {
  const { palette, mode, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [units, setUnits] = useState<Units>("metric");
  const [hapticsOn, setHapticsOn] = useState(true);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    (async () => {
      const u = await storage.getItem<string>("settings:units", "metric");
      if (u === "metric" || u === "imperial") setUnits(u);
      const h = await storage.getItem<boolean>("settings:haptics", true);
      setHapticsOn(h ?? true);
      const s = await storage.getItem<boolean>("settings:sound", true);
      setSoundOn(s ?? true);
    })();
  }, []);

  const updateMode = (m: ThemeMode) => {
    haptics.selection();
    setMode(m);
  };

  const updateUnits = (u: Units) => {
    haptics.selection();
    setUnits(u);
    storage.setItem("settings:units", u);
  };

  const toggleHaptics = (v: boolean) => {
    setHapticsOn(v);
    storage.setItem("settings:haptics", v);
    invalidateHapticsCache();
    if (v) haptics.light();
  };

  const toggleSound = (v: boolean) => {
    haptics.light();
    setSoundOn(v);
    storage.setItem("settings:sound", v);
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]} testID="settings-screen">
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Theme */}
        <SectionTitle palette={palette}>Appearance</SectionTitle>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <SegmentedRow
            label="Theme"
            palette={palette}
            options={[
              { label: "Auto", value: "auto" },
              { label: "Light", value: "light" },
              { label: "Dark", value: "dark" },
            ]}
            value={mode}
            onChange={(v) => updateMode(v as ThemeMode)}
            testID="setting-theme"
          />
        </View>

        {/* Units */}
        <SectionTitle palette={palette}>Units</SectionTitle>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <SegmentedRow
            label="Measurement"
            palette={palette}
            options={[
              { label: "Metric", value: "metric" },
              { label: "Imperial", value: "imperial" },
            ]}
            value={units}
            onChange={(v) => updateUnits(v as Units)}
            testID="setting-units"
          />
        </View>

        {/* Feedback */}
        <SectionTitle palette={palette}>Feedback</SectionTitle>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <ToggleRow
            label="Haptics"
            icon="phone-portrait-outline"
            palette={palette}
            value={hapticsOn}
            onChange={toggleHaptics}
            testID="setting-haptics"
          />
          <Separator palette={palette} />
          <ToggleRow
            label="Sound"
            icon="volume-medium-outline"
            palette={palette}
            value={soundOn}
            onChange={toggleSound}
            testID="setting-sound"
          />
        </View>

        {/* Support */}
        <SectionTitle palette={palette}>Support</SectionTitle>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <NavRow
            label="Support development"
            icon="heart-outline"
            iconColor={palette.accentYellow}
            palette={palette}
            onPress={() => {
              haptics.light();
              router.push("/donate");
            }}
            testID="setting-donate"
          />
          <Separator palette={palette} />
          <NavRow
            label="Rate ToolKit Pro"
            icon="star-outline"
            iconColor={palette.accentYellow}
            palette={palette}
            onPress={() => {
              haptics.light();
              Linking.openURL("https://apps.apple.com").catch(() => {});
            }}
            testID="setting-rate"
          />
        </View>

        {/* About */}
        <SectionTitle palette={palette}>About</SectionTitle>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <InfoRow label="Version" value="1.0.0" palette={palette} />
          <Separator palette={palette} />
          <InfoRow label="Build" value="MVP" palette={palette} />
        </View>

        <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.lg }]}>
          Made with care — offline-first.
        </Text>
      </ScrollView>
    </View>
  );
}

function SectionTitle({ palette, children }: { palette: any; children: React.ReactNode }) {
  return (
    <Text
      style={{
        color: palette.textSecondary,
        fontSize: 13,
        fontWeight: "600",
        letterSpacing: 0.4,
        marginTop: spacing.lg,
        marginBottom: 8,
        marginHorizontal: spacing.screen,
        textTransform: "uppercase",
      }}
    >
      {children}
    </Text>
  );
}

function Separator({ palette }: { palette: any }) {
  return <View style={{ height: 1, backgroundColor: palette.border, marginLeft: spacing.md }} />;
}

function ToggleRow({
  label,
  icon,
  palette,
  value,
  onChange,
  testID,
}: {
  label: string;
  icon: string;
  palette: any;
  value: boolean;
  onChange: (v: boolean) => void;
  testID?: string;
}) {
  return (
    <View style={styles.row} testID={testID}>
      <Ionicons name={icon as never} size={20} color={palette.textSecondary} />
      <Text style={[typography.body, { color: palette.textPrimary, flex: 1, marginLeft: 12 }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: palette.accentGreen, false: palette.border }} />
    </View>
  );
}

function NavRow({
  label,
  icon,
  iconColor,
  palette,
  onPress,
  testID,
}: {
  label: string;
  icon: string;
  iconColor: string;
  palette: any;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.5 : 1 }]} testID={testID}>
      <Ionicons name={icon as never} size={20} color={iconColor} />
      <Text style={[typography.body, { color: palette.textPrimary, flex: 1, marginLeft: 12 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={palette.textTertiary} />
    </Pressable>
  );
}

function InfoRow({ label, value, palette }: { label: string; value: string; palette: any }) {
  return (
    <View style={styles.row}>
      <Text style={[typography.body, { color: palette.textPrimary, flex: 1 }]}>{label}</Text>
      <Text style={[typography.body, { color: palette.textSecondary }]}>{value}</Text>
    </View>
  );
}

function SegmentedRow({
  label,
  palette,
  options,
  value,
  onChange,
  testID,
}: {
  label: string;
  palette: any;
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
  testID?: string;
}) {
  return (
    <View style={styles.row} testID={testID}>
      <Text style={[typography.body, { color: palette.textPrimary, flex: 1 }]}>{label}</Text>
      <View style={{ flexDirection: "row", backgroundColor: palette.background, borderRadius: 8, padding: 2 }}>
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 6,
                backgroundColor: active ? palette.surfaceElevated : "transparent",
              }}
              testID={`${testID}-${opt.value}`}
            >
              <Text style={{ color: active ? palette.textPrimary : palette.textSecondary, fontSize: 13, fontWeight: "600" }}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.screen, paddingVertical: spacing.md },
  title: { fontSize: 28, fontWeight: "700", letterSpacing: -0.5 },
  group: {
    marginHorizontal: spacing.screen,
    borderRadius: radii.button,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    minHeight: spacing.touchMin,
  },
});
