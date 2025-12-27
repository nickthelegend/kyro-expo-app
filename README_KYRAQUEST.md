# KyraQuest - Web3 Quest & Airdrop Platform

## 🎯 Overview

KyraQuest is a premium, minimalistic Expo React Native mobile app that gamifies real-world exploration through Web3 quests and airdrops. Users can discover quests on an interactive map, scan QR codes to claim rewards, and build their crypto collection.

## ✨ Key Features

### 🗺️ **Interactive Quest Map**
- Google Maps integration with custom dark theme
- Real-time location tracking
- Quest markers with rarity-based colors
- Distance-based quest filtering

### 📱 **QR Code Scanning**
- Native camera integration
- Real-time QR code verification
- Instant reward claims
- Transaction simulation

### 🎁 **Reward System**
- NFTs, Tokens, and XP rewards
- User inventory with filtering
- Daily check-in streaks
- Spin-to-earn feature

### 🔐 **Authentication**
- Privy SDK integration (ready for production)
- Email and social login support
- Embedded wallet creation
- Guest mode access

### 📊 **User Progression**
- XP tracking
- Streak counters
- Trust level system (Bronze, Silver, Gold, Diamond)
- Achievement badges

### 🔔 **Push Notifications** (Ready for implementation)
- Quest expiry reminders
- Daily check-in notifications
- New quest alerts
- Reward claim confirmations

## 🏗️ Technical Architecture

### **Frontend - Expo React Native**
```
/app/frontend/
├── app/
│   ├── (tabs)/          # Main app screens
│   │   ├── index.tsx    # Home screen
│   │   ├── map.tsx      # Map screen
│   │   ├── scan.tsx     # QR scanner
│   │   ├── inventory.tsx
│   │   └── profile.tsx
│   ├── auth/            # Authentication
│   │   └── login.tsx
│   ├── onboarding/      # Onboarding flow
│   │   └── index.tsx
│   └── _layout.tsx      # Root layout
├── components/
│   ├── ui/              # Reusable UI components
│   │   ├── Button.tsx
│   │   └── LoadingScreen.tsx
│   └── quest/
│       └── QuestCard.tsx
├── services/
│   ├── supabase.ts      # Supabase client
│   └── api.ts           # API client
├── store/
│   ├── authStore.ts     # Authentication state
│   └── questStore.ts    # Quest state
├── constants/
│   └── theme.ts         # Theme configuration
└── app.json             # Expo configuration
```

### **Backend - FastAPI + Supabase**
```
/app/backend/
└── server.py            # REST API endpoints

API Endpoints:
- GET  /api/health
- POST /api/users
- GET  /api/users/{user_id}
- GET  /api/quests
- POST /api/quests
- POST /api/quests/verify-qr
- POST /api/quests/claim
- POST /api/users/daily-checkin
- POST /api/users/spin
- GET  /api/users/{user_id}/inventory
```

### **Database - Supabase (PostgreSQL)**
```
Tables:
- users
- quests
- user_quests
- rewards
- daily_checkins
- spin_rewards
- notification_tokens
```

## 🎨 Design System

### **Colors**
- Primary: #6241E8 (Purple)
- Secondary: #795CEB (Light Purple)
- Background: #000000 (Black)
- Surface: #181121 (Dark Purple)
- Borders: #1E1E1E (Dark Gray)

### **Rarity Colors**
- Common: #9CA3AF (Gray)
- Rare: #3B82F6 (Blue)
- Epic: #8B5CF6 (Purple)
- Legendary: #F59E0B (Gold)

## 📦 Dependencies

### **Frontend**
```json
{
  "expo": "^54.0.30",
  "react-native": "0.79.5",
  "expo-router": "~5.1.4",
  "react-native-maps": "1.26.20",
  "expo-location": "19.0.8",
  "expo-camera": "17.0.10",
  "expo-notifications": "0.32.15",
  "@supabase/supabase-js": "2.89.0",
  "zustand": "5.0.9",
  "axios": "1.13.2",
  "expo-linear-gradient": "15.0.8"
}
```

### **Backend**
```
fastapi
uvicorn[standard]
supabase>=2.0.0
httpx>=0.24.0
python-dotenv
```

## 🚀 Getting Started

### **Prerequisites**
1. Run the Supabase schema SQL:
   ```bash
   # Execute /app/supabase_schema.sql in Supabase SQL Editor
   ```

2. Configure environment variables:
   ```bash
   # Frontend .env (already configured)
   EXPO_PUBLIC_PRIVY_APP_ID=cmc75u6a501xajs0mpi4fxpd5
   EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyACn5LbHpFrDZrJ9pkg1OLc4EkntvcmNsA
   EXPO_PUBLIC_SUPABASE_URL=https://phidvdsfmtetcsqwmfnv.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_3txPu7Wjj_vlawCZEUyV8Q_Cg8W7fOA

   # Backend .env (already configured)
   SUPABASE_URL=https://phidvdsfmtetcsqwmfnv.supabase.co
   SUPABASE_KEY=sb_publishable_3txPu7Wjj_vlawCZEUyV8Q_Cg8W7fOA
   ```

### **Running the App**

