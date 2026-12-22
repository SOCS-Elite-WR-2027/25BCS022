import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getSkillColor, theme } from '../theme/theme';
import { formatDuration, formatSessionDate } from '../utils/progressUtils';
import { getMediaTypeMeta } from '../utils/mediaUtils';

/**
 * Presentational SessionCard component (Prompts 11, 17, 18).
 * Works cleanly on both Android and iOS with >= 44x44 tap targets
 * for Favourite and Delete actions.
 */
export function SessionCard({
  session,
  onPress,
  onLongPress,
  onToggleFavorite,
  onDelete,
  showActions = true,
  readOnly = false,
  style,
}) {
  const [imageError, setImageError] = useState(false);

  if (!session) return null;

  const skillMeta = getSkillColor(session.skillName);
  const mediaMeta = getMediaTypeMeta(session.mediaType);
  const hasPhotoThumbnail =
    session.mediaType === 'photo' && Boolean(session.mediaUri) && !imageError;
  const hasSelfReview = Boolean(
    session.selfReview &&
      (session.selfReview.improved ||
        session.selfReview.difficult ||
        session.selfReview.happyWith ||
        session.selfReview.nextTime)
  );

  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.85 : 1}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress && !onLongPress}
      style={[styles.card, style]}
      accessibilityRole="button"
      accessibilityLabel={`${session.skillName} session: ${session.sessionTitle}`}
    >
      <View style={styles.topRow}>
        <View style={styles.badgesRow}>
          <View style={[styles.skillBadge, { backgroundColor: skillMeta.bg }]}>
            <Ionicons name={skillMeta.icon} size={13} color={skillMeta.text} />
            <Text style={[styles.skillBadgeText, { color: skillMeta.text }]} numberOfLines={1}>
              {session.skillName || 'Untitled Skill'}
            </Text>
          </View>

          <View style={[styles.mediaBadge, { backgroundColor: mediaMeta.bg }]}>
            <Ionicons name={mediaMeta.icon} size={13} color={mediaMeta.color} />
            <Text style={[styles.mediaBadgeText, { color: mediaMeta.color }]}>
              {mediaMeta.label}
            </Text>
          </View>

          {session.isDemo ? (
            <View style={styles.demoBadge}>
              <Text style={styles.demoBadgeText}>DEMO</Text>
            </View>
          ) : null}
        </View>

        {showActions ? (
          <View style={styles.actionsRow}>
            {onToggleFavorite && !readOnly ? (
              <TouchableOpacity
                onPress={() => onToggleFavorite(session.id)}
                style={styles.iconTouchTarget}
                accessibilityRole="button"
                accessibilityLabel={
                  session.isFavorite ? 'Remove from favourites' : 'Mark as favourite'
                }
                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              >
                <Ionicons
                  name={session.isFavorite ? 'star' : 'star-outline'}
                  size={22}
                  color={session.isFavorite ? theme.colors.favorite : theme.colors.mutedText}
                />
              </TouchableOpacity>
            ) : session.isFavorite ? (
              <View style={styles.iconTouchTarget}>
                <Ionicons name="star" size={20} color={theme.colors.favorite} />
              </View>
            ) : null}

            {onDelete && !readOnly ? (
              <TouchableOpacity
                onPress={() => onDelete(session)}
                style={styles.iconTouchTarget}
                accessibilityRole="button"
                accessibilityLabel="Delete practice session"
                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              >
                <Ionicons name="trash-outline" size={20} color={theme.colors.danger} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={styles.bodyRow}>
        <View style={styles.textColumn}>
          <Text style={styles.title} numberOfLines={2}>
            {session.sessionTitle || 'Untitled Session'}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={theme.colors.mutedText} />
              <Text style={styles.metaText}>{formatSessionDate(session.sessionDate)}</Text>
            </View>

            <View style={styles.metaDot} />

            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color={theme.colors.mutedText} />
              <Text style={styles.metaText}>{formatDuration(session.duration)}</Text>
            </View>
          </View>

          {session.notes ? (
            <Text style={styles.notes} numberOfLines={2}>
              {session.notes}
            </Text>
          ) : (
            <Text style={styles.notesEmpty}>No notes recorded yet.</Text>
          )}
        </View>

        {hasPhotoThumbnail ? (
          <Image
            source={{ uri: session.mediaUri }}
            style={styles.thumbnail}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : null}
      </View>

      {hasSelfReview ? (
        <View style={styles.footerRow}>
          <View style={styles.reviewPill}>
            <Ionicons name="checkmark-circle" size={14} color={theme.colors.success} />
            <Text style={styles.reviewPillText}>Self-review completed</Text>
          </View>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  badgesRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingRight: theme.spacing.xs,
  },
  skillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    maxWidth: 150,
  },
  skillBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  mediaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  mediaBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  demoBadge: {
    backgroundColor: theme.colors.warningLight,
    borderRadius: theme.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  demoBadgeText: {
    fontSize: 10,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.warning,
    letterSpacing: 0.5,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -theme.spacing.sm,
  },
  iconTouchTarget: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.full,
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  textColumn: {
    flex: 1,
  },
  title: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs + 2,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.border,
    marginHorizontal: theme.spacing.sm,
  },
  metaText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeight.medium,
  },
  notes: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 19,
  },
  notesEmpty: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.placeholder,
    fontStyle: 'italic',
  },
  thumbnail: {
    width: 68,
    height: 68,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.cardAlt,
  },
  footerRow: {
    marginTop: theme.spacing.sm + 2,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  reviewPillText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.success,
  },
});

export default SessionCard;
