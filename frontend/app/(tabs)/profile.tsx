import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { usePrivy } from '@privy-io/expo';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../../constants/theme';
import { useAuthStore } from '../../../store/authStore';
import { useWallet } from '../../../contexts/WalletContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { logout: privyLogout } = usePrivy();
  const { address, chainId } = useWallet();

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            await privyLogout();
            logout();
            router.replace('/auth/login');
          },
        },
      ]
    );
  };

  // Get network name
  const getNetworkName = (chainId: number | null) => {
    if (!chainId) return 'Unknown';
    if (chainId === 5003) return 'Mantle Sepolia';
    return `Chain ${chainId}`;
  };

  const renderSettingItem = (
    icon: string,
    title: string,
    subtitle: string,
    onPress: () => void,
    showChevron = true
  ) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon as any} size={24} color={Colors.primary} />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      {showChevron && (
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* User Profile Card */}
        <View style={styles.profileCard}>
          <LinearGradient
            colors={[Colors.gradientStart, Colors.gradientEnd]}
            style={styles.profileGradient}
          >
            <View style={styles.avatar}>
              <Ionicons name="person" size={48} color={Colors.textPrimary} />
            </View>

            {user ? (
              <>
                <Text style={styles.username}>
                  {user.username || user.email?.split('@')[0] || 'Guest'}
                </Text>
                {user.email && (
                  <Text style={styles.email}>{user.email}</Text>
                )}
                {address && (
                  <View style={styles.walletContainer}>
                    <Ionicons name="wallet-outline" size={16} color={Colors.textMuted} />
                    <Text style={styles.walletAddress}>
                      {`${address.substring(0, 6)}...${address.substring(address.length - 4)}`}
                    </Text>
                  </View>
                )}
                {chainId && (
                  <Text style={styles.networkBadge}>
                    {getNetworkName(chainId)}
                  </Text>
                )}
              </>
            ) : (
              <Text style={styles.username}>Guest User</Text>
            )}
          </LinearGradient>
        </View>

        {/* Trust Level */}
        {user && (
          <View style={styles.trustCard}>
            <View style={styles.trustHeader}>
              <Ionicons name="shield-checkmark" size={32} color={Colors.success} />
              <View style={styles.trustInfo}>
                <Text style={styles.trustTitle}>Trust Level</Text>
                <Text style={styles.trustLevel}>{user.trust_level.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={styles.trustDescription}>
              Complete more quests and maintain your streak to increase your trust level
            </Text>
          </View>
        )}

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          {renderSettingItem(
            'location-outline',
            'Location',
            'Manage location permissions',
            () => Alert.alert('Location', 'Go to device settings to manage location permissions')
          )}
          
          {renderSettingItem(
            'notifications-outline',
            'Notifications',
            'Manage push notifications',
            () => Alert.alert('Notifications', 'Notification settings coming soon')
          )}
          
          {renderSettingItem(
            'moon-outline',
            'Theme',
            'Dark mode enabled',
            () => Alert.alert('Theme', 'Theme customization coming soon')
          )}
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          {renderSettingItem(
            'help-circle-outline',
            'Help & FAQ',
            'Get help and find answers',
            () => Alert.alert('Help', 'Help center coming soon')
          )}
          
          {renderSettingItem(
            'document-text-outline',
            'Terms of Service',
            'Read our terms and conditions',
            () => Alert.alert('Terms', 'Terms of service coming soon')
          )}
          
          {renderSettingItem(
            'shield-outline',
            'Privacy Policy',
            'Learn about data privacy',
            () => Alert.alert('Privacy', 'Privacy policy coming soon')
          )}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>KyraQuest</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
        </View>

        {/* Logout Button */}
        {user && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={Colors.error} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
    paddingBottom: Spacing.xxl,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  profileCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  profileGradient: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  username: {
    ...Typography.h2,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginBottom: 4,
  },
  email: {
    ...Typography.body,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  walletContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: BorderRadius.md,
  },
  walletAddress: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    fontFamily: 'monospace',
  },
  networkBadge: {
    ...Typography.caption,
    color: Colors.success,
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    backgroundColor: 'rgba(76, 217, 100, 0.2)',
    borderRadius: BorderRadius.sm,
  },
  trustCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  trustHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  trustInfo: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  trustTitle: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  trustLevel: {
    ...Typography.h3,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  trustDescription: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  appName: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  appVersion: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.error,
    gap: Spacing.xs,
  },
  logoutText: {
    ...Typography.body,
    color: Colors.error,
    fontWeight: '600',
  },
});