import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import ScreenHeader from '../components/ScreenHeader';
import SearchBar from '../components/SearchBar';
import StateView from '../components/StateView';
import { getMatakuliahList } from '../api/matakuliah';
import { colors, fontSize, radius, spacing } from '../theme';

export default function MatakuliahListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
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
        const result = await getMatakuliahList({ q: debouncedSearch });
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
    [debouncedSearch]
  );

  useFocusEffect(
    useCallback(() => {
      load('focus');
      return () => {
        requestRef.current += 1;
      };
    }, [load])
  );

  const filterActive = debouncedSearch !== '';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerArea}>
        <ScreenHeader
          eyebrow="Katalog Akademik"
          title="Mata Kuliah"
          actionIcon="add"
          actionLabel="Tambah mata kuliah"
          onAction={() => navigation.navigate('MatakuliahForm', { mode: 'create' })}
        />
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Cari kode atau nama mata kuliah..."
          loading={busy && !refreshing}
        />
      </View>

      {loading ? (
        <StateView loading />
      ) : error ? (
        <StateView error={error} onRetry={() => load('focus')} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id_matakuliah)}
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
              emptyTitle={filterActive ? 'Mata kuliah tidak ditemukan' : 'Belum ada data mata kuliah'}
              emptyText={
                filterActive
                  ? 'Coba kata kunci lain.'
                  : 'Tambahkan mata kuliah pertama Anda.'
              }
            />
          }
          renderItem={({ item }) => (
            <Card
              style={styles.item}
              onPress={() =>
                navigation.navigate('MatakuliahDetail', { id: item.id_matakuliah })
              }
              accessibilityLabel={`Detail ${item.nama_mk}`}
            >
              <View style={styles.iconWrap}>
                <Ionicons name="book-outline" size={21} color={colors.tealDeep} />
              </View>
              <View style={styles.itemBody}>
                <Text style={styles.code}>{item.kode_mk}</Text>
                <Text style={styles.name} numberOfLines={2}>
                  {item.nama_mk}
                </Text>
              </View>
              <View style={styles.sksWrap}>
                <Text style={styles.sksValue}>{item.sks}</Text>
                <Text style={styles.sksLabel}>SKS</Text>
              </View>
            </Card>
          )}
        />
      )}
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
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
  },
  code: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: colors.tealDeep,
  },
  name: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 2,
    lineHeight: 19,
  },
  sksWrap: {
    alignItems: 'center',
    minWidth: 42,
  },
  sksValue: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  sksLabel: {
    fontSize: fontSize.xs - 1,
    fontWeight: '600',
    color: colors.muted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});