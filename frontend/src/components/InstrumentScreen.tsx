import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/theme/ThemeContext";
import { spacing, typography } from "@/src/theme/tokens";

interface Props {
  title: string;
  subtitle?: string;
  accent?: string;
  children: React.ReactNode;
  rightAction?: React.ReactNode;
  testID?: string;
}

export function InstrumentScreen({ title, subtitle, accent, children, rightAction, testID }: Props) {
  const { palette } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]} testID={testID}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backBtn,
            { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.6 : 1 },
          ]}
          testID="instrument-back-btn"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color={palette.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[typography.h3CardTitle, { color: palette.textPrimary }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[typography.caption, { color: accent ?? palette.textSecondary, marginTop: 2 }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View style={styles.headerRight}>{rightAction ?? <View style={{ width: 36 }} />}</View>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.sm,
    minHeight: 48,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerRight: { width: 36, alignItems: "flex-end" },
  body: { flex: 1 },
});
