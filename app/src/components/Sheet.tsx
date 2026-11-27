import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { slideDown, slideUp } from '@/theme/motion';
import { colors, motion, radius, space } from '@/theme/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  style?: ViewStyle;
};

const HIDDEN_OFFSET = Math.max(Dimensions.get('window').height, 640);

export function Sheet({ visible, onClose, title, subtitle, children, style }: Props) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const backdrop = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(HIDDEN_OFFSET)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    animRef.current?.stop();
    const exit = Animated.parallel([
      Animated.timing(backdrop, {
        toValue: 0,
        duration: motion.surfaceEnter,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      slideDown(translateY, HIDDEN_OFFSET, motion.surfaceEnter),
    ]);
    animRef.current = exit;
    exit.start(({ finished }) => {
      if (finished) setMounted(false);
    });
    return () => exit.stop();
  }, [visible, mounted, backdrop, translateY]);

  useEffect(() => {
    if (!visible || !mounted) return;
    animRef.current?.stop();
    backdrop.setValue(0);
    translateY.setValue(HIDDEN_OFFSET);

    let raf2 = 0;
    // Tunggu 2 frame agar UIModal iOS terpasang di opacity 0 sebelum fade dimulai.
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const enter = Animated.parallel([
          Animated.timing(backdrop, {
            toValue: 1,
            duration: motion.surfaceEnter,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          slideUp(translateY, motion.surfaceEnter),
        ]);
        animRef.current = enter;
        enter.start();
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [visible, mounted, backdrop, translateY]);

  if (!mounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.modalRoot}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: backdrop }]}
        />
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable style={styles.dismissArea} onPress={onClose} accessibilityLabel="Tutup panel" />
          <Animated.View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, space.lg) + space.sm, transform: [{ translateY }] },
              style,
            ]}
          >
            <View style={styles.handle} />
            {title ? (
              <View style={{ marginBottom: space.lg, gap: 4 }}>
                <AppText variant="headlineMd">{title}</AppText>
                {subtitle ? (
                  <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
                    {subtitle}
                  </AppText>
                ) : null}
              </View>
            ) : null}
            {children}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: { flex: 1 },
  fill: { flex: 1, justifyContent: 'flex-end' },
  dismissArea: { flex: 1 },
  backdrop: { backgroundColor: 'rgba(0,0,0,0.68)' },
  sheet: {
    backgroundColor: colors.surface1,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    maxHeight: '88%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.outline,
    alignSelf: 'center',
    marginBottom: space.md,
  },
});
