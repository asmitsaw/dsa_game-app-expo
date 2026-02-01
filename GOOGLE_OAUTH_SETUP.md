# Google OAuth Configuration Guide

## ✅ Implementation Complete!

Google OAuth is now fully integrated using `expo-auth-session`. Here's what you need to configure:

## Step 1: Get Google Client IDs

### For Web Client ID (Required)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create one)
3. Go to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. Select **Web application**
6. Add authorized redirect URIs:
   ```
   https://auth.expo.io/@your-username/dsa-gamified
   ```
7. Copy the **Client ID**

### For Android Client ID (Optional)

1. In the same **Credentials** page
2. Click **Create Credentials** > **OAuth client ID**
3. Select **Android**
4. Package name: `com.dsagamified.app`
5. Get SHA-1 certificate fingerprint:
   ```bash
   # For development
   keytool -keystore ~/.android/debug.keystore -list -v -alias androiddebugkey
   # Password: android
   ```
6. Copy the **Client ID**

### For iOS Client ID (Optional)

1. In the same **Credentials** page
2. Click **Create Credentials** > **OAuth client ID**
3. Select **iOS**
4. Bundle ID: `com.dsagamified.app`
5. Copy the **Client ID**

## Step 2: Update .env File

Add your Client IDs to `.env`:

```env
# Supabase
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Google OAuth - Required
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=123456789-abcdef.apps.googleusercontent.com

# Optional: Use if you created platform-specific IDs
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=123456789-android.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=123456789-ios.apps.googleusercontent.com

EXPO_PUBLIC_APP_ENV=development
```

**Note:** If you don't set Android/iOS specific IDs, the hook will use the Web Client ID for all platforms.

## Step 3: Configure Supabase

1. Go to Supabase Dashboard > **Authentication** > **Providers**
2. Find **Google** and enable it
3. Add your **Client ID** (Web Client ID)
4. Add your **Client Secret** (from Google Cloud Console)
5. Click **Save**

## Step 4: Test Google OAuth

### In Expo Go (Development)

1. Make sure your `.env` has the Web Client ID
2. Run `npm start`
3. Open app in Expo Go
4. Go to Login screen
5. Tap "Continue with Google"
6. Browser will open for Google sign-in
7. After signing in, you'll be redirected back to the app

### On Physical Device (Production)

For production builds, you'll need to:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build for Android
eas build --platform android --profile preview

# Build for iOS
eas build --platform ios --profile preview
```

## How It Works

1. **User taps "Continue with Google"**
2. `useGoogleAuth` hook calls `promptAsync()`
3. Opens browser with Google OAuth flow
4. User signs in with Google
5. Google returns ID token and access token
6. Hook exchanges token with Supabase using `signInWithIdToken()`
7. Creates profile if doesn't exist
8. Updates Zustand store
9. Navigates to home screen

## Troubleshooting

### "Google sign-in was cancelled"
- User closed the browser before completing sign-in
- Try again

### "Invalid client ID"
- Check that Client ID in `.env` matches Google Cloud Console
- Make sure there are no extra spaces
- Restart Metro bundler: `npx expo start -c`

### "Redirect URI mismatch"
- Add `https://auth.expo.io/@your-username/dsa-gamified` to Google Cloud Console
- Replace `your-username` with your Expo username
- Find it by running: `npx expo whoami`

### "Profile creation failed"
- Check Supabase RLS policies
- Make sure `profiles` table allows inserts
- Check Supabase logs for errors

## Testing Checklist

- [ ] Web Client ID added to `.env`
- [ ] Google provider enabled in Supabase
- [ ] Client ID and Secret added to Supabase
- [ ] Redirect URI added to Google Cloud Console
- [ ] App restarted after `.env` changes
- [ ] "Continue with Google" button visible
- [ ] Button opens Google sign-in page
- [ ] After sign-in, redirects back to app
- [ ] User profile created in database
- [ ] Navigates to home screen
- [ ] User data visible in profile

## Production Deployment

When deploying to production:

1. Create production OAuth credentials in Google Cloud Console
2. Add production redirect URIs
3. Update `.env` with production Client IDs
4. Build with EAS: `eas build --platform all --profile production`
5. Submit to App Store / Play Store

## Additional Resources

- [Expo Auth Session Docs](https://docs.expo.dev/versions/latest/sdk/auth-session/)
- [Google OAuth Setup](https://docs.expo.dev/guides/authentication/#google)
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth/social-login/auth-google)

---

**Google OAuth is now ready to use! 🎉**

Just add your Client ID to `.env` and tap "Continue with Google" to test it!