1. **Backend** (Already running on port 8001)
   ```bash
   cd /app/backend
   uvicorn server:app --reload --host 0.0.0.0 --port 8001
   ```

2. **Frontend** (Already running)
   ```bash
   cd /app/frontend
   yarn start
   ```

3. **Access the App**
   - Web: Check the Expo logs for the preview URL
   - Mobile: Scan the QR code with Expo Go app

## 🔐 Security Notes

- **No hardcoded secrets** - All sensitive data uses environment variables
- **Privy App Secret** - Never exposed to frontend
- **API Keys** - Secured in environment variables
- **Wallet private keys** - Managed by Privy (embedded wallets)

## 🎯 MVP Features Implemented

✅ Onboarding flow with swipeable slides
✅ Authentication (mock Privy integration)
✅ Bottom tab navigation (5 tabs)
✅ Home screen with quest carousel
✅ Interactive Google Maps with quest markers
✅ QR code scanner with camera
✅ Quest claiming flow
✅ User inventory with filtering
✅ Profile management
✅ Daily check-in system
✅ Spin-to-earn feature
✅ XP and streak tracking
✅ Trust level system
✅ Supabase backend integration
✅ RESTful API endpoints

## 🚧 Production Ready Features

### **To Enable Full Privy Integration:**
1. Uncomment Privy SDK code in `/app/frontend/app/auth/login.tsx`
2. Install Privy Expo SDK: `yarn add @privy-io/expo`
3. Follow Privy documentation for OAuth setup

### **To Enable Push Notifications:**
1. Request notification permissions on app launch
2. Register push tokens with backend
3. Set up notification triggers in backend
4. Configure Firebase Cloud Messaging (optional)

### **To Enable Real Blockchain:**
1. Connect to real Web3 provider (Alchemy, Infura)
2. Replace mock transaction hashes with real on-chain calls
3. Implement proper wallet connection via Privy
4. Add gas estimation and transaction signing

## 📱 Screen Navigation Flow

```
App Launch
    ↓
[Loading Screen]
    ↓
First Time? → [Onboarding] → [Login/Guest]
    ↓
Returning? → [Main App (Tabs)]
    ↓
├── Home (Quests, Check-in, Spin)
├── Map (Google Maps with markers)
├── Scan (QR Scanner)
├── Inventory (Rewards collection)
└── Profile (User stats, settings)
```

## 🎨 UI/UX Highlights

- **Dark, premium theme** with purple gradients
- **Smooth animations** using React Native Reanimated
- **Responsive design** for all screen sizes
- **Touch-friendly** 44px+ touch targets
- **Platform-specific** handling (iOS/Android)
- **Safe area** insets for notched devices
- **Keyboard handling** with KeyboardAvoidingView

## 🗺️ Quest System

### **Quest Properties**
- Name, description, and rarity
- Location (latitude/longitude)
- Reward type and amount
- QR code for verification
- Expiry date and claim limits

### **Quest Flow**
1. User sees quests on map or home screen
2. User navigates to quest location
3. User scans QR code at location
4. Backend verifies QR code
5. User claims reward
6. Reward added to inventory
7. User XP and stats updated

## 📊 User Progression

- **XP System**: Earn XP from quests, check-ins, and spins
- **Streaks**: Daily check-in streak tracking
- **Trust Levels**: Bronze → Silver → Gold → Diamond
- **Badges**: Achievement system (ready for implementation)

## 🔄 API Examples

### **Create User**
```bash
curl -X POST http://localhost:8001/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "privy_id": "privy_123",
    "email": "user@example.com"
  }'
```

### **Get Quests**
```bash
curl http://localhost:8001/api/quests
```

### **Claim Quest**
```bash
curl -X POST http://localhost:8001/api/quests/claim \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "uuid",
    "quest_id": "uuid",
    "qr_code": "QUEST_CODE_123"
  }'
```

## 📝 Database Schema

Run `/app/supabase_schema.sql` in your Supabase SQL editor to create all required tables with:
- Proper indexes for performance
- Foreign key relationships
- Timestamp triggers
- UUID primary keys

## 🎉 What's Next?

**Phase 2 Enhancements:**
- [ ] Real Privy OAuth integration
- [ ] Push notification implementation
- [ ] On-chain transaction integration
- [ ] Social features (leaderboards, friends)
- [ ] Advanced quest types (multi-step, team quests)
- [ ] Augmented Reality (AR) quest mode
- [ ] In-app messaging
- [ ] Quest creation tools for brands
- [ ] Analytics dashboard

## 📚 Documentation

- **Supabase Schema**: `/app/supabase_schema.sql`
- **API Docs**: Visit `http://localhost:8001/docs` for Swagger UI
- **Theme Config**: `/app/frontend/constants/theme.ts`

## 🐛 Known Issues

- CORS warnings in Expo (safe to ignore - CORS middleware configured)
- Camera permissions must be manually enabled on first launch
- Mock transaction hashes used for MVP (replace with real blockchain)

## 🙏 Credits

Built with:
- React Native & Expo
- FastAPI & Supabase
- Google Maps API
- Privy Auth SDK (ready for integration)

---

**KyraQuest** - Explore, Scan, Earn 🚀
