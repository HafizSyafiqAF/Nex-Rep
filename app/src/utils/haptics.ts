import * as Haptics from 'expo-haptics';

export function triggerImpact(enabled: boolean, style: Haptics.ImpactFeedbackStyle) {
  if (enabled) void Haptics.impactAsync(style);
}

export function triggerNotify(enabled: boolean, type: Haptics.NotificationFeedbackType) {
  if (enabled) void Haptics.notificationAsync(type);
}

export function triggerSelection(enabled: boolean) {
  if (enabled) void Haptics.selectionAsync();
}
