import React, { useState } from 'react';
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
import { validateLoginForm } from '../utils/validation';

export default function LoginScreen({
  navigation,
  onBack,
  onLoginSuccess,
  onForgotPassword,
  onRegister,
}) {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setAuthError(null);
    const { errors: nextErrors, isValid } = validateLoginForm({
      identifier,
      password,
    });
    setErrors(nextErrors);

    if (!isValid) return;

    setSubmitting(true);
    const result = await login({ identifier, password });
    setSubmitting(false);

    if (!result.success) {
      setAuthError(result.error);
      return;
    }

    if (onLoginSuccess) {
      onLoginSuccess(result.user);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation) {
      navigation.goBack();
    }
  };

  const handleRegister = () => {
    if (onRegister) {
      onRegister();
    } else if (navigation) {
      navigation.navigate('Register');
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
            {onBack || navigation ? (
              <Pressable
                onPress={handleBack}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Go back to Welcome screen"
                style={styles.backButton}
              >
                <Text style={styles.backText}>← Back</Text>
              </Pressable>
            ) : null}

            <View style={styles.header}>
              <Text style={styles.title}>Welcome Back!</Text>
              <Text style={styles.subtitle}>
                Log in to continue your coding adventure
              </Text>
            </View>

            <View style={styles.card}>
              {authError ? (
                <View style={styles.authErrorBanner}>
                  <Text style={styles.authErrorText}>{authError}</Text>
                </View>
              ) : null}

              <AppTextInput
                label="Email or Username"
                value={identifier}
                onChangeText={(text) => {
                  setIdentifier(text);
                  if (errors.identifier) {
                    setErrors((prev) => ({ ...prev, identifier: null }));
                  }
                }}
                placeholder="coder123 or you@example.com"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="next"
                error={errors.identifier}
              />

              <AppTextInput
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: null }));
                  }
                }}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                error={errors.password}
                rightIcon={
                  <Text style={styles.toggleIcon}>
                    {showPassword ? '🙈' : '👁️'}
                  </Text>
                }
                onRightIconPress={() => setShowPassword((prev) => !prev)}
                rightIconAccessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
              />

              <Pressable
                onPress={onForgotPassword}
                hitSlop={8}
                accessibilityRole="button"
                style={styles.forgotLink}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>

              <AppButton
                title={submitting ? 'Logging in...' : 'Login'}
                variant="primary"
                disabled={submitting}
                onPress={handleLogin}
                style={styles.loginButton}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>New here? </Text>
              <Pressable
                onPress={handleRegister}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.registerLink}>Register</Text>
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
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.cardPurple,
  },
  backText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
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
  toggleIcon: {
    fontSize: theme.fontSizes.lg,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginBottom: theme.spacing.lg,
  },
  forgotText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.secondaryDark,
  },
  loginButton: {
    width: '100%',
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
  registerLink: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
});
