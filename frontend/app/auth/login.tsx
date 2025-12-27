import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const router = useRouter();
  const { setAuthenticated, setUser } = useAuthStore();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const privyAppId = Constants.expoConfig?.extra?.privyAppId || process.env.EXPO_PUBLIC_PRIVY_APP_ID;
  const backendUrl = Constants.expoConfig?.extra?.backendUrl || process.env.EXPO_PUBLIC_BACKEND_URL;

  const handleEmailLogin = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      
      // For now, simulate Privy login
      // In production, this would integrate with Privy SDK
      const mockUser = {
        id: `user_${Date.now()}`,
        privy_id: `privy_${Date.now()}`,
        email,
        xp: 0,
        streak_count: 0,
        trust_level: 'bronze',
      };

      await AsyncStorage.setItem('@user', JSON.stringify(mockUser));
      setUser(mockUser);
      setAuthenticated(true);
      
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', 'An error occurred during login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'twitter') => {
    try {
      setLoading(true);
      
      // Privy OAuth flow would go here
      // For MVP, we'll show coming soon
      Alert.alert('Coming Soon', `${provider} login will be available soon!`);
    } catch (error) {
      console.error('Social login error:', error);
      Alert.alert('Login Failed', 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestMode = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={[Colors.background, Colors.surface]}
            style={styles.gradient}
          >
            {/* Logo/Icon */}
            <View style={styles.header}>
              <LinearGradient
                colors={[Colors.gradientStart, Colors.gradientEnd]}
                style={styles.logoGradient}
              >
                <Ionicons name="planet-outline" size={60} color={Colors.textPrimary} />
              </LinearGradient>
              <Text style={styles.appName}>KyraQuest</Text>
              <Text style={styles.tagline}>Web3 Quests & Airdrops</Text>
            </View>

            {/* Email login */}
            <View style={styles.form}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor={Colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <Button
                title="Continue with Email"
                onPress={handleEmailLogin}
                loading={loading}
                size="large"
              />

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social logins */}
              <Button
                title="Continue with Google"
                onPress={() => handleSocialLogin('google')}
                variant="outline"
                size="large"
                icon={<Ionicons name="logo-google" size={20} color={Colors.primary} />}
              />

              <View style={styles.buttonSpacing} />

              <Button
                title="Continue with Twitter"
                onPress={() => handleSocialLogin('twitter')}
                variant="outline"
                size="large"
                icon={<Ionicons name="logo-twitter" size={20} color={Colors.primary} />}
              />
            </View>

            {/* Guest mode */}
            <View style={styles.footer}>
              <Button
                title="Continue as Guest"
                onPress={handleGuestMode}
                variant="ghost"
              />
            </View>
          </LinearGradient>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  gradient: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xxl,
  },
  logoGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  appName: {
    ...Typography.h1,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  tagline: {
    ...Typography.body,
    color: Colors.textMuted,
  },
  form: {
    gap: Spacing.md,
  },
  label: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    marginBottom: -Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    height: 48,
    color: Colors.textPrimary,
    ...Typography.body,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    marginHorizontal: Spacing.md,
  },
  buttonSpacing: {
    height: Spacing.sm,
  },
  footer: {
    marginTop: 'auto',
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
});