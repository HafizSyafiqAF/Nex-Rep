import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { Chip } from './Chip';
import { Sheet } from './Sheet';
import { EXERCISES, MUSCLE_FILTERS } from '@/data/seed';
import { Exercise } from '@/types';
import { colors, fonts, radius, space } from '@/theme/tokens';

export function ExercisePicker({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (exercise: Exercise) => void;
}) {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<string>('All');

  const results = useMemo(() => {
    return EXERCISES.filter((e) => {
      const matchMuscle = muscle === 'All' || e.muscle === muscle;
      const matchQuery = e.name.toLowerCase().includes(query.toLowerCase());
      return matchMuscle && matchQuery;
    });
  }, [query, muscle]);

  return (
    <Sheet visible={visible} onClose={onClose} title="Pilih Gerakan" subtitle={`${EXERCISES.length} gerakan di database`}>
      <View style={{ gap: space.md, flexShrink: 1 }}>
        <View style={styles.search}>
          <Ionicons name="search" size={16} color={colors.onSurfaceMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari gerakan..."
            placeholderTextColor={colors.onSurfaceMuted}
            style={styles.searchInput}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={16} color={colors.onSurfaceMuted} />
            </Pressable>
          ) : null}
        </View>

        <FlatList
          horizontal
          data={MUSCLE_FILTERS as unknown as string[]}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: space.sm }}
          renderItem={({ item }) => (
            <Chip label={item} active={muscle === item} onPress={() => setMuscle(item)} />
          )}
        />

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          style={{ maxHeight: 340 }}
          contentContainerStyle={{ gap: space.sm, paddingBottom: space.md }}
          ListEmptyComponent={
            <AppText variant="bodyMd" color={colors.onSurfaceMuted} center style={{ paddingVertical: space.xl }}>
              Gerakan tidak ditemukan.
            </AppText>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onPick(item);
                setQuery('');
              }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface2 }]}
            >
              <View style={styles.rowIcon}>
                <Ionicons name="barbell-outline" size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <AppText variant="semiBold" size={14}>
                  {item.name}
                </AppText>
                <AppText variant="labelSm" color={colors.onSurfaceMuted}>
                  {item.muscle} · {item.equipment}
                </AppText>
              </View>
              <Ionicons name="add-circle" size={22} color={colors.primary} />
            </Pressable>
          )}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface2,
    borderRadius: radius.base,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: space.md,
    height: 46,
  },
  searchInput: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.md,
    padding: space.md,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
