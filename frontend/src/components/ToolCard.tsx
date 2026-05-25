import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { haptics } from "@/src/lib/haptics";
import { ToolMeta } from "@/src/lib/tools";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

interface Props {
  tool: ToolMeta;
}

export function ToolCard({ tool }: Props) {
  const { palette } = useTheme();
  const router = useRouter();

  return (
    <Pressable
      testID={`tool-card-${tool.id}`}
      onPress={() => {
        haptics.light();
        router.push(tool.route as never);
      }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: `${tool.color}22` }]}>
        <Ionicons name={tool.icon as never} size={22} color={tool.color} />
      </View>
      <View style={styles.textWrap}>
        <Text style={[typography.h3CardTitle, { color: palette.textPrimary }]} numberOfLines={1}>
          {tool.title}
        </Text>
        <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]} numberOfLines={1}>
          {tool.subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 96,
    borderRadius: radii.card,
    borderWidth: 1,
    padding: spacing.md,
    justifyContent: "space-between",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  textWrap: { marginTop: spacing.sm },
});
