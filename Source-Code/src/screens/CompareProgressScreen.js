import React, { useEffect, useMemo, useState } from 'react';
import {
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
import {
  formatDuration,
  formatSessionDate,
  getComparableSkills,
  getDaysBetween,
  normalizeSkillKey,
} from '../utils/progressUtils';
import { FilterChip } from '../components/FilterChip';
import { MediaPreview } from '../components/MediaPreview';
import { EmptyState } from '../components/EmptyState';

/**
 * CompareProgressScreen (Prompt 23)
 * Allows comparing two samples from the SAME creative skill across different dates.
 * - Side-by-side layout for photos.
 * - Switcher + playback controls for audio & video recordings.
 */
export function CompareProgressScreen({ navigation, route }) {
  const { sessions } = usePractice();
  const comparableSkills = useMemo(() => getComparableSkills(sessions), [sessions]);

  const initialSkillParam = route?.params?.initialSkill || '';
  const [selectedSkillKey, setSelectedSkillKey] = useState(() => {
    if (initialSkillParam) {
      const targetKey = normalizeSkillKey(initialSkillParam);
      if (comparableSkills.some((s) => s.key === targetKey)) return targetKey;
    }
    return comparableSkills[0]?.key || '';
  });

  const activeSkillGroup = useMemo(
    () =>
      comparableSkills.find((item) => item.key === selectedSkillKey) ||
      comparableSkills[0] ||
      null,
    [comparableSkills, selectedSkillKey]
  );

  const [earlierId, setEarlierId] = useState(null);
  const [laterId, setLaterId] = useState(null);
  const [activeMediaTab, setActiveMediaTab] = useState('earlier');

  useEffect(() => {
    if (!activeSkillGroup || activeSkillGroup.sessions.length < 2) {
      setEarlierId(null);
      setLaterId(null);
      return;
    }
    const list = activeSkillGroup.sessions;
    setEarlierId(list[0].id);
    setLaterId(list[list.length - 1].id);
    setActiveMediaTab('earlier');
  }, [activeSkillGroup?.key, activeSkillGroup?.sessions.length]);

  if (comparableSkills.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState
          emoji="🔍"
          title="Need two sessions of the same skill"
          description="Record at least two practice sessions for the same creative skill (for example, two Guitar or two Drawing sessions) to compare your progress over time."
          actionLabel="Add Practice Session"
          onAction={() => navigation.navigate('AddSession')}
        />
      </SafeAreaView>
    );
  }

  const skillSessions = activeSkillGroup.sessions;
  const sampleA = skillSessions.find((s) => s.id === earlierId) || skillSessions[0];
  const sampleB =
    skillSessions.find((s) => s.id === laterId && s.id !== sampleA?.id) ||
    skillSessions.find((s) => s.id !== sampleA?.id) ||
    sampleA;

  if (!sampleA || !sampleB) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState
          emoji="🔍"
          title="Comparison unavailable"
          description="The selected samples could not be loaded."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const daysApart = getDaysBetween(sampleA.sessionDate, sampleB.sessionDate);
  const bothPhotos = sampleA.mediaType === 'photo' && sampleB.mediaType === 'photo';
  const sameDate = sampleA.sessionDate === sampleB.sessionDate;
  const activePlaybackSample = activeMediaTab === 'later' ? sampleB : sampleA;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Select Creative Skill</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {comparableSkills.map((group) => (
            <FilterChip
              key={group.key}
              label={group.skillName}
              count={group.sessions.length}
              selected={activeSkillGroup.key === group.key}
              onPress={() => setSelectedSkillKey(group.key)}
            />
          ))}
        </ScrollView>

        <View style={styles.pickerCard}>
          <Text style={styles.pickerTitle}>Sample A (Earlier)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {skillSessions.map((item) => (
              <FilterChip
                key={`a-${item.id}`}
                label={formatSessionDate(item.sessionDate)}
                selected={sampleA?.id === item.id}
                onPress={() => {
                  setEarlierId(item.id);
                  if (item.id === laterId) {
                    const other = skillSessions.find((s) => s.id !== item.id);
                    if (other) setLaterId(other.id);
                  }
                }}
              />
            ))}
          </ScrollView>

          <Text style={[styles.pickerTitle, styles.pickerGap]}>Sample B (Later)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {skillSessions.map((item) => (
              <FilterChip
                key={`b-${item.id}`}
                label={formatSessionDate(item.sessionDate)}
                selected={sampleB?.id === item.id}
                onPress={() => {
                  setLaterId(item.id);
                  if (item.id === earlierId) {
                    const other = skillSessions.find((s) => s.id !== item.id);
                    if (other) setEarlierId(other.id);
                  }
                }}
              />
            ))}
          </ScrollView>

          <View style={styles.gapBanner}>
            <Ionicons name="calendar-outline" size={16} color={theme.colors.primary} />
            <Text style={styles.gapText}>
              {sameDate
                ? 'Both samples are from the same date — pick different dates to compare progress over time.'
                : daysApart !== null
                ? `${daysApart} ${daysApart === 1 ? 'day' : 'days'} between these two ${activeSkillGroup.skillName} samples`
                : 'Comparing two samples from your journal'}
            </Text>
          </View>
        </View>

        {bothPhotos ? (
          <View style={styles.sideBySideRow}>
            <View style={styles.compareColumn}>
              <View style={styles.columnBadge}>
                <Text style={styles.columnBadgeText}>Earlier</Text>
              </View>
              <Text style={styles.columnDate}>{formatSessionDate(sampleA.sessionDate)}</Text>
              <Text style={styles.columnTitle} numberOfLines={2}>
                {sampleA.sessionTitle}
              </Text>
              <MediaPreview
                mediaType={sampleA.mediaType}
                mediaUri={sampleA.mediaUri}
                mediaFileName={sampleA.mediaFileName}
                height={180}
                compact
              />
            </View>

            <View style={styles.compareColumn}>
              <View style={[styles.columnBadge, styles.laterBadge]}>
                <Text style={[styles.columnBadgeText, styles.laterBadgeText]}>Later</Text>
              </View>
              <Text style={styles.columnDate}>{formatSessionDate(sampleB.sessionDate)}</Text>
              <Text style={styles.columnTitle} numberOfLines={2}>
                {sampleB.sessionTitle}
              </Text>
              <MediaPreview
                mediaType={sampleB.mediaType}
                mediaUri={sampleB.mediaUri}
                mediaFileName={sampleB.mediaFileName}
                height={180}
                compact
              />
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Switch Between Samples</Text>
            <View style={styles.switcherRow}>
              <TouchableOpacity
                style={[
                  styles.switchTab,
                  activeMediaTab === 'earlier' && styles.switchTabActive,
                ]}
                onPress={() => setActiveMediaTab('earlier')}
              >
                <Text
                  style={[
                    styles.switchTabLabel,
                    activeMediaTab === 'earlier' && styles.switchTabLabelActive,
                  ]}
                >
                  Sample A • {formatSessionDate(sampleA.sessionDate)}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.switchTab,
                  activeMediaTab === 'later' && styles.switchTabActive,
                ]}
                onPress={() => setActiveMediaTab('later')}
              >
                <Text
                  style={[
                    styles.switchTabLabel,
                    activeMediaTab === 'later' && styles.switchTabLabelActive,
                  ]}
                >
                  Sample B • {formatSessionDate(sampleB.sessionDate)}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.activeSampleTitle}>
              {activePlaybackSample.sessionTitle}
            </Text>
            <Text style={styles.activeSampleDate}>
              {formatSessionDate(activePlaybackSample.sessionDate)} •{' '}
              {formatDuration(activePlaybackSample.duration)}
            </Text>

            <MediaPreview
              mediaType={activePlaybackSample.mediaType}
              mediaUri={activePlaybackSample.mediaUri}
              mediaFileName={activePlaybackSample.mediaFileName}
              mediaFileSize={activePlaybackSample.mediaFileSize}
              height={220}
            />
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notes & Self-Review Comparison</Text>

          <View style={styles.reflectionCompareBlock}>
            <Text style={styles.reflectionTag}>
              Sample A • {formatSessionDate(sampleA.sessionDate)}
            </Text>
            <Text style={styles.reflectionTitle}>{sampleA.sessionTitle}</Text>
            <Text style={styles.reflectionText}>
              {sampleA.notes || 'No notes recorded.'}
            </Text>
            {sampleA.selfReview?.improved ? (
              <Text style={styles.improvedText}>
                Improved: {sampleA.selfReview.improved}
              </Text>
            ) : null}
          </View>

          <View style={styles.divider} />

          <View style={styles.reflectionCompareBlock}>
            <Text style={[styles.reflectionTag, { color: theme.colors.secondary }]}>
              Sample B • {formatSessionDate(sampleB.sessionDate)}
            </Text>
            <Text style={styles.reflectionTitle}>{sampleB.sessionTitle}</Text>
            <Text style={styles.reflectionText}>
              {sampleB.notes || 'No notes recorded.'}
            </Text>
            {sampleB.selfReview?.improved ? (
              <Text style={styles.improvedText}>
                Improved: {sampleB.selfReview.improved}
              </Text>
            ) : null}
          </View>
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
  label: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.mutedText,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: theme.spacing.xs + 2,
  },
  chipsRow: {
    paddingBottom: theme.spacing.sm,
  },
  pickerCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  pickerTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs + 2,
  },
  pickerGap: {
    marginTop: theme.spacing.sm,
  },
  gapBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primaryLight,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.sm,
  },
  gapText: {
    flex: 1,
    fontSize: theme.fontSize.xs,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.semibold,
    lineHeight: 17,
  },
  sideBySideRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm + 2,
    marginBottom: theme.spacing.lg,
  },
  compareColumn: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  columnBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    marginBottom: theme.spacing.xs,
  },
  columnBadgeText: {
    fontSize: 11,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  laterBadge: {
    backgroundColor: theme.colors.secondaryLight,
  },
  laterBadgeText: {
    color: theme.colors.secondary,
  },
  columnDate: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: 2,
  },
  columnTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    minHeight: 36,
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
  cardTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  switcherRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  switchTab: {
    flex: 1,
    backgroundColor: theme.colors.inputBg,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.sm + 2,
    paddingHorizontal: theme.spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  switchTabActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  switchTabLabel: {
    fontSize: 11,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  switchTabLabelActive: {
    color: theme.colors.white,
  },
  activeSampleTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  activeSampleDate: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
    marginBottom: theme.spacing.md,
  },
  reflectionCompareBlock: {
    paddingVertical: theme.spacing.xs,
  },
  reflectionTag: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
    marginBottom: 2,
  },
  reflectionTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: 4,
  },
  reflectionText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 19,
  },
  improvedText: {
    marginTop: 6,
    fontSize: theme.fontSize.xs,
    color: theme.colors.success,
    fontWeight: theme.fontWeight.semibold,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: theme.spacing.md,
  },
});

export default CompareProgressScreen;
