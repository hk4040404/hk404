import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { haptics } from "@/src/lib/haptics";
import { HistoryEntry, historyStore } from "@/src/lib/history";
import { TOOL_BY_ID } from "@/src/lib/tools";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

function formatDate(ts: number) {
  const d = new Date(ts);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryScreen() {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<HistoryEntry[]>([]);

  const load = useCallback(async () => {
    const list = await historyStore.list();
    setItems(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const handleDelete = async (id: string) => {
    haptics.medium();
    await historyStore.remove(id);
    load();
  };

  const handleStar = async (id: string) => {
    haptics.light();
    await historyStore.toggleStar(id);
    load();
  };

  const handleClear = () => {
    if (items.length === 0) return;
    Alert.alert("Clear all history?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          await historyStore.clear();
          load();
        },
      },
    ]);
  };

  const handleExport = async () => {
    if (items.length === 0) return;
    haptics.light();
    const csv = await historyStore.toCsv();
    const uri = `${FileSystem.cacheDirectory}toolkit-history-${Date.now()}.csv`;
    await FileSystem.writeAsStringAsync(uri, csv);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: "text/csv", dialogTitle: "Export history" });
    } else {
      Alert.alert("Saved", `History saved to ${uri}`);
    }
  };

  const renderItem = ({ item }: { item: HistoryEntry }) => {
    const tool = TOOL_BY_ID[item.tool];
    return (
      <View
        testID={`history-entry-${item.id}`}
        style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <View style={[styles.rowIcon, { backgroundColor: `${tool?.color ?? palette.accentBlue}22` }]}>
          <Ionicons name={(tool?.icon as never) ?? "ellipsis-horizontal"} size={18} color={tool?.color ?? palette.accentBlue} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.h3CardTitle, { color: palette.textPrimary }]}>{tool?.title ?? item.tool}</Text>
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]} numberOfLines={1}>
            {item.value}
            {item.unit ? ` ${item.unit}` : ""} · {formatDate(item.timestamp)}
          </Text>
          {item.note ? (
            <Text style={[typography.caption, { color: palette.textTertiary, marginTop: 2 }]} numberOfLines={1}>
              {item.note}
            </Text>
          ) : null}
        </View>
        <Pressable onPress={() => handleStar(item.id)} hitSlop={8} testID={`history-star-${item.id}`}>
          <Ionicons
            name={item.starred ? "star" : "star-outline"}
            size={20}
            color={item.starred ? palette.accentYellow : palette.textSecondary}
          />
        </Pressable>
        <Pressable onPress={() => handleDelete(item.id)} hitSlop={8} style={{ marginLeft: 12 }} testID={`history-delete-${item.id}`}>
          <Ionicons name="trash-outline" size={20} color={palette.textSecondary} />
        </Pressable>
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]} testID="history-screen">
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>History</Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <Pressable
            testID="history-export-btn"
            onPress={handleExport}
            disabled={items.length === 0}
            style={({ pressed }) => [
              styles.headerBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                opacity: items.length === 0 ? 0.4 : pressed ? 0.6 : 1,
              },
            ]}
            hitSlop={8}
          >
            <Ionicons name="share-outline" size={18} color={palette.textPrimary} />
          </Pressable>
          <Pressable
            testID="history-clear-btn"
            onPress={handleClear}
            disabled={items.length === 0}
            style={({ pressed }) => [
              styles.headerBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                opacity: items.length === 0 ? 0.4 : pressed ? 0.6 : 1,
              },
            ]}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={18} color={palette.accentRed} />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: spacing.screen, paddingBottom: 120, gap: spacing.sm }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="time-outline" size={48} color={palette.textTertiary} />
            <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.md }]}>
              No measurements saved yet
            </Text>
            <Text style={[typography.caption, { color: palette.textTertiary, marginTop: 4 }]}>
              Use a tool and tap save to capture readings
            </Text>
          </View>
        }
      />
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
    paddingVertical: spacing.md,
  },
  title: { fontSize: 28, fontWeight: "700", letterSpacing: -0.5 },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radii.button,
    borderWidth: 1,
    gap: 12,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: { paddingTop: 80, alignItems: "center" },
});
