# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Supabase

### Create Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details and wait for provisioning

### Run Database Schema
1. Go to Supabase Dashboard > SQL Editor
2. Create a new query
3. Copy and paste contents from `supabase/schema.sql`
4. Click "Run"
5. Create another new query
6. Copy and paste contents from `supabase/seed.sql`
7. Click "Run"

### Enable Google OAuth (Optional)
1. Go to Authentication > Providers
2. Click on "Google"
3. Toggle "Enable"
4. Add your Google Client ID and Secret
5. Save

## Step 3: Configure Environment Variables

1. Copy the example file:
```bash
cp .env.example .env
```

2. Get your Supabase credentials:
   - Go to Supabase Dashboard > Settings > API
   - Copy "Project URL" → paste as `EXPO_PUBLIC_SUPABASE_URL`
   - Copy "anon public" key → paste as `EXPO_PUBLIC_SUPABASE_ANON_KEY`

3. (Optional) Add Google OAuth:
   - Go to Google Cloud Console > Credentials
   - Copy Web Client ID → paste as `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

Your `.env` should look like:
```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxxxx.apps.googleusercontent.com
EXPO_PUBLIC_APP_ENV=development
```

## Step 4: Run the App

```bash
npm start
```

Then:
- Press `a` for Android
- Press `i` for iOS (macOS only)
- Press `w` for Web
- Scan QR code with Expo Go app

## Step 5: Create an Account

1. App will open to Welcome screen
2. Tap "Get Started"
3. Complete onboarding (select skill level and goal)
4. Sign up with email and password
5. Login with your credentials
6. Start learning!

## Troubleshooting

**Can't connect to Supabase?**
- Double-check your `.env` file
- Make sure Supabase project is active
- Restart the Expo server: `npx expo start -c`

**Google OAuth not working?**
- Verify Client ID in `.env`
- Check Google Cloud Console settings
- Make sure redirect URI is configured

**App crashes?**
- Clear cache: `npx expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## Next Steps

- Explore the DSA Roadmap
- Solve your first problem
- Check the Leaderboard
- Earn achievements!

For detailed documentation, see [README.md](README.md)
