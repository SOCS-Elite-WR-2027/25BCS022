import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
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
import { usePractice } from '../context/PracticeContext';
import { formatSessionDate, sortSessionsByDate } from '../utils/progressUtils';
import { AppTextInput } from '../components/AppTextInput';
import { AppButton } from '../components/AppButton';
import { EmptyState } from '../components/EmptyState';

function hasCompletedReview(session) {
  const r = session?.selfReview;
  return Boolean(r && (r.improved || r.difficult || r.happyWith || r.nextTime));
}

/**
 * SelfReviewScreen (Prompt 23)
 * Short reflection form tied to a specific practice session:
 * - What did I improve today?
 * - What was difficult during this session?
 * - What am I happy with about my work?
 * - What would I like to do better next time?
 */
export function SelfReviewScreen({ navigation, route }) {
  const { sessions, saveSelfReview } = usePractice();
  const sortedSessions = useMemo(
    () => sortSessionsByDate(sessions, 'desc'),
    [sessions]
  );

  const initialId = route?.params?.sessionId || sortedSessions[0]?.id || null;
  const [selectedId, setSelectedId] = useState(initialId);

  const selectedSession = useMemo(
    () => sortedSessions.find((item) => item.id === selectedId) || sortedSessions[0] || null,
    [sortedSessions, selectedId]
  );

  const [improved, setImproved] = useState('');
  const [difficult, setDifficult] = useState('');
  const [happyWith, setHappyWith] = useState('');
  const [nextTime, setNextTime] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!selectedSession) return;
    const review = selectedSession.selfReview || {};
    setImproved(review.improved || '');
    setDifficult(review.difficult || '');
    setHappyWith(review.happyWith || '');
    setNextTime(review.nextTime || '');
    setSavedNotice(false);
  }, [selectedSession?.id]);

  if (sortedSessions.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState
          emoji="📝"
          title="No sessions to review yet"
          description="Record a practice session first, then come back here to reflect on what improved and what felt challenging."
          actionLabel="Add Practice Session"
          onAction={() => navigation.navigate('AddSession')}
        />
      </SafeAreaView>
    );
  }

  const handleSaveReview = () => {
    if (!selectedSession) return;
    saveSelfReview(selectedSession.id, {
      improved: improved.trim(),
      difficult: difficult.trim(),
      happyWith: happyWith.trim(),
      nextTime: nextTime.trim(),
    });
    setSavedNotice(true);
    Alert.alert('Self-Review Saved', `Your reflection was saved with "${selectedSession.sessionTitle}".`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.selectorLabel}>Choose a Practice Session</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.selectorRow}
          >
            {sortedSessions.map((item) => {
              const isSelected = selectedSession?.id === item.id;
              const reviewed = hasCompletedReview(item);
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setSelectedId(item.id)}
                  style={[
                    styles.sessionPill,
                    isSelected && styles.sessionPillSelected,
                  ]}
                >
                  <View style={styles.pillTopRow}>
                    <Text
                      style={[
                        styles.pillSkill,
                        isSelected && styles.pillTextSelected,
                      ]}
                    >
                      {item.skillName}
                    </Text>
                    {reviewed ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={isSelected ? theme.colors.white : theme.colors.success}
                      />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.pillTitle,
                      isSelected && styles.pillTextSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {item.sessionTitle}
                  </Text>
                  <Text
                    style={[
                      styles.pillDate,
                      isSelected && styles.pillDateSelected,
                    ]}
                  >
                    {formatSessionDate(item.sessionDate)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Reflection Questions</Text>
            <Text style={styles.cardSubtitle}>
              Reflecting on: {selectedSession?.sessionTitle}
            </Text>

            <AppTextInput
              label="What did I improve today?"
              value={improved}
              onChangeText={(text) => {
                setImproved(text);
                setSavedNotice(false);
              }}
              placeholder="Notice even small wins in timing, tone, form, or confidence..."
              multiline
              numberOfLines={3}
            />

            <AppTextInput
              label="What was difficult during this session?"
              value={difficult}
              onChangeText={(text) => {
                setDifficult(text);
                setSavedNotice(false);
              }}
              placeholder="What felt tricky or needed extra focus?"
              multiline
              numberOfLines={3}
            />

            <AppTextInput
              label="What am I happy with about my work?"
              value={happyWith}
              onChangeText={(text) => {
                setHappyWith(text);
                setSavedNotice(false);
              }}
              placeholder="Highlight a moment or detail you feel proud of..."
              multiline
              numberOfLines={3}
            />

            <AppTextInput
              label="What would I like to do better next time?"
              value={nextTime}
              onChangeText={(text) => {
                setNextTime(text);
                setSavedNotice(false);
              }}
              placeholder="Write one personal observation for your next practice..."
              multiline
              numberOfLines={3}
            />

            {savedNotice ? (
              <View style={styles.savedBanner}>
                <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} />
                <Text style={styles.savedBannerText}>Saved with this session!</Text>
              </View>
            ) : null}

            <AppButton
              title="Save Self-Review"
              icon="save-outline"
              onPress={handleSaveReview}
            />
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
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  selectorLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  selectorRow: {
    paddingBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sessionPill: {
    width: 175,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
  },
  sessionPillSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  pillTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pillSkill: {
    fontSize: 11,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
    textTransform: 'uppercase',
  },
  pillTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: 3,
  },
  pillDate: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
  },
  pillTextSelected: {
    color: theme.colors.white,
  },
  pillDateSelected: {
    color: 'rgba(255,255,255,0.82)',
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  cardTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  cardSubtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
    marginBottom: theme.spacing.lg,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs + 2,
    backgroundColor: theme.colors.successLight,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
  },
  savedBannerText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.success,
    fontWeight: theme.fontWeight.bold,
  },
});

export default SelfReviewScreen;
