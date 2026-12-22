import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { AppButton } from '../components/AppButton';

/**
 * WelcomeScreen (Prompt 2)
 * Showcases SkillStreak branding, tagline, creative skill illustration emojis,
 * and Login / Register actions.
 */
export function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.brandSection}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>CREATIVE PRACTICE JOURNAL</Text>
          </View>

          <View style={styles.illustrationCluster}>
            <View style={[styles.floatBubble, styles.bubbleTopLeft]}>
              <Text style={styles.bubbleEmoji}>🎸</Text>
            </View>
            <View style={[styles.floatBubble, styles.bubbleTopRight]}>
              <Text style={styles.bubbleEmoji}>📸</Text>
            </View>
            <View style={styles.heroCircle}>
              <Text style={styles.heroEmoji}>🎨</Text>
            </View>
            <View style={[styles.floatBubble, styles.bubbleBottomLeft]}>
              <Text style={styles.bubbleEmoji}>🎤</Text>
            </View>
            <View style={[styles.floatBubble, styles.bubbleBottomRight]}>
              <Text style={styles.bubbleEmoji}>💃</Text>
            </View>
          </View>

          <Text style={styles.appName}>SkillStreak</Text>
          <Text style={styles.tagline}>Practice. Capture. Compare. Grow.</Text>
          <Text style={styles.subtitle}>
            Record your guitar, drawing, photography, singing, or dancing samples
            in a dated timeline and reflect on every session.
          </Text>
        </View>

        <View style={styles.actionsSection}>
          <AppButton
            title="Login"
            onPress={() => navigation.navigate('Login')}
            icon="log-in-outline"
            style={styles.primaryButton}
          />
          <AppButton
            title="Register"
            variant="outline"
            onPress={() => navigation.navigate('Register')}
            icon="person-add-outline"
          />
          <Text style={styles.prototypeNote}>
            Local prototype mode • Your practice journal stays on this device
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xl,
  },
  brandSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.radius.full,
    marginBottom: theme.spacing.xl,
  },
  badgeText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    letterSpacing: 1,
  },
  illustrationCluster: {
    width: 220,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xl,
  },
  heroCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.elevated,
  },
  heroEmoji: {
    fontSize: 52,
  },
  floatBubble: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  bubbleEmoji: {
    fontSize: 26,
  },
  bubbleTopLeft: {
    top: 8,
    left: 12,
    backgroundColor: theme.colors.accentLight,
  },
  bubbleTopRight: {
    top: 12,
    right: 8,
    backgroundColor: theme.colors.secondaryLight,
  },
  bubbleBottomLeft: {
    bottom: 10,
    left: 8,
    backgroundColor: '#FDF2F8',
  },
  bubbleBottomRight: {
    bottom: 8,
    right: 14,
    backgroundColor: theme.colors.favoriteLight,
  },
  appName: {
    fontSize: theme.fontSize.hero,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.text,
    letterSpacing: -0.6,
    marginBottom: theme.spacing.xs,
  },
  tagline: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.mutedText,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 320,
  },
  actionsSection: {
    width: '100%',
    paddingBottom: theme.spacing.sm,
  },
  primaryButton: {
    marginBottom: theme.spacing.md,
  },
  prototypeNote: {
    marginTop: theme.spacing.lg,
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    textAlign: 'center',
  },
});

export default WelcomeScreen;
