import * as Haptics from 'expo-haptics';
import { triggerImpact, triggerNotify, triggerSelection } from '@/utils/haptics';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

describe('haptics guard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('tidak memanggil Haptics apa pun saat hapticEnabled = false', () => {
    triggerImpact(false, Haptics.ImpactFeedbackStyle.Medium);
    triggerNotify(false, Haptics.NotificationFeedbackType.Success);
    triggerSelection(false);

    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });

  it('memanggil Haptics saat hapticEnabled = true termasuk notifikasi PR', () => {
    triggerImpact(true, Haptics.ImpactFeedbackStyle.Heavy);
    triggerNotify(true, Haptics.NotificationFeedbackType.Success);
    triggerSelection(true);

    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Heavy);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Success);
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  });
});
