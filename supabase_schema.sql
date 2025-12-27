-- KyraQuest Database Schema for Supabase
-- Run this SQL in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    privy_id TEXT UNIQUE NOT NULL,
    wallet_address TEXT,
    email TEXT,
    username TEXT,
    xp INTEGER DEFAULT 0,
    streak_count INTEGER DEFAULT 0,
    trust_level TEXT DEFAULT 'bronze',
    last_checkin_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quests table
CREATE TABLE IF NOT EXISTS quests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    reward_type TEXT NOT NULL, -- 'token', 'nft', 'xp'
    reward_amount TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    qr_code TEXT UNIQUE NOT NULL,
    rarity TEXT DEFAULT 'common', -- 'common', 'rare', 'epic', 'legendary'
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    max_claims INTEGER DEFAULT 100,
    current_claims INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Quests (tracking quest completion)
CREATE TABLE IF NOT EXISTS user_quests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    quest_id UUID REFERENCES quests(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'claimed', -- 'claimed', 'pending', 'failed'
    claimed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    transaction_hash TEXT,
    UNIQUE(user_id, quest_id)
);

-- Rewards (inventory)
CREATE TABLE IF NOT EXISTS rewards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    quest_id UUID REFERENCES quests(id) ON DELETE SET NULL,
    type TEXT NOT NULL, -- 'token', 'nft', 'badge', 'xp'
    name TEXT NOT NULL,
    amount TEXT,
    image_url TEXT,
    metadata JSONB,
    claimed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily Check-ins
CREATE TABLE IF NOT EXISTS daily_checkins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    checkin_date DATE NOT NULL,
    streak_count INTEGER DEFAULT 1,
    reward_xp INTEGER DEFAULT 10,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, checkin_date)
);

-- Spin Rewards
CREATE TABLE IF NOT EXISTS spin_rewards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reward_type TEXT NOT NULL,
    reward_amount TEXT NOT NULL,
    spin_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Push Notification Tokens
CREATE TABLE IF NOT EXISTS notification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,
    platform TEXT NOT NULL, -- 'ios', 'android'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_privy_id ON users(privy_id);
CREATE INDEX IF NOT EXISTS idx_users_wallet ON users(wallet_address);
CREATE INDEX IF NOT EXISTS idx_quests_active ON quests(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_quests_location ON quests(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_quests_expiry ON quests(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_user_quests_user ON user_quests(user_id);
CREATE INDEX IF NOT EXISTS idx_user_quests_quest ON user_quests(quest_id);
CREATE INDEX IF NOT EXISTS idx_rewards_user ON rewards(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_checkins_user ON daily_checkins(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_tokens_user ON notification_tokens(user_id);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quests_updated_at BEFORE UPDATE ON quests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_tokens_updated_at BEFORE UPDATE ON notification_tokens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample mock quest data (optional - for testing)
-- You can populate this yourself with real data

COMMENT ON TABLE users IS 'User accounts from Privy authentication';
COMMENT ON TABLE quests IS 'Available quests with location and rewards';
COMMENT ON TABLE user_quests IS 'Tracks which quests users have claimed';
COMMENT ON TABLE rewards IS 'User inventory of claimed rewards';
COMMENT ON TABLE daily_checkins IS 'Daily check-in streak tracking';
COMMENT ON TABLE spin_rewards IS 'Spin-to-earn reward history';
COMMENT ON TABLE notification_tokens IS 'Push notification device tokens';
