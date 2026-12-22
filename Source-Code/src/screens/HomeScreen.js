import React, { useMemo, useState } from 'react';
import {
  Alert,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getSkillColor, theme } from '../theme/theme';
import { useAuth } from '../context/AuthContext';
import { usePractice } from '../context/PracticeContext';
import {
  buildHomeSections,
  calculatePracticeDuration,
  countSessionsThisWeek,
  formatDuration,
  formatSessionDate,
} from '../utils/progressUtils';
import { SessionCard } from '../components/SessionCard';
import { EmptyState } from '../components/EmptyState';

const NAV_CARDS = [
  {
    key: 'practice',
    title: 'My Practice Sessions',
    subtitle: 'Log, browse & manage sessions',
    icon: 'journal-outline',
    color: theme.colors.primary,
    bg: theme.colors.primaryLight,
    route: 'PracticeList',
  },
  {
    key: 'timeline',
    title: 'My Progress Timeline',
    subtitle: 'View samples in date order',
    icon: 'time-outline',
    color: theme.colors.secondary,
    bg: theme.colors.secondaryLight,
    route: 'ProgressTimeline',
  },
  {
    key: 'compare',
    title: 'Compare My Work',
    subtitle: 'Side-by-side skill samples',
    icon: 'git-compare-outline',
    color: theme.colors.accent,
    bg: theme.colors.accentLight,
    route: 'CompareProgress',
  },
  {
    key: 'review',
    title: 'Self-Review',
    subtitle: 'Reflect after each session',
    icon: 'create-outline',
    color: theme.colors.warning,
    bg: theme.colors.warningLight,
    route: 'SelfReview',
  },
  {
    key: 'skills',
    title: 'My Skills',
    subtitle: 'Sessions & time per skill',
    icon: 'sparkles-outline',
    color: '#BE185D',
    bg: '#FDF2F8',
    route: 'MySkills',
  },
];

function formatTodayDisplay() {
  try {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return formatSessionDate(new Date());
  }
}

/**
 * HomeScreen (Prompts 9 & 21)
 * Displays greeting, date, logout confirmation, navigation cards, and
 * SectionList grouped via pure helpers (hiding empty sections).
 */
