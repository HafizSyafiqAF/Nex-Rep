import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { colors, radius, space } from '@/theme/tokens';

// Dialog in-app berbasis React state + overlay biasa.
// JANGAN pakai window.alert / window.confirm / Alert.alert:
// - Alert.alert no-op di web (tombol terasa mati, user tap berkali-kali)
// - window.confirm memblokir main thread di tengah touch sequence sehingga
//   react-native-web kehilangan touch aktif -> "Cannot find single active touch"
// Modal sengaja tidak dipakai: di web Modal membuat root baru dan touchstart/
// touchend bisa tercatat di responder berbeda -> error yang sama.
const defer = (fn: () => void) => setTimeout(fn, 0);

/** Jalankan aksi setelah touch sequence selesai (aman untuk unmount/navigasi di web). */
export const afterTouch = (fn: () => void) => defer(fn);

type DialogRequest = {
  title: string;
  message?: string;
  kind: 'notify' | 'confirm';
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void;
};

let emit: ((req: DialogRequest) => void) | null = null;
const pending: DialogRequest[] = [];

function enqueue(req: DialogRequest) {
  if (emit) emit(req);
  else pending.push(req);
}

/** Info satu tombol. */
export function notify(title: string, message?: string) {
  defer(() => enqueue({ title, message, kind: 'notify', confirmLabel: 'OK' }));
}

type ConfirmOptions = {
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
};

/** Konfirmasi dua tombol lintas platform. */
export function confirm(title: string, message: string | undefined, options: ConfirmOptions) {
  defer(() =>
    enqueue({
      title,
      message,
      kind: 'confirm',
      confirmLabel: options.confirmLabel ?? 'OK',
      cancelLabel: options.cancelLabel ?? 'Batal',
      destructive: options.destructive,
      onConfirm: options.onConfirm,
    }),
  );
}

export function DialogHost() {
  const insets = useSafeAreaInsets();
  const [queue, setQueue] = useState<DialogRequest[]>([]);

  useEffect(() => {
    emit = (req) => setQueue((q) => [...q, req]);
    if (pending.length) setQueue((q) => [...q, ...pending.splice(0)]);
    return () => {
      emit = null;
    };
  }, []);

  const current = queue[0] ?? null;
  if (!current) return null;

  // Tutup dialog + jalankan aksi SETELAH touch sequence selesai.
  // Kalau tidak, tombol hilang dari DOM sebelum touchend -> responder error.
  const close = () => {
    defer(() => setQueue((q) => q.slice(1)));
  };

  const handleConfirm = () => {
    const action = current.onConfirm;
    defer(() => {
      setQueue((q) => q.slice(1));
      action?.();
    });
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={current.kind === 'notify' ? close : undefined}
      />
      <View style={[styles.card, { marginBottom: insets.bottom }]}>
        <AppText variant="headlineMd" size={17}>
          {current.title}
        </AppText>
        {current.message ? (
          <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
            {current.message}
          </AppText>
        ) : null}
        <View style={styles.actions}>
          {current.kind === 'confirm' ? (
            <Button
              label={current.cancelLabel ?? 'Batal'}
              variant="secondary"
              onPress={close}
              style={{ flex: 1 }}
            />
          ) : null}
          <Button
            label={current.confirmLabel}
            variant={current.destructive ? 'danger' : 'primary'}
            onPress={handleConfirm}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.page,
    zIndex: 1000,
    elevation: 1000,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: space.lg,
    gap: space.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.sm,
  },
});
