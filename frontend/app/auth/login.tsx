import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { usePrivy } from '@privy-io/expo';
import * as WebBrowser from 'expo-web-browser';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const router = useRouter();
  const { setAuthenticated, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const { login, authenticated, user: privyUser, ready } = usePrivy();

  useEffect(() => {
    if (authenticated && privyUser && ready) {
      handlePrivyAuthSuccess();
    }
  }, [authenticated, privyUser, ready]);

  const handlePrivyAuthSuccess = async () => {
    try {
      setLoading(true);
      
      // Create or get user from backend
      const userData = {
        privy_id: privyUser.id,
        email: privyUser.email?.address || '',
        wallet_address: privyUser.wallet?.address || '',
      };

      const response = await api.post('/users', userData);
      const backendUser = response.data.user;
      
      setUser(backendUser);
      setAuthenticated(true);
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error creating user:', error);
      Alert.alert('Error', 'Failed to create user account');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    try {
      setLoading(true);
      await login();
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', 'An error occurred during login. Please try again.');
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'twitter') => {
    try {
      setLoading(true);
      await login();
    } catch (error) {
      console.error('Social login error:', error);
      Alert.alert('Login Failed', 'An error occurred. Please try again.');
      setLoading(false);
    }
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