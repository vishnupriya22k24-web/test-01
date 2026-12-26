import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { getUserDataKey, useAuth } from '../context/AuthContext';
import theme from '../theme/theme';

const GALLERY_KEY = '@littlecoders_gallery';

export default function ProjectsScreen({ navigation }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadProjects = async () => {
      if (!user?.id) return;
      try {
        const raw = await AsyncStorage.getItem(getUserDataKey(user.id));
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          setProjects(parsed.projects || []);
        }
      } catch (err) {
        console.warn('Failed to load projects:', err);
      }
    };
    loadProjects();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const persistProjects = async (nextProjects) => {
    setProjects(nextProjects);
    if (!user?.id) return;
    try {
      const key = getUserDataKey(user.id);
      const raw = await AsyncStorage.getItem(key);
      const data = raw ? JSON.parse(raw) : {};
      await AsyncStorage.setItem(
        key,
        JSON.stringify({ ...data, projects: nextProjects })
      );
    } catch (err) {
      console.warn('Failed to save projects:', err);
    }
  };

  const handleSaveProject = () => {
    if (!title.trim()) return;
    if (editingId) {
      const updated = projects.map((p) =>
        p.id === editingId
          ? { ...p, title: title.trim(), description: description.trim() }
          : p
      );
      persistProjects(updated);
      setEditingId(null);
    } else {
      const newProject = {
        id: `proj_${Date.now()}`,
        title: title.trim(),
        description: description.trim() || 'My LittleCoders project',
        concept: 'Sequential execution',
        levelId: 'level_1',
        blocks: [],
        createdAt: new Date().toISOString(),
      };
      persistProjects([newProject, ...projects]);
    }
    setTitle('');
    setDescription('');
  };

  const handleDelete = (projectId) => {
    Alert.alert(
      'Delete Project',
      'Are you sure you want to delete this project?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            persistProjects(projects.filter((p) => p.id !== projectId)),
        },
      ]
    );
  };

  const handlePublish = async (project) => {
    try {
      const raw = await AsyncStorage.getItem(GALLERY_KEY);
      const gallery = raw ? JSON.parse(raw) : [];
      const entry = {
        id: `pub_${project.id}`,
        username: user?.username || 'coder',
        title: project.title,
        description: project.description,
        concept: project.concept || 'Coding Basics',
        likes: 0,
        likedBy: [],
      };
      await AsyncStorage.setItem(
        GALLERY_KEY,
        JSON.stringify([entry, ...gallery.filter((g) => g.id !== entry.id)])
      );
      Alert.alert('Published!', 'Your project is now in the Class Gallery.');
    } catch (err) {
      console.warn('Failed to publish project:', err);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>My Projects</Text>
          <Text style={styles.subtitle}>
            Create, edit, replay, and share your coding creations!
          </Text>

          <View style={styles.formCard}>
            <AppTextInput
              label={editingId ? 'Edit Project Name' : 'New Project Name'}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Robot Maze Runner"
            />
            <AppTextInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="What does your project do?"
            />
            <AppButton
              title={editingId ? 'Save Changes' : 'Create Project'}
              onPress={handleSaveProject}
              disabled={!title.trim()}
            />
          </View>

          {projects.length === 0 ? (
            <Text style={styles.emptyText}>
              No saved projects yet. Create your first one above!
            </Text>
          ) : (
            projects.map((proj) => (
              <View key={proj.id} style={styles.projectCard}>
                <Text style={styles.projTitle}>{proj.title}</Text>
                <Text style={styles.projDesc}>{proj.description}</Text>

                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('CodingPlayground', {
                        levelId: proj.levelId || 'level_1',
                      })
                    }
                    style={styles.actionPill}
                  >
                    <Text style={styles.actionText}>▶ Open / Replay</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setEditingId(proj.id);
                      setTitle(proj.title);
                      setDescription(proj.description);
                    }}
                    style={styles.actionPill}
                  >
                    <Text style={styles.actionText}>✏️ Edit</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handlePublish(proj)}
                    style={styles.actionPill}
                  >
                    <Text style={styles.actionText}>🌐 Publish</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(proj.id)}
                    style={[styles.actionPill, styles.deletePill]}
                  >
                    <Text style={styles.deleteText}>🗑 Delete</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: theme.spacing.lg },
  container: { width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  formCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    fontStyle: 'italic',
  },
  projectCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  projTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  projDesc: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
    marginBottom: theme.spacing.sm,
  },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionPill: {
    backgroundColor: theme.colors.cardPurple,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.pill,
  },
  actionText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
  },
  deletePill: { backgroundColor: theme.colors.errorLight },
  deleteText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.error,
  },
});
