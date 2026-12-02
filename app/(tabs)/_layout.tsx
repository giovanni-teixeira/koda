import React from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { Tabs, Redirect } from 'expo-router';
import {
  Home,
  Target,
  Code2,
  Trophy,
  User,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme/useTheme';
import { useAppStore } from '../../src/store/useAppStore';

export default function TabLayout() {
  const { isLoggedIn, user } = useAppStore();
  const { isDark, colors } = useTheme();
  const insets = useSafeAreaInsets();

  // ROUTE GUARD: Rejeita acesso às áreas protegidas se não estiver autenticado
  const userIdentifier = user?.email || user?.phoneNumber || '';
  const hasValidAuth = isLoggedIn && (userIdentifier.includes('@') || userIdentifier.replace(/\D/g, '').length >= 10);
  if (!hasValidAuth) {
    return <Redirect href="/(auth)/login" />;
  }

  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 12 : 20);
  const tabHeight = 62 + bottomInset;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? '#141E1B' : '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: isDark ? '#233831' : '#E1E7E5',
          height: tabHeight,
          paddingBottom: bottomInset,
          paddingTop: 8,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.3 : 0.05,
          shadowRadius: 4,
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 0,
        },
        tabBarActiveTintColor: '#07865E',
        tabBarInactiveTintColor: isDark ? '#7E928A' : '#667386',
        tabBarLabelStyle: {
          fontFamily: 'Nunito-Bold',
          fontSize: 11,
          fontWeight: '700',
          marginTop: 3,
          includeFontPadding: false,
        },
      }}
    >
      {/* 1. Início (Trilhas) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarLabel: ({ focused, color }) => (
            <Text
              style={[
                styles.tabLabel,
                { color: focused ? '#07865E' : (isDark ? '#7E928A' : '#667386') },
                focused && styles.tabLabelActive,
              ]}
            >
              Início
            </Text>
          ),
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.tabPill,
                focused && (isDark ? styles.tabPillActiveDark : styles.tabPillActiveLight),
              ]}
            >
              <Home
                size={22}
                color={focused ? '#07865E' : color}
                strokeWidth={focused ? 2.6 : 2.2}
              />
            </View>
          ),
        }}
      />

      {/* 2. Praticar */}
      <Tabs.Screen
        name="practice"
        options={{
          title: 'Praticar',
          tabBarLabel: ({ focused, color }) => (
            <Text
              style={[
                styles.tabLabel,
                { color: focused ? '#07865E' : (isDark ? '#7E928A' : '#667386') },
                focused && styles.tabLabelActive,
              ]}
            >
              Praticar
            </Text>
          ),
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.tabPill,
                focused && (isDark ? styles.tabPillActiveDark : styles.tabPillActiveLight),
              ]}
            >
              <Target
                size={22}
                color={focused ? '#07865E' : color}
                strokeWidth={focused ? 2.6 : 2.2}
              />
            </View>
          ),
        }}
      />

      {/* 3. Playground & Caderno */}
      <Tabs.Screen
        name="playground"
        options={{
          title: 'Playground',
          tabBarLabel: ({ focused, color }) => (
            <Text
              style={[
                styles.tabLabel,
                { color: focused ? '#07865E' : (isDark ? '#7E928A' : '#667386') },
                focused && styles.tabLabelActive,
              ]}
            >
              Playground
            </Text>
          ),
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.tabPill,
                focused && (isDark ? styles.tabPillActiveDark : styles.tabPillActiveLight),
              ]}
            >
              <Code2
                size={22}
                color={focused ? '#07865E' : color}
                strokeWidth={focused ? 2.6 : 2.2}
              />
            </View>
          ),
        }}
      />

      {/* 4. Ranking */}
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: 'Ranking',
          tabBarLabel: ({ focused, color }) => (
            <Text
              style={[
                styles.tabLabel,
                { color: focused ? '#C98A3D' : (isDark ? '#7E928A' : '#667386') },
                focused && styles.tabLabelActive,
              ]}
            >
              Ranking
            </Text>
          ),
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.tabPill,
                focused && (isDark ? styles.tabPillGoldDark : styles.tabPillGoldLight),
              ]}
            >
              <Trophy
                size={22}
                color={focused ? '#C98A3D' : color}
                strokeWidth={focused ? 2.6 : 2.2}
              />
            </View>
          ),
        }}
      />

      {/* 5. Perfil */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarLabel: ({ focused, color }) => (
            <Text
              style={[
                styles.tabLabel,
                { color: focused ? '#07865E' : (isDark ? '#7E928A' : '#667386') },
                focused && styles.tabLabelActive,
              ]}
            >
              Perfil
            </Text>
          ),
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.tabPill,
                focused && (isDark ? styles.tabPillActiveDark : styles.tabPillActiveLight),
              ]}
            >
              <User
                size={22}
                color={focused ? '#07865E' : color}
                strokeWidth={focused ? 2.6 : 2.2}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabPill: {
    width: 58,
    height: 30,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  tabPillActiveLight: {
    backgroundColor: '#E9F8EF',
  },
  tabPillActiveDark: {
    backgroundColor: 'rgba(7, 134, 94, 0.25)',
  },
  tabPillGoldLight: {
    backgroundColor: '#F4E1C8',
  },
  tabPillGoldDark: {
    backgroundColor: 'rgba(201, 138, 61, 0.25)',
  },
  tabLabel: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
    includeFontPadding: false,
  },
  tabLabelActive: {
    fontFamily: 'Nunito-Black',
    fontWeight: '900',
  },
});
