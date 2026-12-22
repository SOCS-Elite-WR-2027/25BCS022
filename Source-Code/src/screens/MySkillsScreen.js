import React, { useMemo } from 'react';
import {
  FlatList,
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
  formatDuration,
  formatSessionDate,
  getSkillSummaries,
} from '../utils/progressUtils';
import { EmptyState } from '../components/EmptyState';

/**
 * MySkillsScreen (Prompt 9)
 * Summarizes every creative skill practiced with counts, total time,
 * favourites, and direct links to filtered practice sessions & comparison.
 */
export function MySkillsScreen({ navigation }) {
  const { sessions } = usePractice();
  const summaries = useMemo(() => getSkillSummaries(sessions), [sessions]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={summaries}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            emoji="🎨"
            title="No skills recorded yet"
            description="Your creative skills will appear automatically once you add your first practice session."
            actionLabel="Add Session"
            onAction={() => navigation.navigate('AddSession')}
          />
        }
        renderItem={({ item }) => {
          const meta = getSkillColor(item.skillName);
          return (
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <View style={[styles.iconWrap, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={24} color={meta.text} />
                </View>
                <View style={styles.titleBlock}>
                  <Text style={styles.skillName}>{item.skillName}</Text>
                  <Text style={styles.subtitle}>
                    Last practised {formatSessionDate(item.latestDate)}
                  </Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{item.count}</Text>
                  <Text style={styles.statLabel}>Sessions</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>
                    {formatDuration(item.totalDuration)}
                  </Text>
                  <Text style={styles.statLabel}>Total Time</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{item.favoriteCount}</Text>
                  <Text style={styles.statLabel}>Favourites</Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.actionPill}
                  onPress={() =>
                    navigation.navigate('PracticeList', {
                      initialFilter: item.skillName,
                    })
                  }
                >
                  <Ionicons name="list-outline" size={16} color={theme.colors.primary} />
                  <Text style={styles.actionPillText}>View Sessions</Text>
                </TouchableOpacity>

                {item.count >= 2 ? (
                  <TouchableOpacity
                    style={[styles.actionPill, styles.comparePill]}
                    onPress={() =>
                      navigation.navigate('CompareProgress', {
                        initialSkill: item.skillName,
                      })
                    }
                  >
                    <Ionicons
                      name="git-compare-outline"
                      size={16}
                      color={theme.colors.secondary}
                    />
                    <Text style={[styles.actionPillText, { color: theme.colors.secondary }]}>
                      Compare
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          );
        }}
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
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  titleBlock: {
    flex: 1,
  },
  skillName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.inputBg,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.full,
  },
  comparePill: {
    backgroundColor: theme.colors.secondaryLight,
  },
  actionPillText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
});

export default MySkillsScreen;
