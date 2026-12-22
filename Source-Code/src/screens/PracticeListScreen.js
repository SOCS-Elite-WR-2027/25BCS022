import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  RefreshControl,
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
  filterSessionsBySkill,
  getSkillFilterCounts,
  sortSessionsByDate,
} from '../utils/progressUtils';
import { DEMO_NOTICE, sampleSessions } from '../utils/sampleSessions';
import { SessionCard } from '../components/SessionCard';
import { FilterChip } from '../components/FilterChip';
import { EmptyState } from '../components/EmptyState';

/**
 * PracticeListScreen (Prompts 12, 17, 18, 22, 23)
 * Displays user sessions with FlatList, useMemo filter chip counts,
 * tap-to-edit, long-press / icon delete confirmation, floating "+" button,
 * and a strictly read-only Demo Preview modal showing sampleSessions.js.
 */
export function PracticeListScreen({ navigation, route }) {
  const {
    sessions,
    isRefreshing,
    refreshSessions,
    toggleFavorite,
    deleteSession,
  } = usePractice();

  const initialFilter = route?.params?.initialFilter || 'All Sessions';
  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [showDemoModal, setShowDemoModal] = useState(false);

  useEffect(() => {
    if (route?.params?.initialFilter) {
      setActiveFilter(route.params.initialFilter);
    }
  }, [route?.params?.initialFilter]);

  const counts = useMemo(() => getSkillFilterCounts(sessions), [sessions]);

  const filterChips = useMemo(
    () => [
      { key: 'All Sessions', label: 'All Sessions', count: counts.total },
      { key: 'Guitar', label: 'Guitar', count: counts.guitar },
      { key: 'Drawing', label: 'Drawing', count: counts.drawing },
      { key: 'Photography', label: 'Photography', count: counts.photography },
      { key: 'Other Skills', label: 'Other Skills', count: counts.other },
      { key: 'Favourites', label: 'Favourites', count: counts.favorites },
    ],
    [counts]
  );

  const filteredSessions = useMemo(() => {
    const filtered = filterSessionsBySkill(sessions, activeFilter);
    return sortSessionsByDate(filtered, 'desc');
  }, [sessions, activeFilter]);

  const handleChipPress = (chipKey) => {
    // Prompt 22: tapping active chip clears filter back to All Sessions.
    setActiveFilter((prev) => (prev === chipKey ? 'All Sessions' : chipKey));
  };

  const confirmDelete = (session) => {
    Alert.alert(
      'Delete Practice Session',
      `Are you sure you want to delete "${session.sessionTitle}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteSession(session.id),
        },
      ]
    );
  };

  const renderListHeader = () => (
    <View style={styles.headerBlock}>
      <View style={styles.summaryCard}>
        <View style={styles.summaryTextWrap}>
          <Text style={styles.summaryPrimary}>
            {counts.total} {counts.total === 1 ? 'practice session' : 'practice sessions'} recorded
          </Text>
          <Text style={styles.summarySecondary}>
            {counts.thisWeek} {counts.thisWeek === 1 ? 'session' : 'sessions'} this week
          </Text>
        </View>
        <TouchableOpacity
          style={styles.demoButton}
          onPress={() => setShowDemoModal(true)}
          accessibilityRole="button"
          accessibilityLabel="Preview demonstration sample sessions"
        >
          <Ionicons name="eye-outline" size={16} color={theme.colors.warning} />
          <Text style={styles.demoButtonText}>Demo</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {filterChips.map((chip) => (
          <FilterChip
            key={chip.key}
            label={chip.label}
            count={chip.count}
            selected={activeFilter.toLowerCase() === chip.key.toLowerCase()}
            onPress={() => handleChipPress(chip.key)}
          />
        ))}
      </ScrollView>

      <Text style={styles.storageHint}>
        Tip: Tap a session to edit, star to favourite, or long-press to delete.
        Local storage & device file URIs are prototype-level storage, not permanent cloud backups.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderListHeader}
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
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            onPress={() => navigation.navigate('AddSession', { sessionId: item.id })}
            onLongPress={() => confirmDelete(item)}
            onToggleFavorite={toggleFavorite}
            onDelete={confirmDelete}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            emoji={sessions.length === 0 ? '🎸' : '🔍'}
            title={
              sessions.length === 0
                ? 'No practice sessions yet'
                : `No sessions match "${activeFilter}"`
            }
            description={
              sessions.length === 0
                ? 'Tap the + button below to record your first creative practice session.'
                : 'Try clearing the active filter or adding a new practice session.'
            }
            actionLabel={sessions.length === 0 ? 'Add Session' : 'Show All Sessions'}
            onAction={() => {
              if (sessions.length === 0) {
                navigation.navigate('AddSession');
              } else {
                setActiveFilter('All Sessions');
              }
            }}
          />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddSession')}
        accessibilityRole="button"
        accessibilityLabel="Add practice session"
      >
        <Ionicons name="add" size={30} color={theme.colors.white} />
      </TouchableOpacity>

      <Modal
        visible={showDemoModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDemoModal(false)}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Sample Sessions Preview</Text>
            <TouchableOpacity
              onPress={() => setShowDemoModal(false)}
              style={styles.modalCloseBtn}
              accessibilityRole="button"
              accessibilityLabel="Close demo preview"
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.demoNoticeBox}>
            <Ionicons name="information-circle" size={18} color={theme.colors.warning} />
            <Text style={styles.demoNoticeText}>{DEMO_NOTICE}</Text>
          </View>

          <FlatList
            data={sampleSessions}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.modalList}
            renderItem={({ item }) => (
              <SessionCard session={item} readOnly showActions />
            )}
          />
        </SafeAreaView>
      </Modal>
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
    paddingBottom: 96,
  },
  headerBlock: {
    marginBottom: theme.spacing.md,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginBottom: theme.spacing.md,
    ...theme.shadows.card,
  },
  summaryTextWrap: {
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  summaryPrimary: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  summarySecondary: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.semibold,
    marginTop: 2,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: theme.colors.warningLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.full,
  },
  demoButtonText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.warning,
  },
  chipsRow: {
    paddingVertical: theme.spacing.xs,
    paddingRight: theme.spacing.lg,
  },
  storageHint: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    lineHeight: 17,
    marginTop: theme.spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.xl,
    bottom: theme.spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.fab,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  modalTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  modalCloseBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.warningLight,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  demoNoticeText: {
    flex: 1,
    fontSize: theme.fontSize.xs,
    color: theme.colors.warning,
    lineHeight: 18,
    fontWeight: theme.fontWeight.medium,
  },
  modalList: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
});

export default PracticeListScreen;
