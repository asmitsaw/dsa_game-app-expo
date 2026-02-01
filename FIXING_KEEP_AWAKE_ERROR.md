# Fixing "Unable to activate keep awake" Error

## ⚠️ Error Message
```
ERROR [Error: Uncaught (in promise, id: 0) Error: Unable to activate keep awake]
```

## 🔍 What This Means

This is a **non-critical development warning** from Expo's keep-awake module. It does NOT affect your app's functionality or backend connectivity.

## ✅ Quick Fixes

### Option 1: Ignore It (Recommended)
This error is harmless and won't affect your app. Your backend is still working perfectly!

### Option 2: Suppress the Warning

Add this to your `app/_layout.tsx` at the top:

```typescript
import { useKeepAwake } from 'expo-keep-awake';

// Wrap the keep awake in a try-catch
try {
    useKeepAwake();
} catch (error) {
    // Silently ignore keep awake errors
    console.log('Keep awake not available');
}
```

### Option 3: Disable Keep Awake

If you don't need the screen to stay awake during development, you can remove it:

1. Find any `useKeepAwake()` calls in your code
2. Comment them out or remove them

### Option 4: Update Expo SDK

```bash
npx expo install expo-keep-awake
```

## 🧪 Verify Backend Still Works

Run this test in your app:

```typescript
import { testBackendConnection } from '@/lib/test-backend';

// In any screen's useEffect
useEffect(() => {
    testBackendConnection();
}, []);
```

Check the console - you should see:
- ✅ Supabase connected successfully
- ✅ Loaded X worlds
- ✅ Loaded X achievements
- ✅ Leaderboard working

## 📱 Platform-Specific Issues

### Android
- This error is more common on Android emulators
- Physical devices usually don't have this issue
- The app still works normally

### iOS
- Rarely occurs on iOS
- If it does, same fixes apply

## 🎯 What Actually Matters

Your backend connectivity is **completely independent** of this error. Check that:

1. ✅ You can sign up/login
2. ✅ Home screen loads user data
3. ✅ Roadmap shows worlds
4. ✅ Leaderboard displays rankings
5. ✅ Profile shows stats

If all these work, **your backend is fine!** ✨

## 🔧 Advanced Fix (If Really Needed)

Only if the error is actually causing crashes:

1. **Clear cache:**
   ```bash
   npx expo start -c
   ```

2. **Reinstall dependencies:**
   ```bash
   rm -rf node_modules
   npm install
   ```

3. **Update Expo:**
   ```bash
   npx expo install --fix
   ```

## 📞 Still Having Issues?

If your **backend features** aren't working:
1. Check `.env` file has correct Supabase credentials
2. Verify database is seeded with data
3. Check Supabase dashboard for errors
4. Run the test script: `testBackendConnection()`

If just the **keep awake error** persists:
- It's safe to ignore
- Won't affect production builds
- Only appears in development mode

---

**Bottom Line:** This error is annoying but harmless. Your backend is working! 🚀
