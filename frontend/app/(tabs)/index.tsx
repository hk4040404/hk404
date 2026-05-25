import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ToolCard } from "@/src/components/ToolCard";
import { ALL_TOOLS, TOOL_CATEGORIES } from "@/src/lib/tools";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

export default function ToolsHome() {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return ALL_TOOLS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) || t.subtitle.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]} testID="tools-home">
      <View style={styles.header}>
        <View>
          <Text style={[typography.caption, { color: palette.textSecondary }]}>ToolKit Pro</Text>
          <Text style={[styles.title, { color: palette.textPrimary }]}>Every tool, one tap.</Text>
        </View>
      </View>

      <View style={[styles.searchBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Ionicons name="search" size={18} color={palette.textSecondary} />
        <TextInput
          testID="tools-search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search tools"
          placeholderTextColor={palette.textSecondary}
          style={[styles.searchInput, { color: palette.textPrimary }]}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery("")} hitSlop={8} testID="tools-search-clear">
            <Ionicons name="close-circle" size={18} color={palette.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {filtered ? (
        <FlatList
          data={filtered}
          numColumns={2}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={{ gap: spacing.md }}
          contentContainerStyle={{ paddingHorizontal: spacing.screen, paddingBottom: 120, gap: spacing.md }}
          renderItem={({ item }) => <ToolCard tool={item} />}
          ListEmptyComponent={
            <Text style={[typography.body, { color: palette.textSecondary, textAlign: "center", marginTop: spacing.xl }]}>
              No tools match {`"${query}"`}
            </Text>
          }
        />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          {TOOL_CATEGORIES.map((cat) => (
            <View key={cat.title} style={{ paddingHorizontal: spacing.screen, marginBottom: spacing.lg }}>
              <Text style={[typography.h2Category, { color: palette.textPrimary, marginBottom: spacing.md }]}>
                {cat.title}
              </Text>
              <View style={{ gap: spacing.md }}>
                {Array.from({ length: Math.ceil(cat.tools.length / 2) }).map((_, rowIdx) => (
                  <View key={rowIdx} style={{ flexDirection: "row", gap: spacing.md }}>
                    {cat.tools.slice(rowIdx * 2, rowIdx * 2 + 2).map((tool) => (
                      <ToolCard key={tool.id} tool={tool} />
                    ))}
                    {cat.tools.length % 2 !== 0 && rowIdx === Math.ceil(cat.tools.length / 2) - 1 ? (
                      <View style={{ flex: 1 }} />
                    ) : null}
                  </View>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: { fontSize: 28, fontWeight: "700", letterSpacing: -0.5, marginTop: 2 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: spacing.screen,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radii.button,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
});
