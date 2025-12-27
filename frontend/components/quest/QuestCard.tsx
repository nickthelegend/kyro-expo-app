import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../constants/theme';
import { Quest } from '../../services/supabase';

interface QuestCardProps {
  quest: Quest;
  onPress: () => void;
  distance?: number;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;

export const QuestCard: React.FC<QuestCardProps> = ({ quest, onPress, distance }) => {
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return Colors.rarity.legendary;
      case 'epic':
        return Colors.rarity.epic;
      case 'rare':
        return Colors.rarity.rare;
      default:
        return Colors.rarity.common;
    }
  };

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'token':
        return 'wallet-outline';
      case 'nft':
        return 'image-outline';
      case 'xp':
        return 'star-outline';
      default:
        return 'gift-outline';
    }
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.container}>
      <LinearGradient
        colors={[Colors.surface, Colors.background]}
        style={styles.card}
      >
        {/* Rarity indicator */}
        <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(quest.rarity) }]}>
          <Text style={styles.rarityText}>{quest.rarity.toUpperCase()}</Text>
        </View>

        {/* Quest content */}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {quest.name}
          </Text>
          
          {quest.description && (
            <Text style={styles.description} numberOfLines={2}>
              {quest.description}
            </Text>
          )}

          {/* Reward info */}
          <View style={styles.rewardContainer}>
            <Ionicons name={getRewardIcon(quest.reward_type) as any} size={20} color={Colors.primary} />
            <Text style={styles.rewardText}>
              {quest.reward_amount} {quest.reward_type.toUpperCase()}
            </Text>
          </View>

          {/* Distance & Status */}
          <View style={styles.footer}>
            {distance !== undefined && (
              <View style={styles.distanceContainer}>
                <Ionicons name="location-outline" size={16} color={Colors.textMuted} />
                <Text style={styles.distanceText}>{distance.toFixed(1)} km</Text>
              </View>
            )}
            
            <View style={styles.statusContainer}>
              <View style={[styles.statusDot, { backgroundColor: quest.is_active ? Colors.success : Colors.error }]} />
              <Text style={styles.statusText}>
                {quest.current_claims}/{quest.max_claims} claimed
              </Text>
            </View>
          </View>
        </View>

        {/* Glow effect */}
        <View style={[styles.glow, { borderColor: getRarityColor(quest.rarity) }]} />
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    marginHorizontal: Spacing.md,
  },
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.medium,
  },
  rarityBadge: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  rarityText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  content: {
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginRight: 80,
  },
  description: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  rewardText: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  glow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    opacity: 0.3,
  },
});