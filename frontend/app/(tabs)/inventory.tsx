import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../../constants/theme';
import { useAuthStore } from '../../../store/authStore';
import { supabase, Reward } from '../../../services/supabase';

type FilterType = 'all' | 'nft' | 'token' | 'badge';

export default function InventoryScreen() {
  const { user } = useAuthStore();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [filteredRewards, setFilteredRewards] = useState<Reward[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRewards();
  }, []);

  useEffect(() => {
    filterRewards();
  }, [filter, rewards]);

  const loadRewards = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('rewards')
        .select('*')
        .eq('user_id', user.id)
        .order('claimed_at', { ascending: false });

      if (error) throw error;
      if (data) setRewards(data as Reward[]);
    } catch (error) {
      console.error('Error loading rewards:', error);
    }
  };

  const filterRewards = () => {
    if (filter === 'all') {
      setFilteredRewards(rewards);
    } else {
      setFilteredRewards(rewards.filter((r) => r.type === filter));
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRewards();
    setRefreshing(false);
  };

  const renderRewardCard = ({ item }: { item: Reward }) => (
    <TouchableOpacity style={styles.rewardCard} activeOpacity={0.8}>
      <LinearGradient
        colors={[Colors.surface, Colors.background]}
        style={styles.cardGradient}
      >
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.rewardImage} />
        ) : (
          <View style={styles.rewardIconContainer}>
            <Ionicons
              name={
                item.type === 'nft'
                  ? 'image-outline'
                  : item.type === 'token'
                  ? 'wallet-outline'
                  : 'ribbon-outline'
              }
              size={40}
              color={Colors.primary}
            />
          </View>
        )}

        <Text style={styles.rewardName} numberOfLines={1}>
          {item.name}
        </Text>
        
        {item.amount && (
          <Text style={styles.rewardAmount}>{item.amount}</Text>
        )}

        <View style={styles.rewardType}>
          <Text style={styles.rewardTypeText}>{item.type.toUpperCase()}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderFilterButton = (type: FilterType, label: string, icon: string) => (
    <TouchableOpacity
      style={[styles.filterButton, filter === type && styles.filterButtonActive]}
      onPress={() => setFilter(type)}
      activeOpacity={0.7}
    >
      <Ionicons
        name={icon as any}
        size={20}
        color={filter === type ? Colors.textPrimary : Colors.textMuted}
      />
      <Text
        style={[
          styles.filterButtonText,
          filter === type && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inventory</Text>
      </View>

      {/* User stats */}
      {user && (
        <View style={styles.statsContainer}>
          <LinearGradient
            colors={[Colors.gradientStart, Colors.gradientEnd]}
            style={styles.statsGradient}
          >
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{rewards.length}</Text>
              <Text style={styles.statLabel}>Total Items</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.xp}</Text>
              <Text style={styles.statLabel}>Total XP</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.streak_count}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
          </LinearGradient>
        </View>
      )}

      {/* Filters */}
      <View style={styles.filters}>
        {renderFilterButton('all', 'All', 'grid-outline')}
        {renderFilterButton('nft', 'NFTs', 'image-outline')}
        {renderFilterButton('token', 'Tokens', 'wallet-outline')}
        {renderFilterButton('badge', 'Badges', 'ribbon-outline')}
      </View>

      {/* Rewards grid */}
      {filteredRewards.length > 0 ? (
        <FlatList
          data={filteredRewards}
          renderItem={renderRewardCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.rewardsList}
          columnWrapperStyle={styles.rewardsRow}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
            />
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="briefcase-outline" size={64} color={Colors.textMuted} />
          <Text style={styles.emptyText}>No rewards yet</Text>
          <Text style={styles.emptySubtext}>
            Complete quests to earn rewards and grow your collection!
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  statsContainer: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  statsGradient: {
    flexDirection: 'row',
    padding: Spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...Typography.h2,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.md,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterButtonText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: Colors.textPrimary,
  },
  rewardsList: {
    padding: Spacing.lg,
  },
  rewardsRow: {
    gap: Spacing.md,
  },
  rewardCard: {
    flex: 1,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    ...Shadows.small,
  },
  cardGradient: {
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
  },
  rewardImage: {
    width: '100%',
    height: 120,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  rewardIconContainer: {
    width: '100%',
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  rewardName: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  rewardAmount: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  rewardType: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background,
  },
  rewardTypeText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  emptySubtext: {
    ...Typography.body,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
    textAlign: 'center',
    lineHeight: 24,
  },
});