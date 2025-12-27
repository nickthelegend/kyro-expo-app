import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseKey = Constants.expoConfig?.extra?.supabaseKey || process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database types
export interface User {
  id: string;
  privy_id: string;
  wallet_address?: string;
  email?: string;
  username?: string;
  xp: number;
  streak_count: number;
  trust_level: string;
  last_checkin_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Quest {
  id: string;
  name: string;
  description?: string;
  reward_type: 'token' | 'nft' | 'xp';
  reward_amount: string;
  latitude: number;
  longitude: number;
  qr_code: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  expires_at?: string;
  is_active: boolean;
  max_claims: number;
  current_claims: number;
  created_at: string;
}

export interface Reward {
  id: string;
  user_id: string;
  quest_id?: string;
  type: string;
  name: string;
  amount?: string;
  image_url?: string;
  metadata?: any;
  claimed_at: string;
}

export interface UserQuest {
  id: string;
  user_id: string;
  quest_id: string;
  status: 'claimed' | 'pending' | 'failed';
  claimed_at: string;
  transaction_hash?: string;
}