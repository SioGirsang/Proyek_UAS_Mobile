import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import PickerModal from '../components/PickerModal';
import ScreenHeader from '../components/ScreenHeader';
import SearchBar from '../components/SearchBar';
import StateView from '../components/StateView';
import { getMahasiswaList } from '../api/mahasiswa';
import { PROGRAM_STUDI } from '../config';
import { colors, fontSize, radius, spacing } from '../theme';

function initialsOf(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function MahasiswaListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [prodi, setProdi] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef(0);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(
    async (mode = 'focus') => {
      const requestId = ++requestRef.current;
      if (mode === 'refresh') {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setBusy(true);
      setError('');

      try {
        const result = await getMahasiswaList({
          q: debouncedSearch,
          program_studi: prodi,
        });
        if (requestId !== requestRef.current) {
          return;
        }
        setItems(Array.isArray(result.data) ? result.data : []);
        hasLoadedRef.current = true;
      } catch (err) {
        if (requestId !== requestRef.current) {
          return;
        }
        setError(err.message || 'Tidak dapat terhubung ke server');
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
          setRefreshing(false);
          setBusy(false);
        }
      }
    },
    [debouncedSearch, prodi]
  );

  useFocusEffect(
    useCallback(() => {
      load('focus');
      return () => {
        requestRef.current += 1;
      };
    }, [load])
  );

  const filterActive = debouncedSearch !== '' || prodi !== '';
  const pickerOptions = [
    { label: 'Semua Program Studi', value: '', subtitle: 'Tampilkan seluruh mahasiswa' },
    ...PROGRAM_STUDI.map((item) => ({ label: item, value: item })),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerArea}>
        <ScreenHeader
          eyebrow="Data Akademik"
          title="Mahasiswa"
          actionIcon="add"
          actionLabel="Tambah mahasiswa"
          onAction={() => navigation.navigate('MahasiswaForm', { mode: 'create' })}
        />
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Cari NIM atau nama..."
          loading={busy && !refreshing}
        />
        <View style={styles.filterRow}>
          <Pressable
            onPress={() => setPickerVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Filter program studi"
            style={({ pressed }) => [
              styles.filterChip,
              prodi ? styles.filterChipActive : null,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="funnel-outline"
              size={14}
              color={prodi ? colors.tealDeep : colors.muted}
            />
            <Text style={[styles.filterText, prodi && styles.filterTextActive]}>
              {prodi || 'Semua Program Studi'}
            </Text>
            <Ionicons
              name="chevron-down"
              size={14}
              color={prodi ? colors.tealDeep : colors.muted}
            />
          </Pressable>
          {prodi ? (
            <Pressable onPress={() => setProdi('')} hitSlop={8}>
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {loading ? (
        <StateView loading />
      ) : error ? (
        <StateView error={error} onRetry={() => load('focus')} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.nim}
          contentContainerStyle={[
            styles.listContent,
            items.length === 0 && styles.listContentEmpty,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load('refresh')}
              tintColor={colors.tealDeep}
              colors={[colors.tealDeep]}
              progressBackgroundColor={colors.panel}
            />
          }
          ListEmptyComponent={
            <StateView
              empty
              emptyTitle={filterActive ? 'Mahasiswa tidak ditemukan' : 'Belum ada data mahasiswa'}
              emptyText={
                filterActive
                  ? 'Coba kata kunci atau program studi lain.'
                  : 'Tambahkan data mahasiswa pertama Anda.'
              }
            />
          }
          renderItem={({ item }) => (
            <Card
              style={styles.item}
              onPress={() => navigation.navigate('MahasiswaDetail', { nim: item.nim })}
              accessibilityLabel={`Detail ${item.nama}`}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initialsOf(item.nama)}</Text>
              </View>
              <View style={styles.itemBody}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.nama}
                </Text>
                <Text style={styles.itemNim}>{item.nim} · Kelas {item.kelas}</Text>
                <View style={styles.prodiRow}>
                  <Ionicons name="school-outline" size={12} color={colors.muted} />
                  <Text style={styles.itemProdi} numberOfLines={1}>
                    {item.program_studi}
                  </Text>
                </View>
              </View>
              <View style={styles.itemStats}>
                <View style={styles.mkChip}>
                  <Text style={styles.mkChipText}>{item.jumlah_krs} KRS</Text>
                </View>
                <Text style={styles.sksText}>{item.total_sks} SKS</Text>
              </View>
            </Card>
          )}
        />
      )}

      <PickerModal
        visible={pickerVisible}
        title="Filter Program Studi"
        options={pickerOptions}
        value={prodi}
        onChange={setProdi}
        onClose={() => setPickerVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  headerArea: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    flexShrink: 1,
  },
  filterChipActive: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.teal,
  },
  filterText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.muted,
    flexShrink: 1,
  },
  filterTextActive: {
    color: colors.tealDeep,
  },
  resetText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  pressed: {
    opacity: 0.8,
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md + 2,
    marginBottom: spacing.md - 2,
    borderRadius: radius.lg + 2,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  itemBody: {
    flex: 1,
  },
  itemName: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.ink,
  },
  itemNim: {
    fontSize: fontSize.sm + 1,
    color: colors.muted,
    marginTop: 2,
    fontWeight: '600',
  },
  prodiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  itemProdi: {
    fontSize: fontSize.sm,
    color: colors.muted,
    flexShrink: 1,
  },
  itemStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  mkChip: {
    backgroundColor: colors.tealSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  mkChipText: {
    fontSize: fontSize.xs - 1,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  sksText: {
    fontSize: fontSize.xs - 1,
    fontWeight: '600',
    color: colors.muted,
  },
});