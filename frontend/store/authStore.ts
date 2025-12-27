import { create } from 'zustand';

interface User {
  id: string;
  privy_id: string;
  wallet_address?: string;
  email?: string;
  username?: string;
  xp: number;
  streak_count: number;
  trust_level: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  
  setUser: (user: User | null) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  hasCompletedOnboarding: false,
  
  setUser: (user) => set({ user }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  setLoading: (isLoading) => set({ isLoading }),
  setHasCompletedOnboarding: (completed) => set({ hasCompletedOnboarding: completed }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));