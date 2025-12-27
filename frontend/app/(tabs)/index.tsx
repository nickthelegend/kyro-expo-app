import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { usePrivy } from '@privy-io/expo';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../../constants/theme';
import { QuestCard } from '../../../components/quest/QuestCard';
import { SpinWheelModal } from '../../../components/modals/SpinWheelModal';
import { useAuthStore } from '../../../store/authStore';
import { useQuestStore } from '../../../store/questStore';
import { useWallet } from '../../../contexts/WalletContext';
import { supabase, Quest } from '../../../services/supabase';
import api from '../../../services/api';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { address } = useWallet();
  const { authenticated } = usePrivy();
  const { quests, setQuests } = useQuestStore();
  const [refreshing, setRefreshing] = useState(false);
  const [dailyCheckInDone, setDailyCheckInDone] = useState(false);
  const [streak, setStreak] = useState(0);
  const [showSpinWheel, setShowSpinWheel] = useState(false);

  useEffect(() => {
    loadQuests();
    loadUserData();
  }, []);

  const loadQuests = async () => {
    try {
      const { data, error } = await supabase
        .from('quests')
        .select('*')
        .eq('is_active', true)
        .limit(10);

      if (error) throw error;
      if (data) setQuests(data as Quest[]);
    } catch (error) {
      console.error('Error loading quests:', error);
    }
  };

  const loadUserData = async () => {
    if (!user) return;
    
    try {
      // Load user's streak and check-in status
      const today = new Date().toISOString().split('T')[0];
      const { data: checkInData } = await supabase
        .from('daily_checkins')
        .select('*')
        .eq('user_id', user.id)
        .eq('checkin_date', today)
        .single();

      if (checkInData) {
        setDailyCheckInDone(true);
        setStreak(checkInData.streak_count);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadQuests();
    await loadUserData();
    setRefreshing(false);
  };

  const handleDailyCheckIn = async () => {
    if (!user || dailyCheckInDone) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      const newStreak = streak + 1;

      const { error } = await supabase
        .from('daily_checkins')
        .insert({
          user_id: user.id,
          checkin_date: today,
          streak_count: newStreak,
          reward_xp: 10,
        });

      if (error) throw error;

      setDailyCheckInDone(true);
      setStreak(newStreak);
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const handleSpin = () => {
    setShowSpinWheel(true);
  };

  const handleSpinReward = async () => {
    if (!user) throw new Error('User not authenticated');
    
    const response = await api.post('/users/spin', { user_id: user.id });
    return response.data.reward;
  };

  const renderQuestCard = ({ item }: { item: Quest }) => (
    <QuestCard quest={item} onPress={() => console.log('Quest pressed:', item.id)} />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back{user ? `, ${user.email?.split('@')[0]}` : ''}!</Text>
            <Text style={styles.subtitle}>Ready for your next quest?</Text>
            {address && (
              <Text style={styles.walletAddress} numberOfLines={1}>
                {address.slice(0, 6)}...{address.slice(-4)}
              </Text>
            )}
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color={Colors.textPrimary} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        {user && (
          <View style={styles.statsContainer}>
            <LinearGradient
              colors={[Colors.surface, Colors.background]}
              style={styles.statCard}
            >
              <Ionicons name="flash" size={32} color={Colors.primary} />
              <Text style={styles.statValue}>{user.xp}</Text>
              <Text style={styles.statLabel}>XP</Text>
            </LinearGradient>

            <LinearGradient
              colors={[Colors.surface, Colors.background]}
              style={styles.statCard}
            >
              <Ionicons name="flame" size={32} color={Colors.warning} />
              <Text style={styles.statValue}>{streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </LinearGradient>

            <LinearGradient
              colors={[Colors.surface, Colors.background]}
              style={styles.statCard}
            >
              <Ionicons name="shield-checkmark" size={32} color={Colors.success} />
              <Text style={styles.statValue}>{user.trust_level}</Text>
              <Text style={styles.statLabel}>Trust</Text>
            </LinearGradient>
          </View>
        )}

        {/* Daily Check-in & Spin */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionCard, dailyCheckInDone && styles.actionCardDisabled]}
            onPress={handleDailyCheckIn}
            disabled={dailyCheckInDone}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={dailyCheckInDone ? [Colors.border, Colors.surface] : [Colors.gradientStart, Colors.gradientEnd]}
              style={styles.actionGradient}
            >
              <Ionicons
                name={dailyCheckInDone ? 'checkmark-circle' : 'calendar-outline'}
                size={32}
                color={Colors.textPrimary}
              />
              <Text style={styles.actionTitle}>
                {dailyCheckInDone ? 'Checked In' : 'Daily Check-in'}
              </Text>
              <Text style={styles.actionSubtitle}>+10 XP</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleSpin}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[Colors.secondary, Colors.primary]}
              style={styles.actionGradient}
            >
              <Ionicons name="gift-outline" size={32} color={Colors.textPrimary} />
              <Text style={styles.actionTitle}>Spin to Earn</Text>
              <Text style={styles.actionSubtitle}>Try your luck</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Active Quests Carousel */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Quests</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          {quests.length > 0 ? (
            <FlatList
              data={quests}
              renderItem={renderQuestCard}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.questsList}
              snapToInterval={width * 0.85 + Spacing.md * 2}
              decelerationRate="fast"
              keyExtractor={(item) => item.id}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="map-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No quests available yet</Text>
              <Text style={styles.emptySubtext}>Check back soon for new adventures!</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Spin Wheel Modal */}
      <SpinWheelModal
        visible={showSpinWheel}
        onClose={() => setShowSpinWheel(false)}
        onSpin={handleSpinReward}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  greeting: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    marginTop: 4,
  },
  walletAddress: {
    ...Typography.caption,
    color: Colors.primary,
    marginTop: 4,
    fontFamily: 'monospace',
  },
  notificationButton: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  statValue: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  actionCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  actionCardDisabled: {
    opacity: 0.6,
  },
  actionGradient: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  actionTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  actionSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
  },
  section: {
    marginTop: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  seeAll: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontWeight: '600',
  },
  questsList: {
    paddingLeft: Spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textMuted,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
});