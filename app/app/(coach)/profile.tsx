import React, { useRef, useState } from 'react';
import { Animated, Image, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Chip';
import { Input } from '@/components/Input';
import { Avatar, ProgressBar, SectionHeader } from '@/components/Primitives';
import { PaywallSheet } from '@/components/PaywallSheet';
import { useStore } from '@/store/StoreContext';
import { clientQuota } from '@/store/selectors';
import { fadeOut } from '@/theme/motion';
import { colors, motion, radius, space } from '@/theme/tokens';
import { notify } from '@/utils/dialog';

export default function CoachProfile() {
  const { state, dispatch, logout } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = state.account;
  const quota = clientQuota(state);
  const [paywall, setPaywall] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [title, setTitle] = useState(account?.title ?? '');
  const [bio, setBio] = useState(account?.bio ?? '');
  const [specialties, setSpecialties] = useState<string[]>(account?.specialties ?? []);
  const [newSpecialty, setNewSpecialty] = useState('');
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const switchingRef = useRef(false);

  if (!account) return null;

  const isPro = account.tier === 'pro';

  const mergeSpecialties = (base: string[], raw: string) => {
    const next = [...base];
    for (const part of raw.split(',')) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      if (!next.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
        next.push(cleaned);
      }
    }
    return next;
  };

  const addSpecialty = () => {
    if (!newSpecialty.trim()) return;
    setSpecialties((prev) => mergeSpecialties(prev, newSpecialty));
    setNewSpecialty('');
  };

  const toggleEditBio = () => {
    if (!editingBio) {
      setTitle(account.title);
      setBio(account.bio);
      setSpecialties(account.specialties);
      setNewSpecialty('');
    }
    setEditingBio((v) => !v);
  };

  const switchToTrainee = () => {
    if (switchingRef.current) return;
    switchingRef.current = true;
    fadeOut(screenOpacity, motion.modeSwitch).start(() => {
      dispatch({ type: 'SET_VIEW_AS_TRAINEE', payload: true });
      router.replace('/home');
    });
  };

  const pickLogo = async () => {
    if (!isPro) {
      setPaywall(true);
      return;
    }
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      notify('Izin galeri diperlukan', 'Aktifkan akses foto di pengaturan HP untuk memilih logo watermark.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.3,
      base64: true,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const allowedMime =
      asset.mimeType && /^image\/(png|jpeg|jpg|webp)$/i.test(asset.mimeType)
        ? asset.mimeType.toLowerCase()
        : 'image/jpeg';
    const cleanBase64 = asset.base64 ? asset.base64.replace(/\s+/g, '') : '';
    const uri = cleanBase64 ? `data:${allowedMime};base64,${cleanBase64}` : asset.uri;
    dispatch({ type: 'UPDATE_ACCOUNT', payload: { logoUri: uri } });
    notify('Logo terpasang', 'Watermark akan muncul di header PDF hasil ekspor.');
  };

  return (
    <Animated.View style={[styles.root, { opacity: screenOpacity }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + space.lg,
          paddingBottom: space.section + space.navHeight,
          paddingHorizontal: space.page,
          gap: space.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.identity}>
          <Avatar initials={account.initials} size={68} color={colors.coachAccent} textColor={colors.onPrimary} />
          <View style={{ gap: 3, flex: 1 }}>
            <AppText variant="headlineMd" size={20}>
              {account.name}
            </AppText>
            <AppText variant="labelSm" color={colors.onSurfaceMuted}>
              @{account.username} · ID {account.id.slice(-6).toUpperCase()}
            </AppText>
            <Badge
              label={isPro ? 'PRO COACH' : 'BASIC COACH'}
              color={isPro ? colors.premium : colors.coachAccent}
            />
          </View>
        </View>

        <Card style={{ gap: space.sm }}>
          <View style={styles.between}>
            <AppText variant="semiBold" size={14} color={colors.coachAccent}>
              {account.title}
            </AppText>
            <Pressable
              onPress={toggleEditBio}
              style={styles.editBtn}
              hitSlop={10}
              accessibilityLabel={editingBio ? 'Batal edit profil' : 'Edit bio dan gelar'}
            >
              <Ionicons name={editingBio ? 'close' : 'pencil'} size={14} color={colors.onSurfaceMuted} />
            </Pressable>
          </View>
          {editingBio ? (
            <>
              <Input label="Gelar / sertifikasi" value={title} onChangeText={setTitle} placeholder="cth. S&C Coach, CSCS" />
              <Input
                label="Bio"
                value={bio}
                onChangeText={setBio}
                placeholder="Ceritakan pendekatan latihanmu"
                multiline
                containerStyle={{ marginTop: space.sm }}
                style={{ minHeight: 80, textAlignVertical: 'top', paddingTop: space.md }}
              />
              <View style={{ gap: space.xs, marginTop: space.sm }}>
                <View style={styles.specialtyRow}>
                  <Input
                    label="Kata kunci spesialisasi"
                    value={newSpecialty}
                    onChangeText={setNewSpecialty}
                    placeholder="cth. Strength, Hypertrophy"
                    onSubmitEditing={addSpecialty}
                    returnKeyType="done"
                    containerStyle={{ flex: 1 }}
                  />
                  <Pressable
                    onPress={addSpecialty}
                    style={styles.addTagBtn}
                    accessibilityLabel="Tambah kata kunci spesialisasi"
                  >
                    <Ionicons name="add" size={18} color={colors.onCoachAccent} />
                  </Pressable>
                </View>
                <View style={styles.chips}>
                  {specialties.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => setSpecialties((prev) => prev.filter((item) => item !== s))}
                      style={styles.editChip}
                      hitSlop={6}
                      accessibilityLabel={`Hapus spesialisasi ${s}`}
                    >
                      <AppText variant="semiBold" size={11} color={colors.coachAccent}>
                        {s}
                      </AppText>
                      <Ionicons name="close" size={12} color={colors.coachAccent} />
                    </Pressable>
                  ))}
                </View>
              </View>
              <Button
                label="Simpan Profil"
                size="md"
                variant="coach"
                onPress={() => {
                  const finalSpecialties = mergeSpecialties(specialties, newSpecialty);
                  dispatch({
                    type: 'UPDATE_ACCOUNT',
                    payload: { title: title.trim(), bio: bio.trim(), specialties: finalSpecialties },
                  });
                  setSpecialties(finalSpecialties);
                  setNewSpecialty('');
                  setEditingBio(false);
                  notify('Tersimpan', 'Profil coach diperbarui.');
                }}
                disabled={title.trim().length < 2}
                full
              />
            </>
          ) : (
            <>
              <AppText variant="bodyMd" color={colors.onSurfaceMuted}>
                {account.bio}
              </AppText>
              <View style={styles.chips}>
                {account.specialties.map((s) => (
                  <Badge key={s} label={s} color={colors.coachAccent} bg={colors.coachContainer} />
                ))}
              </View>
            </>
          )}
        </Card>

        <Card style={{ gap: space.md }}>
          <View style={styles.between}>
            <AppText variant="semiBold" size={14}>
              Kode Undangan
            </AppText>
            <Badge label="BAGIKAN" color={colors.success} />
          </View>
          <Pressable
            style={styles.codeRow}
            onPress={async () => {
              await Clipboard.setStringAsync(account.coachCode);
              notify('Kode disalin', `${account.coachCode} sudah ada di clipboard.`);
            }}
            accessibilityLabel={`Salin kode undangan ${account.coachCode}`}
          >
            <AppText variant="monoBold" size={20} color={colors.coachAccent}>
              {account.coachCode}
            </AppText>
            <Ionicons name="copy-outline" size={18} color={colors.onSurfaceMuted} />
          </Pressable>
          <AppText variant="labelSm" color={colors.onSurfaceMuted}>
            Klien memasukkan kode ini di menu My Coach untuk terhubung.
          </AppText>
        </Card>

        <View>
          <SectionHeader title="Kuota Klien" />
          <Card style={{ gap: space.md }}>
            <View style={styles.between}>
              <AppText variant="labelLg">Klien aktif</AppText>
              <AppText variant="monoBold" size={16} color={quota.reached ? colors.warning : colors.coachAccent}>
                {quota.used}/{quota.limit === Infinity ? '∞' : quota.limit}
              </AppText>
            </View>
            <ProgressBar
              value={quota.limit === Infinity ? 100 : (quota.used / quota.limit) * 100}
              color={quota.reached ? colors.warning : colors.coachAccent}
            />
            {!isPro ? (
              <Button label="Upgrade Pro Coach" variant="premium" icon="sparkles" onPress={() => setPaywall(true)} full />
            ) : null}
          </Card>
        </View>

        <View>
          <SectionHeader title="Branding" />
          <Card style={{ gap: space.md }}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="labelLg">Logo Watermark PDF</AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  Logo kustom di laporan klien {isPro ? '' : '(Pro only)'}
                </AppText>
              </View>
              <Switch
                value={Boolean(account.logoUri)}
                onValueChange={(v) => {
                  if (!isPro) {
                    setPaywall(true);
                    return;
                  }
                  if (!v) {
                    dispatch({ type: 'UPDATE_ACCOUNT', payload: { logoUri: null } });
                  } else {
                    void pickLogo();
                  }
                }}
                trackColor={{ true: colors.premium, false: colors.surface2 }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.uploadBox}>
              {account.logoUri ? (
                <Image source={{ uri: account.logoUri }} style={styles.logoPreview} accessibilityLabel="Preview logo watermark" />
              ) : (
                <Ionicons name="image-outline" size={22} color={colors.onSurfaceMuted} />
              )}
              <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                {account.logoUri ? 'Logo watermark terpasang' : 'Belum ada logo diunggah'}
              </AppText>
              <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.xs }}>
                <Button
                  label={account.logoUri ? 'Ganti logo' : 'Upload logo'}
                  variant="secondary"
                  onPress={() => void pickLogo()}
                />
                {account.logoUri ? (
                  <Button
                    label="Hapus"
                    variant="ghost"
                    onPress={() => dispatch({ type: 'UPDATE_ACCOUNT', payload: { logoUri: null } })}
                  />
                ) : null}
              </View>
            </View>
          </Card>
        </View>

        <Pressable onPress={switchToTrainee} accessibilityLabel="Switch to Trainee Mode">
          <Card style={styles.switchModeCard}>
            <View style={styles.switchModeIcon}>
              <Ionicons name="swap-horizontal" size={20} color={colors.coachAccent} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="semiBold" size={14}>
                Switch to Trainee Mode
              </AppText>
              <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                Latihan & catat sesi dengan akun yang sama
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.onSurfaceMuted} />
          </Card>
        </Pressable>

        <Button label="Keluar" variant="ghost" icon="log-out-outline" onPress={logout} full />
      </ScrollView>

      <PaywallSheet
        visible={paywall}
        onClose={() => setPaywall(false)}
        role="coach"
        onUpgrade={() => {
          dispatch({ type: 'SET_TIER', payload: 'pro' });
          setPaywall(false);
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
  identity: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: space.xs },
  specialtyRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  addTagBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.base,
    backgroundColor: colors.coachAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.coachContainer,
    borderWidth: 1,
    borderColor: colors.coachAccent + '55',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editBtn: { padding: 6 },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.coachAccent + '44',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  uploadBox: {
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outline,
    padding: space.lg,
    alignItems: 'center',
    gap: space.xs,
  },
  logoPreview: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  switchModeCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  switchModeIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.coachContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
