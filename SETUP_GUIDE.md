# 🚀 KyraQuest Setup Guide

## ✅ What's Been Done

### 1. **Complete Mobile App Built**
- ✅ Expo React Native app with TypeScript
- ✅ 5-tab navigation (Home, Map, Scan, Inventory, Profile)
- ✅ Onboarding flow
- ✅ Authentication screens (ready for Privy)
- ✅ Premium dark theme with purple gradients
- ✅ All UI components created

### 2. **Backend API Ready**
- ✅ FastAPI server running on port 8001
- ✅ Supabase integration configured
- ✅ 11 REST API endpoints implemented
- ✅ Quest management system
- ✅ User progression tracking
- ✅ Reward claiming logic

### 3. **Integrations Configured**
- ✅ Google Maps API key set
- ✅ Supabase credentials configured
- ✅ Privy App ID ready
- ✅ Environment variables set

## 📋 Your Next Steps

### Step 1: Create Supabase Database Tables ⚡ REQUIRED

**Go to your Supabase Dashboard:**
1. Visit: https://supabase.com/dashboard/project/phidvdsfmtetcsqwmfnv
2. Navigate to: **SQL Editor** (left sidebar)
3. Click: **New Query**
4. Copy the entire contents of `/app/supabase_schema.sql`
5. Paste into the SQL editor
6. Click: **Run** (or press Ctrl+Enter)

This creates all 7 tables with proper relationships and indexes.

### Step 2: Populate Sample Quest Data (Optional but Recommended)

After running the schema, add some test quests:

```sql
-- Sample Quest Data
INSERT INTO quests (name, description, reward_type, reward_amount, latitude, longitude, qr_code, rarity, is_active, max_claims)
VALUES
  ('Downtown Discovery', 'Find the hidden treasure in downtown', 'token', '50', 37.7749, -122.4194, 'QUEST_DT_001', 'common', true, 100),
  ('Golden Gate Challenge', 'Complete the Golden Gate quest', 'nft', '1', 37.8199, -122.4783, 'QUEST_GG_002', 'rare', true, 50),
  ('Tech Hub Hunt', 'Explore the tech district', 'xp', '100', 37.7849, -122.4094, 'QUEST_TH_003', 'epic', true, 75),
  ('Legendary Bay Quest', 'Master the bay area challenge', 'token', '500', 37.8044, -122.2712, 'QUEST_LB_004', 'legendary', true, 10);
```

### Step 3: Test the App 🎉

**Backend API:**
- API Docs: http://localhost:8001/docs (Swagger UI)
- Health Check: http://localhost:8001/api/health
- Get Quests: http://localhost:8001/api/quests

**Frontend:**
- Check Expo logs for the preview URL
- Scan QR code with Expo Go app on your phone
- Or open web preview

## 🧪 Testing the Complete Flow

### Test 1: User Registration
```bash
curl -X POST http://localhost:8001/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "privy_id": "test_user_123",
    "email": "test@kyraquest.com",
    "username": "TestExplorer"
  }'
```

### Test 2: Get Available Quests
```bash
curl http://localhost:8001/api/quests
```

### Test 3: Verify QR Code
```bash
curl "http://localhost:8001/api/quests/verify-qr?qr_code=QUEST_DT_001"
```

### Test 4: Claim Quest (use actual user_id from Step 1)
```bash
curl -X POST http://localhost:8001/api/quests/claim \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "your-user-uuid-from-step-1",
    "quest_id": "quest-uuid-from-step-2",
    "qr_code": "QUEST_DT_001"
  }'
```

### Test 5: Daily Check-in
```bash
curl -X POST http://localhost:8001/api/users/daily-checkin \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "your-user-uuid"
  }'
```

### Test 6: Spin Wheel
```bash
curl -X POST http://localhost:8001/api/users/spin \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "your-user-uuid"
  }'
```

### Test 7: Get User Inventory
```bash
curl http://localhost:8001/api/users/your-user-uuid/inventory
```

## 📱 Mobile App Features

### Already Working:
✅ Onboarding slides (4 screens)
✅ Login screen with email input
✅ Home screen with quest carousel
✅ Daily check-in button
✅ Spin-to-earn button
✅ User stats display (XP, streak, trust level)
✅ Map with Google Maps integration
✅ QR scanner with camera
✅ Inventory with filtering
✅ Profile with user info and settings
✅ Guest mode access

### Ready to Integrate:
🔧 **Privy Authentication:**
- SDK: `@privy-io/expo` (add to package.json)
- Update: `/app/frontend/app/auth/login.tsx`
- Enable: Email, Google, Twitter OAuth

🔧 **Push Notifications:**
- Request permissions on app launch
- Register tokens with backend
- Configure notification triggers

🔧 **Real Blockchain:**
- Connect Privy embedded wallet
- Replace mock transaction hashes
- Add real on-chain claims

## 🎨 Customization

### Change Theme Colors
Edit `/app/frontend/constants/theme.ts`:
```typescript
export const Colors = {
  primary: '#6241E8',      // Your brand color
  secondary: '#795CEB',    // Accent color
  background: '#000000',   // Background
  // ... more colors
};
```

### Add New Quest Types
Update `/app/backend/server.py`:
```python
class QuestCreate(BaseModel):
    reward_type: str  # Add new types: 'badge', 'ticket', etc.
```

### Modify Map Style
Edit `/app/frontend/app/(tabs)/map.tsx`:
```typescript
const darkMapStyle = [
  // Customize Google Maps appearance
];
```

## 🔒 Security Checklist

- ✅ No hardcoded secrets
- ✅ Environment variables used everywhere
- ✅ API keys secured
- ✅ CORS configured properly
- ⚠️ Add rate limiting for production
- ⚠️ Add authentication middleware
- ⚠️ Enable HTTPS only

## 🐛 Troubleshooting

### Issue: "Table not found" error
**Solution:** Run the Supabase SQL schema (Step 1 above)

### Issue: Map not showing
**Solution:** Verify Google Maps API key is correct and has required APIs enabled:
- Maps SDK for Android
- Maps SDK for iOS
- Places API

### Issue: Camera not working
**Solution:** 
- Grant camera permissions in device settings
- Check app.json has camera plugin configured

### Issue: Location not working
**Solution:**
- Enable location services on device
- Grant location permissions in app settings

## 📚 Resources

- **Expo Docs**: https://docs.expo.dev
- **Supabase Docs**: https://supabase.com/docs
- **Privy Docs**: https://docs.privy.io
- **Google Maps API**: https://developers.google.com/maps

## 🎯 Production Checklist

Before going live:
- [ ] Run Supabase schema
- [ ] Add real quest data
- [ ] Enable Privy OAuth
- [ ] Set up push notifications
- [ ] Configure real blockchain integration
- [ ] Add rate limiting
- [ ] Set up error tracking (Sentry)
- [ ] Enable analytics
- [ ] Create app icons and splash screens
- [ ] Submit to App Store / Play Store

## 💡 Tips

1. **Test on Real Device:** Use Expo Go app for best experience
2. **Mock Data:** The app works with mock data initially
3. **Incremental:** Add features one at a time
4. **Logs:** Check backend logs for API errors
5. **Community:** Join Expo and React Native communities for help

## 🎉 You're Ready!

Your KyraQuest app is fully built and ready to test. Just run the Supabase schema and start exploring!

Need help? Check the README or API docs at http://localhost:8001/docs

---

**Happy Building! 🚀**
