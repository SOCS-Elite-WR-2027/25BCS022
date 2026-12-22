import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme/theme';

/**
 * Pill-shaped filter chip with optional count badge.
 */
export function FilterChip({ label, count, selected = false, onPress, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        selected ? styles.chipSelected : styles.chipDefault,
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          selected ? styles.labelSelected : styles.labelDefault,
        ]}
      >
        {label}
      </Text>

      {typeof count === 'number' ? (
        <View
          style={[
            styles.badge,
            selected ? styles.badgeSelected : styles.badgeDefault,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              selected ? styles.badgeTextSelected : styles.badgeTextDefault,
            ]}
          >
            {count}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    marginRight: theme.spacing.sm,
  },
  chipDefault: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
  },
  chipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  label: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  labelDefault: {
    color: theme.colors.textSecondary,
  },
  labelSelected: {
    color: theme.colors.white,
  },
  badge: {
    marginLeft: theme.spacing.xs + 2,
    minWidth: 22,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDefault: {
    backgroundColor: theme.colors.cardAlt,
  },
  badgeSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: theme.fontWeight.bold,
  },
  badgeTextDefault: {
    color: theme.colors.textSecondary,
  },
  badgeTextSelected: {
    color: theme.colors.white,
  },
});

export default FilterChip;