export function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const {
    sessions,
    isRefreshing,
    refreshSessions,
    toggleFavorite,
    storageError,
  } = usePractice();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const sections = useMemo(() => buildHomeSections(sessions), [sessions]);
  const thisWeekCount = useMemo(() => countSessionsThisWeek(sessions), [sessions]);
  const totalMinutes = useMemo(() => calculatePracticeDuration(sessions), [sessions]);

  const handleLogoutPress = () => {
    if (isLoggingOut) return;

    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of SkillStreak?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => {
            // Defer to let the alert dismiss cleanly before auth state flips stacks.
            setTimeout(() => {
              void (async () => {
                setIsLoggingOut(true);
                const result = await logout();
                if (!result?.success) {
                  setIsLoggingOut(false);
                  Alert.alert(
                    'Logout Failed',
                    result?.error || 'Could not log out. Please try again.'
                  );
                }
                // On success, RootNavigator switches to AuthStack (Welcome/Login)
                // automatically when auth user becomes null.
              })();
            }, 0);
          },
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.greetingRow}>
        <View style={styles.greetingTextBlock}>
          <Text style={styles.greeting}>Welcome, {user?.name || 'Creator'}</Text>
          <Text style={styles.dateText}>{formatTodayDisplay()}</Text>
        </View>

        <TouchableOpacity
          onPress={handleLogoutPress}
          style={[styles.logoutButton, isLoggingOut && styles.logoutButtonDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{ disabled: isLoggingOut, busy: isLoggingOut }}
          disabled={isLoggingOut}
        >
          <Ionicons name="log-out-outline" size={21} color={theme.colors.danger} />
        </TouchableOpacity>
      </View>

      {storageError ? (
        <View style={styles.storageBanner}>
          <Ionicons name="warning-outline" size={18} color={theme.colors.warning} />
          <Text style={styles.storageBannerText}>{storageError}</Text>
        </View>
      ) : null}

      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sessions.length}</Text>
          <Text style={styles.statLabel}>Sessions</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{thisWeekCount}</Text>
          <Text style={styles.statLabel}>This Week</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatDuration(totalMinutes)}</Text>
          <Text style={styles.statLabel}>Total Time</Text>
        </View>
      </View>

      <Text style={styles.sectionBlockTitle}>Explore SkillStreak</Text>
      <View style={styles.navGrid}>
        {NAV_CARDS.map((card) => (
          <TouchableOpacity
            key={card.key}
            style={[
              styles.navCard,
              card.key === 'practice' && styles.navCardFull,
            ]}
            activeOpacity={0.82}
            onPress={() => navigation.navigate(card.route)}
            accessibilityRole="button"
            accessibilityLabel={card.title}
          >
            <View style={[styles.navIconWrap, { backgroundColor: card.bg }]}>
              <Ionicons name={card.icon} size={22} color={card.color} />
            </View>
            <View style={styles.navCardTextWrap}>
              <Text style={styles.navCardTitle} numberOfLines={1}>
                {card.title}
              </Text>
              <Text style={styles.navCardSubtitle} numberOfLines={1}>
                {card.subtitle}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.colors.placeholder}
            />
          </TouchableOpacity>
        ))}
      </View>

      {sections.length === 0 ? (
        <View style={styles.emptyCard}>
          <EmptyState
            emoji="🎯"
            title="Start your practice journal"
            description="Record your first creative session with a photo, video, or audio sample to build your timeline."
            actionLabel="Add First Session"
            onAction={() => navigation.navigate('AddSession')}
          />
        </View>
      ) : null}
    </View>
  );

  const renderSectionHeader = ({ section }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.countPill}>
        <Text style={styles.countPillText}>{section.count}</Text>
      </View>
    </View>
  );

  const renderItem = ({ item }) => {
    if (item.type === 'session') {
      return (
        <SessionCard
          session={item.session}
          onPress={() =>
            navigation.navigate('SessionDetail', { sessionId: item.session.id })
          }
          onToggleFavorite={toggleFavorite}
        />
      );
    }

    if (item.type === 'skill') {
      const meta = getSkillColor(item.skill.skillName);
      return (
        <TouchableOpacity
          style={styles.skillRowCard}
          activeOpacity={0.82}
          onPress={() =>
            navigation.navigate('PracticeList', { initialFilter: item.skill.skillName })
          }
        >
          <View style={[styles.skillIconCircle, { backgroundColor: meta.bg }]}>
            <Ionicons name={meta.icon} size={20} color={meta.text} />
          </View>
          <View style={styles.skillRowBody}>
            <Text style={styles.skillRowName}>{item.skill.skillName}</Text>
            <Text style={styles.skillRowMeta}>
              {item.skill.count} {item.skill.count === 1 ? 'session' : 'sessions'} •{' '}
              {formatDuration(item.skill.totalDuration)}
            </Text>
          </View>
          <Text style={styles.skillRowDate}>
            {formatSessionDate(item.skill.latestDate)}
          </Text>
        </TouchableOpacity>
      );
    }

    if (item.type === 'week') {
      return (
        <TouchableOpacity
          style={styles.weekRowCard}
          activeOpacity={0.82}
          onPress={() => navigation.navigate('ProgressTimeline')}
        >
          <View style={styles.weekRowLeft}>
            <Text style={styles.weekLabel}>{item.week.label}</Text>
            <Text style={styles.weekMeta}>
              {formatDuration(item.week.totalDuration)} logged
            </Text>
          </View>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>
              {item.week.count} {item.week.count === 1 ? 'session' : 'sessions'}
            </Text>
          </View>
        </TouchableOpacity>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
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
    paddingBottom: theme.spacing.xxl,
  },
  headerContainer: {
    paddingTop: theme.spacing.md,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
  },
  greetingTextBlock: {
    flex: 1,
    paddingRight: theme.spacing.md,
  },
  greeting: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.text,
  },
  dateText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButtonDisabled: {
    opacity: 0.6,
  },
  storageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.warningLight,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
  },
  storageBannerText: {
    flex: 1,
    fontSize: theme.fontSize.xs,
    color: theme.colors.warning,
    fontWeight: theme.fontWeight.medium,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.xl,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.elevated,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.white,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
    fontWeight: theme.fontWeight.medium,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  sectionBlockTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  navGrid: {
    gap: theme.spacing.sm + 2,
    marginBottom: theme.spacing.lg,
  },
  navCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md + 2,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  navCardFull: {
    borderColor: theme.colors.primaryLight,
    borderWidth: 1.5,
  },
  navIconWrap: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  navCardTextWrap: {
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  navCardTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  navCardSubtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  emptyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginTop: theme.spacing.sm,
    ...theme.shadows.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm + 2,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  countPill: {
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  countPillText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  skillRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md + 2,
    marginBottom: theme.spacing.sm + 2,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  skillIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  skillRowBody: {
    flex: 1,
  },
  skillRowName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  skillRowMeta: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  skillRowDate: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  weekRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md + 2,
    marginBottom: theme.spacing.sm + 2,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  weekRowLeft: {
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  weekLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  weekMeta: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  weekBadge: {
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
  },
  weekBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.secondary,
  },
});

export default HomeScreen;
