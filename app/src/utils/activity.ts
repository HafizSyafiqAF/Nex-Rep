import { ClientActivity } from '@/types';
import { colors } from '@/theme/tokens';

export const ACTIVITY_META: Record<ClientActivity, { label: string; color: string }> = {
  just_updated: { label: 'Just updated', color: colors.success },
  idle: { label: 'Idle', color: colors.outline },
  needs_attention: { label: 'Needs attention', color: colors.warning },
};
