import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { haptics } from "@/src/lib/haptics";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

const TIERS = [
  { amount: 3, label: "Coffee", icon: "cafe-outline" },
  { amount: 5, label: "Snack", icon: "pizza-outline" },
  { amount: 10, label: "Generous", icon: "heart-outline" },
  { amount: 0, label: "Custom", icon: "gift-outline" },
];

export default function DonateScreen() {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selected, setSelected] = useState<number | null>(null);
  const [thanks, setThanks] = useState(false);

  const handleSelect = (amount: number) => {
    haptics.light();
    setSelected(amount);
  };

  const handleSupport = () => {
    haptics.success();
    setThanks(true);
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]} testID="donate-screen">
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backBtn,
            { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 },
          ]}
          testID="donate-back-btn"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color={palette.textPrimary} />
        </Pressable>
        <Text style={[typography.h3CardTitle, { color: palette.textPrimary }]}>Support</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.screen, paddingBottom: 120 }}>
        <View style={styles.hero}>
          <View style={[styles.heroIcon, { backgroundColor: `${palette.accentYellow}22` }]}>
            <Ionicons name="heart" size={40} color={palette.accentYellow} />
          </View>
          <Text style={[styles.heroTitle, { color: palette.textPrimary }]}>Support development</Text>
          <Text style={[typography.body, { color: palette.textSecondary, textAlign: "center", marginTop: spacing.sm, paddingHorizontal: spacing.lg }]}>
            ToolKit Pro is free and offline-first with no ads. If it earned a spot on your home screen, consider chipping in.
          </Text>
        </View>

        <View style={styles.tiers}>
          {TIERS.map((t) => {
            const isSelected = selected === t.amount;
            return (
              <Pressable
                key={t.label}
                testID={`donate-tier-${t.amount}`}
                onPress={() => handleSelect(t.amount)}
                style={({ pressed }) => [
                  styles.tier,
                  {
                    backgroundColor: palette.surface,
                    borderColor: isSelected ? palette.accentYellow : palette.border,
                    borderWidth: isSelected ? 2 : 1,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <View style={[styles.tierIcon, { backgroundColor: `${palette.accentYellow}22` }]}>
                  <Ionicons name={t.icon as never} size={24} color={palette.accentYellow} />
                </View>
                <Text style={[typography.h3CardTitle, { color: palette.textPrimary, marginTop: spacing.sm }]}>{t.label}</Text>
                <Text style={[styles.tierAmount, { color: palette.textPrimary }]}>
                  {t.amount > 0 ? `$${t.amount}` : "Custom"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {!thanks ? (
          <Pressable
            testID="donate-cta"
            onPress={handleSupport}
            disabled={selected === null}
            style={({ pressed }) => [
              styles.cta,
              {
                backgroundColor: selected === null ? palette.surface : palette.accentYellow,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={{ color: selected === null ? palette.textSecondary : "#000", fontWeight: "700", fontSize: 17 }}>
              {selected === null ? "Pick an amount" : `Support ${selected > 0 ? `with $${selected}` : "with custom amount"}`}
            </Text>
          </Pressable>
        ) : (
          <View style={[styles.thanks, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Ionicons name="sparkles" size={28} color={palette.accentYellow} />
            <Text style={[typography.h3CardTitle, { color: palette.textPrimary, marginTop: 8 }]}>Thank you!</Text>
            <Text style={[typography.caption, { color: palette.textSecondary, textAlign: "center", marginTop: 6 }]}>
              Donations are coming soon. We saved your interest and will let you know when payments go live.
            </Text>
          </View>
        )}

        <View style={[styles.note, { borderColor: palette.border }]}>
          <Ionicons name="information-circle-outline" size={16} color={palette.textTertiary} />
          <Text style={[typography.caption, { color: palette.textTertiary, flex: 1, marginLeft: 8 }]}>
            Payment processing is being set up. No charges will be made yet.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  hero: { alignItems: "center", paddingVertical: spacing.xl },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  heroTitle: { fontSize: 26, fontWeight: "700", letterSpacing: -0.5 },
  tiers: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  tier: {
    flexBasis: "47%",
    flexGrow: 1,
    padding: spacing.md,
    borderRadius: radii.card,
    alignItems: "flex-start",
  },
  tierIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  tierAmount: { fontSize: 24, fontWeight: "700", letterSpacing: -0.5, marginTop: 4 },
  cta: {
    paddingVertical: 16,
    borderRadius: radii.button,
    alignItems: "center",
    marginTop: spacing.md,
  },
  thanks: {
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.card,
    borderWidth: 1,
    alignItems: "center",
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radii.button,
    borderWidth: 1,
    marginTop: spacing.lg,
  },
});
