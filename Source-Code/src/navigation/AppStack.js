import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { theme } from '../theme/theme';
import { HomeScreen } from '../screens/HomeScreen';
import { PracticeListScreen } from '../screens/PracticeListScreen';
import { AddSessionScreen } from '../screens/AddSessionScreen';
import { ProgressTimelineScreen } from '../screens/ProgressTimelineScreen';
import { SessionDetailScreen } from '../screens/SessionDetailScreen';
import { SelfReviewScreen } from '../screens/SelfReviewScreen';
import { CompareProgressScreen } from '../screens/CompareProgressScreen';
import { MySkillsScreen } from '../screens/MySkillsScreen';

const Stack = createNativeStackNavigator();

/**
 * AppStack (Prompts 8, 9, 12, 20, 23)
 * Contains all authenticated SkillStreak screens.
 */
export function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.background,
        },
        headerShadowVisible: false,
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontWeight: theme.fontWeight.bold,
          fontSize: theme.fontSize.lg,
        },
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PracticeList"
        component={PracticeListScreen}
        options={{ title: 'My Practice Sessions' }}
      />
      <Stack.Screen
        name="AddSession"
        component={AddSessionScreen}
        options={({ route }) => ({
          title: route?.params?.sessionId ? 'Edit Practice Session' : 'Add Practice Session',
        })}
      />
      <Stack.Screen
        name="ProgressTimeline"
        component={ProgressTimelineScreen}
        options={{ title: 'My Progress Timeline' }}
      />
      <Stack.Screen
        name="SessionDetail"
        component={SessionDetailScreen}
        options={{ title: 'Session Details' }}
      />
      <Stack.Screen
        name="SelfReview"
        component={SelfReviewScreen}
        options={{ title: 'Self-Review' }}
      />
      <Stack.Screen
        name="CompareProgress"
        component={CompareProgressScreen}
        options={{ title: 'Compare My Work' }}
      />
      <Stack.Screen
        name="MySkills"
        component={MySkillsScreen}
        options={{ title: 'My Creative Skills' }}
      />
    </Stack.Navigator>
  );
}

export default AppStack;
