import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import theme from '../theme/theme';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [pastelTheme, setPastelTheme] = useState(true);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Settings</Text>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Preferences</Text>

            <View style={styles.row}>
              <Text style={styles.label}>🔊 Sound Effects</Text>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ true: theme.colors.primary }}
              />
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>🎵 Background Music</Text>
              <Switch
                value={musicEnabled}
                onValueChange={setMusicEnabled}
                trackColor={{ true: theme.colors.primary }}
              />
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>✨ Animations</Text>
              <Switch
                value={animationsEnabled}
                onValueChange={setAnimationsEnabled}
                trackColor={{ true: theme.colors.primary }}
              />
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>🎨 Pastel Theme</Text>
              <Switch
                value={pastelTheme}
                onValueChange={setPastelTheme}
                trackColor={{ true: theme.colors.primary }}
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Account Information</Text>
            <Text style={styles.infoText}>Name: {user?.name || '—'}</Text>
            <Text style={styles.infoText}>
              Username: @{user?.username || '—'}
            </Text>
            <Text style={styles.infoText}>Email: {user?.email || '—'}</Text>
          </View>

          <AppButton
            title="Logout"
            variant="outline"
            onPress={logout}
            style={styles.logoutBtn}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: theme.spacing.lg },
  container: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
  },
  label: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.text,
    fontWeight: theme.fontWeights.semibold,
  },
  infoText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  logoutBtn: {
    marginTop: theme.spacing.sm,
  },
});
