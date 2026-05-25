import * as Haptics from "expo-haptics";

import { storage } from "@/src/utils/storage";

let cached: boolean | null = null;

async function enabled(): Promise<boolean> {
  if (cached !== null) return cached;
  const v = await storage.getItem<boolean>("settings:haptics", true);
  cached = v ?? true;
  return cached;
}

export function invalidateHapticsCache() {
  cached = null;
}

export const haptics = {
  light: async () => {
    if (await enabled()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  },
  medium: async () => {
    if (await enabled()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  },
  heavy: async () => {
    if (await enabled()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
  },
  success: async () => {
    if (await enabled()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  },
  warning: async () => {
    if (await enabled()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
  },
  selection: async () => {
    if (await enabled()) {
      Haptics.selectionAsync().catch(() => {});
    }
  },
};
