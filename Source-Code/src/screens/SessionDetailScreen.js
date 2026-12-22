import React, { useMemo } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getSkillColor, theme } from '../theme/theme';
import { usePractice } from '../context/PracticeContext';
import { formatDuration, formatSessionDate } from '../utils/progressUtils';
import { MediaPreview } from '../components/MediaPreview';
import { AppButton } from '../components/AppButton';
import { EmptyState } from '../components/EmptyState';

/**
 * SessionDetailScreen (Prompts 20 & 23)
 * Full inspection of an individual practice session, media playback,
 * self-review summary, and quick Edit / Compare / Delete / Favourite actions.
 */
export function SessionDetailScreen({ navigation, route }) {
  const { getSessionById, toggleFavorite, deleteSession } = usePractice();
  const sessionId = route?.params?.sessionId;
  const session = useMemo(
    () => (sessionId ? getSessionById(sessionId) : null),
    [sessionId, getSessionById]
  );

  if (!session) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState
          emoji="🔎"
          title="Session not found"
          description="This practice session may have been deleted."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const skillMeta = getSkillColor(session.skillName);
  const review = session.selfReview || {};
  const hasReview = Boolean(
    review.improved || review.difficult || review.happyWith || review.nextTime
  );

  const handleDelete = () => {
    Alert.alert(
      'Delete Practice Session',
      `Are you sure you want to delete "${session.sessionTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteSession(session.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View style={[styles.skillBadge, { backgroundColor: skillMeta.bg }]}>
              <Ionicons name={skillMeta.icon} size={14} color={skillMeta.text} />
              <Text style={[styles.skillBadgeText, { color: skillMeta.text }]}>
                {session.skillName}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => toggleFavorite(session.id)}
              style={styles.favBtn}
              accessibilityRole="button"
              accessibilityLabel={
                session.isFavorite ? 'Remove from favourites' : 'Mark as favourite'
              }
            >
              <Ionicons
                name={session.isFavorite ? 'star' : 'star-outline'}
                size={24}
                color={session.isFavorite ? theme.colors.favorite : theme.colors.mutedText}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>{session.sessionTitle}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color={theme.colors.mutedText} />
              <Text style={styles.metaText}>{formatSessionDate(session.sessionDate)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color={theme.colors.mutedText} />
              <Text style={styles.metaText}>{formatDuration(session.duration)}</Text>
            </View>
          </View>

          <MediaPreview
            mediaType={session.mediaType}
            mediaUri={session.mediaUri}
            mediaFileName={session.mediaFileName}
            mediaFileSize={session.mediaFileSize}
            height={240}
            style={styles.mediaSpacing}
          />

          <Text style={styles.sectionLabel}>Practice Notes</Text>
          <Text style={styles.notesText}>
            {session.notes || 'No notes were recorded for this session.'}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.reviewHeader}>
            <Text style={styles.cardTitle}>Self-Review</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('SelfReview', { sessionId: session.id })
              }
            >
              <Text style={styles.reviewAction}>
                {hasReview ? 'Edit Review' : 'Add Review'}
              </Text>
            </TouchableOpacity>
          </View>

          {hasReview ? (
            <View style={styles.reviewList}>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewQuestion}>What did I improve today?</Text>
                <Text style={styles.reviewAnswer}>{review.improved || '—'}</Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewQuestion}>What was difficult?</Text>
                <Text style={styles.reviewAnswer}>{review.difficult || '—'}</Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewQuestion}>What am I happy with?</Text>
                <Text style={styles.reviewAnswer}>{review.happyWith || '—'}</Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewQuestion}>What to do better next time?</Text>
                <Text style={styles.reviewAnswer}>{review.nextTime || '—'}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.emptyReview}>
              You have not added a self-review for this session yet. Reflecting helps you notice small wins over time.
            </Text>
          )}
        </View>

        <View style={styles.actionsColumn}>
          <AppButton
            title="Edit Session"
            icon="create-outline"
            onPress={() => navigation.navigate('AddSession', { sessionId: session.id })}
            style={styles.actionBtn}
          />
          <AppButton
            title="Compare This Skill"
            variant="secondary"
            icon="git-compare-outline"
            onPress={() =>
              navigation.navigate('CompareProgress', { initialSkill: session.skillName })
            }
            style={styles.actionBtn}
          />
          <AppButton
            title="Delete Session"
            variant="danger"
            icon="trash-outline"
            onPress={handleDelete}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  skillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
  },
  skillBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  favBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  title: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeight.medium,
  },
  mediaSpacing: {
    marginBottom: theme.spacing.lg,
  },
  sectionLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  notesText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  cardTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  reviewAction: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  reviewList: {
    gap: theme.spacing.md,
  },
  reviewItem: {
    backgroundColor: theme.colors.inputBg,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  reviewQuestion: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
    marginBottom: 4,
  },
  reviewAnswer: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    lineHeight: 20,
  },
  emptyReview: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.mutedText,
    lineHeight: 20,
  },
  actionsColumn: {
    gap: theme.spacing.sm + 2,
  },
  actionBtn: {
    marginBottom: 2,
  },
});

export default SessionDetailScreen;
