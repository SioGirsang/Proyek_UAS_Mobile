import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import DashboardScreen from '../screens/DashboardScreen';
import KhsScreen from '../screens/KhsScreen';
import KrsDetailScreen from '../screens/KrsDetailScreen';
import KrsFormScreen from '../screens/KrsFormScreen';
import KrsListScreen from '../screens/KrsListScreen';
import MahasiswaDetailScreen from '../screens/MahasiswaDetailScreen';
import MahasiswaFormScreen from '../screens/MahasiswaFormScreen';
import MahasiswaListScreen from '../screens/MahasiswaListScreen';
import MatakuliahDetailScreen from '../screens/MatakuliahDetailScreen';
import MatakuliahFormScreen from '../screens/MatakuliahFormScreen';
import MatakuliahListScreen from '../screens/MatakuliahListScreen';
import PengaturanScreen from '../screens/PengaturanScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const stackOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: colors.bg },
  animation: 'slide_from_right',
};

function BerandaStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
    </Stack.Navigator>
  );
}

function MahasiswaStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="MahasiswaList" component={MahasiswaListScreen} />
      <Stack.Screen name="MahasiswaDetail" component={MahasiswaDetailScreen} />
      <Stack.Screen name="MahasiswaForm" component={MahasiswaFormScreen} />
      <Stack.Screen name="Khs" component={KhsScreen} />
    </Stack.Navigator>
  );
}

function MatakuliahStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="MatakuliahList" component={MatakuliahListScreen} />
      <Stack.Screen name="MatakuliahDetail" component={MatakuliahDetailScreen} />
      <Stack.Screen name="MatakuliahForm" component={MatakuliahFormScreen} />
    </Stack.Navigator>
  );
}

function KrsStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="KrsList" component={KrsListScreen} />
      <Stack.Screen name="KrsForm" component={KrsFormScreen} />
    </Stack.Navigator>
  );
}

function AdminKrsStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="KrsList" component={KrsListScreen} />
      <Stack.Screen name="KrsDetail" component={KrsDetailScreen} />
    </Stack.Navigator>
  );
}

function KhsStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="KhsUtama" component={KhsScreen} />
    </Stack.Navigator>
  );
}

function ProfilStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="ProfilUtama" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

function AdminProfilStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="ProfilUtama" component={ProfileScreen} />
      <Stack.Screen name="Pengaturan" component={PengaturanScreen} />
    </Stack.Navigator>
  );
}

const TAB_ICONS = {
  Beranda: { active: 'home', inactive: 'home-outline' },
  Mahasiswa: { active: 'people', inactive: 'people-outline' },
  MataKuliah: { active: 'book', inactive: 'book-outline' },
  KRS: { active: 'document-text', inactive: 'document-text-outline' },
  KHS: { active: 'ribbon', inactive: 'ribbon-outline' },
  Profil: { active: 'person-circle', inactive: 'person-circle-outline' },
};

export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.tealDeep,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.panel,
          borderTopWidth: 0,
          height: 62 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 6,
          shadowColor: colors.shadowDark,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.55,
          shadowRadius: 12,
          elevation: 18,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.1,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = TAB_ICONS[route.name] || TAB_ICONS.Beranda;
          return (
            <Ionicons
              name={focused ? iconSet.active : iconSet.inactive}
              size={focused ? size + 2 : size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Beranda" component={BerandaStack} />
      {isAdmin ? (
        <>
          <Tab.Screen
            name="Mahasiswa"
            component={MahasiswaStack}
            options={{ tabBarLabel: 'Mahasiswa' }}
          />
          <Tab.Screen
            name="MataKuliah"
            component={MatakuliahStack}
            options={{ tabBarLabel: 'Mata Kuliah' }}
          />
          <Tab.Screen name="KRS" component={AdminKrsStack} options={{ tabBarLabel: 'KRS' }} />
          <Tab.Screen
            name="Profil"
            component={AdminProfilStack}
            options={{ tabBarLabel: 'Profil' }}
          />
        </>
      ) : (
        <>
          <Tab.Screen name="KRS" component={KrsStack} options={{ tabBarLabel: 'KRS' }} />
          <Tab.Screen
            name="KHS"
            component={KhsStack}
            options={{ tabBarLabel: 'KHS' }}
          />
          <Tab.Screen
            name="Profil"
            component={ProfilStack}
            options={{ tabBarLabel: 'Profil' }}
          />
        </>
      )}
    </Tab.Navigator>
  );
}
