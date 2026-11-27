import { Animated } from 'react-native';
import { fadeIn, fadeOut, slideDown, slideUp } from '@/theme/motion';

describe('motion helpers', () => {
  it('mengembalikan CompositeAnimation dengan start & stop untuk semua helper', () => {
    const v = new Animated.Value(0);
    for (const anim of [fadeIn(v), fadeOut(v), slideUp(v), slideDown(v)]) {
      expect(typeof anim.start).toBe('function');
      expect(typeof anim.stop).toBe('function');
    }
  });
});
