import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/theme';
import { AppButton } from '../components/AppButton';
import { AppTextInput } from '../components/AppTextInput';
import { validateRegisterForm } from '../utils/validation';
import { useAuth } from '../context/AuthContext';

/**
 * RegisterScreen (Prompts 4, 6 & 7)
 * Reuses shared AppTextInput and AppButton with live form validation.
 */
export function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validation = useMemo(
    () => validateRegisterForm({ name, email, password, confirmPassword }),
    [name, email, password, confirmPassword]
  );

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
    if (submitError) setSubmitError('');
  };

  const handleRegister = async () => {
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    setSubmitError('');

    if (!validation.isValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await register({ name, email, password });
      if (!result.success) {
        setSubmitError(result.error || 'Could not create your account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={theme.colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.emoji}>✨</Text>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>
              Start your private SkillStreak journal and watch your skills evolve.
            </Text>
          </View>

          <View style={styles.card}>
            {submitError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={theme.colors.danger} />
                <Text style={styles.errorBannerText}>{submitError}</Text>
              </View>
            ) : null}

            <AppTextInput
              label="Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                markTouched('name');
              }}
              placeholder="Your name"
              leftIcon="person-outline"
              autoCapitalize="words"
              error={touched.name ? validation.errors.name : ''}
            />

            <AppTextInput
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                markTouched('email');
              }}
              placeholder="you@example.com"
              leftIcon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={touched.email ? validation.errors.email : ''}
            />

            <AppTextInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                markTouched('password');
              }}
              placeholder="At least 6 characters"
              leftIcon="lock-closed-outline"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              error={touched.password ? validation.errors.password : ''}
            />

            <AppTextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                markTouched('confirmPassword');
              }}
              placeholder="Re-enter your password"
              leftIcon="shield-checkmark-outline"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              error={touched.confirmPassword ? validation.errors.confirmPassword : ''}
            />

            <AppButton
              title="Register"
              onPress={handleRegister}
              disabled={!validation.isValid}
              loading={isSubmitting}
              style={styles.submitButton}
            />

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                accessibilityRole="button"
              >
                <Text style={styles.footerLink}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.disclaimer}>
            Local prototype only: account details are stored on this device via AsyncStorage.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  emoji: {
    fontSize: 36,
    marginBottom: theme.spacing.sm,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.mutedText,
    lineHeight: 22,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.dangerLight,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    color: theme.colors.danger,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  submitButton: {
    marginTop: theme.spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  footerText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.mutedText,
  },
  footerLink: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  disclaimer: {
    marginTop: theme.spacing.xl,
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    textAlign: 'center',
  },
});

export default RegisterScreen;
