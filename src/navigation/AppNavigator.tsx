import React, { useMemo } from 'react';
import { Platform, StyleSheet } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { fontFamilies } from '../constants/theme';
import { usePrayer } from '../context/PrayerContext';
import { AnsweredScreen } from '../screens/AnsweredScreen';
import { MyJarScreen } from '../screens/MyJarScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { TopicsScreen } from '../screens/TopicsScreen';
import type { RootTabParamList } from '../types/prayer';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<
  keyof RootTabParamList,
  { focused: IoniconName; unfocused: IoniconName }
> = {
  MyJar: { focused: 'bookmark', unfocused: 'bookmark-outline' },
  Answered: { focused: 'sparkles', unfocused: 'sparkles-outline' },
  Topics: { focused: 'book', unfocused: 'book-outline' },
  Settings: { focused: 'settings', unfocused: 'settings-outline' },
};

export function AppNavigator() {
  const { theme, isDark } = usePrayer();

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        primary: theme.accent,
        background: theme.background,
        card: theme.tabBar,
        text: theme.textPrimary,
        border: theme.border,
        notification: theme.highlight,
      },
    };
  }, [isDark, theme]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tab.Navigator
        initialRouteName="MyJar"
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor:
            route.name === 'Answered' ? theme.highlight : theme.accent,
          tabBarInactiveTintColor: theme.textTertiary,
          tabBarStyle: {
            backgroundColor: theme.tabBar,
            borderTopColor: theme.border,
            borderTopWidth: StyleSheet.hairlineWidth,
            height: Platform.OS === 'ios' ? 84 : 64,
            paddingTop: 8,
            paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          },
          tabBarLabelStyle: {
            fontFamily: fontFamilies.sans,
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
          tabBarIcon: ({ focused, color, size }) => {
            const pair = TAB_ICONS[route.name];
            return (
              <Ionicons
                name={focused ? pair.focused : pair.unfocused}
                size={size - 1}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen
          name="MyJar"
          component={MyJarScreen}
          options={{ title: 'My Jar' }}
        />
        <Tab.Screen
          name="Answered"
          component={AnsweredScreen}
          options={{ title: 'Answered' }}
        />
        <Tab.Screen
          name="Topics"
          component={TopicsScreen}
          options={{ title: 'Topics' }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Settings' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
