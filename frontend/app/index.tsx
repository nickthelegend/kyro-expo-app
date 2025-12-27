import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { useAuthStore } from '../store/authStore';

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, hasCompletedOnboarding, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      // Navigation logic
      if (!hasCompletedOnboarding) {
        router.replace('/onboarding');
      } else if (isAuthenticated) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(tabs)'); // Allow guest access
      }
    }
  }, [isLoading, isAuthenticated, hasCompletedOnboarding]);

  return <LoadingScreen />;
}
