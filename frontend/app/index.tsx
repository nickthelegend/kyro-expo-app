import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { usePrivy } from '@privy-io/expo';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { useAuthStore } from '../store/authStore';

export default function Index() {
  const router = useRouter();
  const { authenticated, ready } = usePrivy();
  const { hasCompletedOnboarding } = useAuthStore();

  useEffect(() => {
    if (ready) {
      // Navigation logic - REQUIRE authentication
      if (!hasCompletedOnboarding) {
        router.replace('/onboarding');
      } else if (!authenticated) {
        router.replace('/auth/login');
      } else {
        router.replace('/(tabs)');
      }
    }
  }, [ready, authenticated, hasCompletedOnboarding]);

  return <LoadingScreen />;
}
