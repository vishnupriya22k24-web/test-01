import React, { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import theme from '../theme/theme';

const GALLERY_KEY = '@littlecoders_gallery';

const SAMPLE_GALLERY = [
  {
    id: 'pub_sample_1',
    username: 'alex_coder',
    title: 'Spiral Bot',
    description: 'Uses a Repeat loop to spiral into the center.',
    concept: 'Loops',
    likes: 4,
    likedBy: [],
  },
  {
    id: 'pub_sample_2',
    username: 'sara_dev',
    title: 'Smart Maze',
    description: 'Checks for obstacles before turning right.',
    concept: 'Conditions',
    likes: 6,
    likedBy: [],
  },
];

const CONCEPTS = ['All', 'Sequential execution', 'Loops', 'Conditions', 'Functions'];

export default function GalleryScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState(SAMPLE_GALLERY);
  const [selectedConcept, setSelectedConcept] = useState('All');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadGallery = async () => {
      try {
        const raw = await AsyncStorage.getItem(GALLERY_KEY);
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          if (parsed.length > 0) setItems(parsed);
        }
      } catch (err) {
        console.warn('Failed to load gallery:', err);
      }
    };
    loadGallery();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleLike = async (id) => {
    const userId = user?.id || 'guest';
    const next = items.map((item) => {
      if (item.id !== id) return item;
      const likedBy = item.likedBy || [];
      const alreadyLiked = likedBy.includes(userId);
      return {
        ...item,
        likes: alreadyLiked ? Math.max(0, item.likes - 1) : item.likes + 1,
        likedBy: alreadyLiked
          ? likedBy.filter((u) => u !== userId)
          : [...likedBy, userId],
      };
    });
    setItems(next);
    try {
      await AsyncStorage.setItem(GALLERY_KEY, JSON.stringify(next));
    } catch (err) {
      console.warn('Failed to update gallery likes:', err);
    }
  };

  const filtered =
    selectedConcept === 'All'
      ? items
      : items.filter((i) => i.concept === selectedConcept);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Class Gallery</Text>
          <Text style={styles.subtitle}>
            Explore and like projects shared by fellow LittleCoders!
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterRow}
          >
            {CONCEPTS.map((c) => (
              <Pressable
                key={c}
                onPress={() => setSelectedConcept(c)}
                style={[
                  styles.filterPill,
                  selectedConcept === c && styles.filterPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selectedConcept === c && styles.filterTextActive,
                  ]}
                >
                  {c}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {filtered.map((item) => {
            const isLiked = (item.likedBy || []).includes(user?.id || 'guest');
            const isExpanded = expandedId === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setExpandedId(isExpanded ? null : item.id)}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.username}>@{item.username}</Text>
                  <View style={styles.conceptBadge}>
                    <Text style={styles.conceptText}>{item.concept}</Text>
                  </View>
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDesc}>{item.description}</Text>

                {isExpanded ? (
                  <View style={styles.previewBox}>
                    <Text style={styles.previewText}>
                      🤖 Preview: Robot executes {item.concept} blocks!
                    </Text>
                  </View>
                ) : null}

                <View style={styles.cardFooter}>
                  <Pressable
                    onPress={() => toggleLike(item.id)}
                    style={styles.likeBtn}
                  >
                    <Text style={styles.likeText}>
                      {isLiked ? '❤️' : '🤍'} {item.likes}
                    </Text>
                  </Pressable>
                  <Text style={styles.detailsHint}>
                    {isExpanded ? 'Tap to collapse' : 'Tap for preview'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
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
    marginBottom: theme.spacing.md,
  },
  filterRow: { marginBottom: theme.spacing.md },
  filterPill: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.pill,
    marginRight: theme.spacing.xs,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
  },
  filterPillActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textSecondary,
  },
  filterTextActive: { color: theme.colors.textOnPrimary },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  username: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.secondaryDark,
  },
  conceptBadge: {
    backgroundColor: theme.colors.cardBlue,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.pill,
  },
  conceptText: {
    fontSize: 11,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
  },
  cardTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  cardDesc: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  previewBox: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.cardTurquoise,
    borderRadius: theme.borderRadius.md,
  },
  previewText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  likeBtn: {
    backgroundColor: theme.colors.cardPurple,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.pill,
  },
  likeText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  detailsHint: { fontSize: theme.fontSizes.xs, color: theme.colors.textMuted },
});
