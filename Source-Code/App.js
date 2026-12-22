import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { PracticeProvider } from './src/context/PracticeContext';
import { RootNavigator } from './src/navigation/RootNavigator';

/**
 * SkillStreak — Creative Skill Progress Tracking Application
 * Root entry point wrapping navigation with SafeArea, Auth, and Practice providers.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PracticeProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </PracticeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
