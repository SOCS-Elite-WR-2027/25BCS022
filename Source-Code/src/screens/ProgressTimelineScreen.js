import React, { useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getSkillColor, theme } from '../theme/theme';
import { usePractice } from '../context/PracticeContext';
import {
  filterSessionsByMediaType,
  filterSessionsBySkill,
  formatDuration,
  formatSessionDate,
  getSkillSummaries,
  getWeeklyActivitySeries,
  groupSessionsByMonth,
  groupSessionsByWeek,
} from '../utils/progressUtils';
import { FilterChip } from '../components/FilterChip';
import { MediaPreview } from '../components/MediaPreview';
import { EmptyState } from '../components/EmptyState';

const MEDIA_FILTERS = [
  { key: 'all', label: 'All Media' },
  { key: 'photo', label: 'Photo' },
  { key: 'video', label: 'Video' },
  { key: 'audio', label: 'Audio' },
];

/**
 * ProgressTimelineScreen (Prompts 20 & 23)
 * Displays chronological sessions grouped by Week or Month with visual weekly
 * activity bar chart, skill & media filters, media previews, and tap-to-view details.
 */
export function ProgressTimelineScreen({ navigation }) {
  const { sessions, isRefreshing, refreshSessions } = usePractice();
  const [groupMode, setGroupMode] = useState('week');
  const [skillFilter, setSkillFilter] = useState('All');
  const [mediaFilter, setMediaFilter] = useState('all');

  const skillOptions = useMemo(() => {
    const summaries = getSkillSummaries(sessions);
    return ['All', ...summaries.map((s) => s.skillName)];
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const bySkill = filterSessionsBySkill(sessions, skillFilter);
    return filterSessionsByMediaType(bySkill, mediaFilter);
  }, [sessions, skillFilter, mediaFilter]);

  const weeklySeries = useMemo(
    () => getWeeklyActivitySeries(filteredSessions, 6),
    [filteredSessions]
  );

  const maxWeeklyCount = useMemo(
    () => Math.max(1, ...weeklySeries.map((item) => item.count)),
    [weeklySeries]
  );

  const sections = useMemo(() => {
    const groups =
      groupMode === 'month'
        ? groupSessionsByMonth(filteredSessions)
        : groupSessionsByWeek(filteredSessions);

    return groups.map((group) => ({
      title: group.label,
      count: group.count,
      totalDuration: group.totalDuration,
      data: group.sessions,
    }));
  }, [filteredSessions, groupMode]);

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartTitle}>Weekly Practice Activity</Text>
            <Text style={styles.chartSubtitle}>Sessions completed over the last 6 weeks</Text>
          </View>
          <View style={styles.toggleWrap}>
            <TouchableOpacity
              style={[styles.toggleBtn, groupMode === 'week' && styles.toggleBtnActive]}
              onPress={() => setGroupMode('week')}
            >
              <Text
                style={[styles.toggleText, groupMode === 'week' && styles.toggleTextActive]}
              >
                Week
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, groupMode === 'month' && styles.toggleBtnActive]}
              onPress={() => setGroupMode('month')}
            >
              <Text
                style={[styles.toggleText, groupMode === 'month' && styles.toggleTextActive]}
              >
                Month
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.barsRow}>
          {weeklySeries.map((bucket) => {
            const heightPct = bucket.count > 0 ? Math.max(14, (bucket.count / maxWeeklyCount) * 100) : 6;
            return (
              <View key={bucket.weekStart} style={styles.barColumn}>
                <Text style={styles.barCount}>{bucket.count}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${heightPct}%`,
                        backgroundColor:
                          bucket.count > 0 ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel} numberOfLines={1}>
                  {bucket.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <Text style={styles.filterHeading}>Filter by Skill</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {skillOptions.map((option) => (
          <FilterChip
            key={option}
            label={option}
            selected={skillFilter.toLowerCase() === option.toLowerCase()}
            onPress={() =>
              setSkillFilter((prev) =>
                prev.toLowerCase() === option.toLowerCase() ? 'All' : option
              )
            }
          />
        ))}
      </ScrollView>

      <Text style={styles.filterHeading}>Filter by Media Type</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {MEDIA_FILTERS.map((item) => (
          <FilterChip
            key={item.key}
            label={item.label}
            selected={mediaFilter === item.key}
            onPress={() =>
              setMediaFilter((prev) => (prev === item.key ? 'all' : item.key))
            }
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshSessions}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionMeta}>
              {section.count} {section.count === 1 ? 'session' : 'sessions'} •{' '}
              {formatDuration(section.totalDuration)}
            </Text>
          </View>
        )}
        renderItem={({ item }) => {
          const skillMeta = getSkillColor(item.skillName);
          return (
            <TouchableOpacity
              style={styles.timelineRow}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('SessionDetail', { sessionId: item.id })}
            >
              <View style={styles.rail}>
                <View style={[styles.dot, { backgroundColor: skillMeta.text }]} />
                <View style={styles.line} />
              </View>

              <View style={styles.itemCard}>
                <View style={styles.itemTop}>
                  <View style={[styles.skillBadge, { backgroundColor: skillMeta.bg }]}>
                    <Text style={[styles.skillBadgeText, { color: skillMeta.text }]}>
                      {item.skillName}
                    </Text>
                  </View>
                  <Text style={styles.dateLabel}>{formatSessionDate(item.sessionDate)}</Text>
                </View>

                <Text style={styles.itemTitle}>{item.sessionTitle}</Text>

                {item.mediaType && item.mediaType !== 'none' ? (
                  <MediaPreview
                    mediaType={item.mediaType}
                    mediaUri={item.mediaUri}
                    mediaFileName={item.mediaFileName}
                    mediaFileSize={item.mediaFileSize}
                    height={150}
                    compact
                    style={styles.previewSpacing}
                  />
                ) : null}

                <View style={styles.itemFooter}>
                  <View style={styles.durationWrap}>
                    <Ionicons name="time-outline" size={14} color={theme.colors.mutedText} />
                    <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
                  </View>
                  <View style={styles.openHint}>
                    <Text style={styles.openHintText}>View details</Text>
                    <Ionicons name="chevron-forward" size={14} color={theme.colors.primary} />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            emoji="📅"
            title={
              sessions.length === 0
                ? 'Your timeline is empty'
                : 'No samples match your filters'
            }
            description={
              sessions.length === 0
                ? 'Add a few practice sessions to see your creative work unfold week by week.'
                : 'Clear your skill or media filter to see all recorded practice sessions.'
            }
            actionLabel={sessions.length === 0 ? 'Add Session' : 'Clear Filters'}
            onAction={() => {
              if (sessions.length === 0) {
                navigation.navigate('AddSession');
              } else {
                setSkillFilter('All');
                setMediaFilter('all');
              }
            }}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xxl,
  },
  headerBlock: {
    marginBottom: theme.spacing.sm,
  },
  chartCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  chartTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  chartSubtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  toggleWrap: {
    flexDirection: 'row',
    backgroundColor: theme.colors.inputBg,
    borderRadius: theme.radius.full,
    padding: 3,
  },
  toggleBtn: {
    paddingHorizontal: theme.spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
  },
  toggleBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  toggleText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.mutedText,
  },
  toggleTextActive: {
    color: theme.colors.white,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 112,
    gap: theme.spacing.xs,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barCount: {
    fontSize: 11,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  barTrack: {
    flex: 1,
    width: '62%',
    maxWidth: 28,
    backgroundColor: theme.colors.inputBg,
    borderRadius: theme.radius.full,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: theme.radius.full,
  },
  barLabel: {
    fontSize: 10,
    color: theme.colors.mutedText,
    marginTop: 6,
  },
  filterHeading: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.mutedText,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: theme.spacing.xs + 2,
    marginTop: theme.spacing.xs,
  },
  chipsRow: {
    paddingBottom: theme.spacing.sm,
  },
  sectionHeader: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm + 2,
  },
  sectionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  sectionMeta: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginBottom: theme.spacing.md,
  },
  rail: {
    width: 24,
    alignItems: 'center',
    paddingTop: 18,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    zIndex: 1,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: theme.colors.border,
    marginTop: 4,
    marginBottom: -18,
  },
  itemCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md + 2,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs + 2,
  },
  skillBadge: {
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  skillBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  dateLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeight.medium,
  },
  itemTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  previewSpacing: {
    marginBottom: theme.spacing.sm,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
  },
  durationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeight.medium,
  },
  openHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  openHintText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
});

export default ProgressTimelineScreen;
