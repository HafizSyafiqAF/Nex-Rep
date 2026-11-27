import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { motion } from './tokens';

export const easeOut = Easing.bezier(
  motion.easingOut[0],
  motion.easingOut[1],
  motion.easingOut[2],
  motion.easingOut[3],
);

export function fadeIn(value: Animated.Value, duration: number = motion.surfaceEnter) {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    easing: easeOut,
    useNativeDriver: true,
  });
}

export function fadeOut(value: Animated.Value, duration: number = motion.modeSwitch) {
  return Animated.timing(value, {
    toValue: 0,
    duration,
    easing: easeOut,
    useNativeDriver: true,
  });
}

export function slideUp(value: Animated.Value, duration: number = motion.surfaceEnter) {
  return Animated.timing(value, {
    toValue: 0,
    duration,
    easing: easeOut,
    useNativeDriver: true,
  });
}

export function slideDown(
  value: Animated.Value,
  toValue = 360,
  duration: number = motion.surfaceEnter,
) {
  return Animated.timing(value, {
    toValue,
    duration,
    easing: easeOut,
    useNativeDriver: true,
  });
}

/** 1-line hook: fade-in style on mount using design tokens. */
export function useFadeIn(duration: number = motion.surfaceEnter) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = fadeIn(opacity, duration);
    anim.start();
    return () => anim.stop();
  }, [opacity, duration]);
  return { opacity };
}

/** 1-line hook: fade + subtle slide-up style on mount. */
export function useSlideUp(distance = 16, duration: number = motion.surfaceEnter) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;
  useEffect(() => {
    const anim = Animated.parallel([fadeIn(opacity, duration), slideUp(translateY, duration)]);
    anim.start();
    return () => anim.stop();
  }, [opacity, translateY, duration]);
  return { opacity, transform: [{ translateY }] };
}
