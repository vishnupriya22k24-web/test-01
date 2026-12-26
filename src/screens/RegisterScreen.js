import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAuth } from '../context/AuthContext';
import theme from '../theme/theme';
import { validateRegisterForm } from '../utils/validation';

export default function RegisterScreen({
  navigation,
  onRegisterSuccess,
  onLogin,
}) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    age: '',
    password: '',
    confirmPassword: '',
  });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { errors, isValid } = useMemo(() => validateRegisterForm(form), [form]);

  const updateField = (field, value) => {
    setAuthError(null);
    setForm((prev) => ({ ...prev, [field]: value }));
    if (!touched[field]) {
      setTouched((prev) => ({ ...prev, [field]: true }));
    }
  };

  const handleRegister = async () => {
    setAuthError(null);
    setTouched({
      name: true,
      username: true,
      email: true,
      age: true,
      password: true,
      confirmPassword: true,
    });

    if (!isValid) return;

    setSubmitting(true);
    const result = await register(form);
    setSubmitting(false);

    if (!result.success) {
      setAuthError(result.error);
      return;
    }

    if (onRegisterSuccess) {
      onRegisterSuccess(result.user);
    }
  };

  const handleGoToLogin = () => {
    if (onLogin) {
      onLogin();
    } else if (navigation) {
      navigation.navigate('Login');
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
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <View style={styles.header}>
              <Text style={styles.title}>Join LittleCoders!</Text>
              <Text style={styles.subtitle}>
                Create your account and start solving coding puzzles
              </Text>
            </View>

            <View style={styles.card}>
              {authError ? (
                <View style={styles.authErrorBanner}>
                  <Text style={styles.authErrorText}>{authError}</Text>
                </View>
              ) : null}

              <AppTextInput
                label="Student Name"
                value={form.name}
                onChangeText={(text) => updateField('name', text)}
                placeholder="e.g. Maya Patel"
                autoCapitalize="words"
                leftIcon={<Text style={styles.fieldIcon}>👤</Text>}
                error={touched.name ? errors.name : null}
              />

              <AppTextInput
                label="Username"
                value={form.username}
                onChangeText={(text) => updateField('username', text)}
                placeholder="e.g. maya_codes"
                autoCapitalize="none"
                autoCorrect={false}
                leftIcon={<Text style={styles.fieldIcon}>🤖</Text>}
                error={touched.username ? errors.username : null}
              />

              <AppTextInput
                label="Email"
                value={form.email}
                onChangeText={(text) => updateField('email', text)}
                placeholder="maya@example.com"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                leftIcon={<Text style={styles.fieldIcon}>✉️</Text>}
                error={touched.email ? errors.email : null}
              />

              <AppTextInput
                label="Age (8–14)"
                value={form.age}
                onChangeText={(text) => updateField('age', text.replace(/[^0-9]/g, ''))}
                placeholder="Enter age (8 to 14)"
                keyboardType="number-pad"
                maxLength={2}
                leftIcon={<Text style={styles.fieldIcon}>🎂</Text>}
                error={touched.age ? errors.age : null}
              />

              <AppTextInput
                label="Password"
                value={form.password}
                onChangeText={(text) => updateField('password', text)}
                placeholder="At least 6 characters"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                leftIcon={<Text style={styles.fieldIcon}>🔒</Text>}
                rightIcon={
                  <Text style={styles.fieldIcon}>
                    {showPassword ? '🙈' : '👁️'}
                  </Text>
                }
                onRightIconPress={() => setShowPassword((prev) => !prev)}
                rightIconAccessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
                error={touched.password ? errors.password : null}
              />

              <AppTextInput
                label="Confirm Password"
                value={form.confirmPassword}
                onChangeText={(text) => updateField('confirmPassword', text)}
                placeholder="Re-enter your password"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                leftIcon={<Text style={styles.fieldIcon}>✅</Text>}
                rightIcon={
                  <Text style={styles.fieldIcon}>
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </Text>
                }
                onRightIconPress={() => setShowConfirmPassword((prev) => !prev)}
                rightIconAccessibilityLabel={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                error={touched.confirmPassword ? errors.confirmPassword : null}
              />

              <AppButton
                title={submitting ? 'Creating Account...' : 'Register'}
                variant="secondary"
                disabled={!isValid || submitting}
                onPress={handleRegister}
                style={styles.registerButton}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Pressable
                onPress={handleGoToLogin}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.loginLink}>Login</Text>
              </Pressable>
            </View>
          </View>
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
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.lg,
  },
  authErrorBanner: {
    backgroundColor: theme.colors.errorLight,
    borderColor: theme.colors.error,
    borderWidth: 1.5,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  authErrorText: {
    color: theme.colors.error,
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    textAlign: 'center',
  },
  fieldIcon: {
    fontSize: theme.fontSizes.md,
  },
  registerButton: {
    width: '100%',
    marginTop: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  footerText: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  loginLink: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
});
