# Backend Integration - Quick Start Guide

## 🚀 Getting Started

All backend connectivity has been enhanced with retry logic, caching, and real-time updates. Here's how to use it:

## 📦 Import Services

```typescript
// Import individual services
import { apiClient } from '@/lib/api/client';
import { dataSyncService } from '@/lib/services/data-sync';
import { realtimeService } from '@/lib/services/realtime';
import { useNetworkStatus } from '@/lib/hooks/useNetworkStatus';

// Or import all at once
import { 
  apiClient, 
  dataSyncService, 
  realtimeService, 
  useNetworkStatus 
} from '@/lib/services';
```

## 🔄 Making API Calls

### Before (Old Way)
```typescript
// ❌ No retry, no error handling
const { data, error } = await supabase.from('profiles').select('*');
if (error) throw error;
```

### After (New Way)
```typescript
// ✅ Automatic retry + better errors
const data = await apiClient.executeWithRetry(async () => {
  return await supabase.from('profiles').select('*');
});
```

## 💾 Using Cache

```typescript
import { dataSyncService, CACHE_KEYS, CACHE_DURATION } from '@/lib/services';

// Get data with caching
const worlds = await dataSyncService.getCachedOrFetch(
  CACHE_KEYS.WORLDS,
  async () => {
    // Your fetch function
    return await worldsApi.getWorldsWithProgress(userId);
  },
  CACHE_DURATION.WORLDS
);

// Invalidate cache when data changes
await dataSyncService.invalidateCache(CACHE_KEYS.WORLDS);
```

## 📡 Real-time Subscriptions

```typescript
import { realtimeService } from '@/lib/services';

// In your component
useEffect(() => {
  if (userId) {
    // Subscribe to profile changes
    const unsubscribe = realtimeService.subscribeToProfile(
      userId,
      (updatedProfile) => {
        console.log('Profile updated:', updatedProfile);
        // Update your state
      }
    );

    // Cleanup on unmount
    return () => unsubscribe();
  }
}, [userId]);
```

## 📶 Network Status

```typescript
import { useNetworkStatus } from '@/lib/hooks/useNetworkStatus';

function MyComponent() {
  const { isBackendReachable, checkBackendConnectivity } = useNetworkStatus();

  if (!isBackendReachable) {
    return (
      <View>
        <Text>You're offline</Text>
        <Button onPress={checkBackendConnectivity}>Retry</Button>
      </View>
    );
  }

  return <OnlineContent />;
}
```

## 🛡️ Error Handling

```typescript
// Wrap your app with ErrorBoundary
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <YourApp />
    </ErrorBoundary>
  );
}
```

## 🎯 Common Patterns

### 1. Fetch with Loading & Error States
```typescript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  async function fetchData() {
    try {
      setLoading(true);
      const result = await apiClient.executeWithRetry(async () => {
        return await supabase.from('table').select('*');
      });
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  fetchData();
}, []);
```

### 2. Optimistic Updates
```typescript
async function updateProfile(newData) {
  // Update UI immediately
  setLocalProfile(newData);

  try {
    // Sync with backend
    await authApi.updateProfile(userId, newData);
  } catch (error) {
    // Revert on error
    setLocalProfile(oldData);
    alert('Update failed: ' + error.message);
  }
}
```

### 3. Prefetch Data
```typescript
// On login or app start
await dataSyncService.prefetchUserData(userId);
// Data is now cached and ready to use
```

## 📋 Checklist for New Features

When adding new backend functionality:

- [ ] Use `apiClient.executeWithRetry()` for all API calls
- [ ] Add try-catch blocks with user-friendly error messages
- [ ] Consider caching if data doesn't change frequently
- [ ] Set up real-time subscriptions for live data
- [ ] Handle loading and error states in UI
- [ ] Test offline behavior
- [ ] Clean up subscriptions on unmount

## 🔧 Configuration

### Environment Variables
```env
EXPO_PUBLIC_SUPABASE_URL=your_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key_here
```

### Supabase Setup
1. Enable Row Level Security (RLS)
2. Create required database functions
3. Enable Realtime on tables
4. Set up proper permissions

## 📚 API Reference

### apiClient
- `executeWithRetry(queryFn, retries?)` - Execute query with retry logic
- `checkConnection()` - Check backend connectivity

### dataSyncService
- `getCachedOrFetch(key, fetchFn, duration)` - Get cached or fresh data
- `clearCache(key)` - Clear specific cache
- `clearAllCaches()` - Clear all caches
- `prefetchUserData(userId)` - Prefetch user data
- `invalidateCache(key)` - Invalidate cache

### realtimeService
- `subscribeToProfile(userId, callback)` - Subscribe to profile changes
- `subscribeToAchievements(userId, callback)` - Subscribe to achievements
- `subscribeToWorldProgress(userId, callback)` - Subscribe to world progress
- `subscribeToTopicProgress(userId, callback)` - Subscribe to topic progress
- `unsubscribeAll()` - Unsubscribe from all channels

### useNetworkStatus
- `isBackendReachable` - Boolean indicating backend status
- `isChecking` - Boolean indicating if check is in progress
- `lastChecked` - Date of last connectivity check
- `checkBackendConnectivity()` - Manually trigger check

## 🎓 Best Practices

1. **Always handle errors gracefully**
   ```typescript
   try {
     await apiCall();
   } catch (error) {
     console.error('Operation failed:', error);
     // Show user-friendly message
   }
   ```

2. **Use caching for frequently accessed data**
   ```typescript
   // Good for: worlds, achievements, static content
   // Bad for: real-time leaderboard, user progress
   ```

3. **Clean up subscriptions**
   ```typescript
   useEffect(() => {
     const unsub = realtimeService.subscribe(...);
     return () => unsub(); // Always cleanup!
   }, []);
   ```

4. **Provide feedback to users**
   ```typescript
   if (loading) return <LoadingSpinner />;
   if (error) return <ErrorMessage error={error} />;
   return <Content data={data} />;
   ```

## 🐛 Troubleshooting

### API calls failing
1. Check environment variables
2. Verify Supabase connection
3. Check console for detailed errors
4. Test backend connectivity: `await apiClient.checkConnection()`

### Cache not working
1. Verify cache keys are correct
2. Check cache duration settings
3. Clear cache and try again: `await dataSyncService.clearAllCaches()`

### Real-time not updating
1. Check Supabase Realtime is enabled
2. Verify RLS policies allow subscriptions
3. Check channel status: `realtimeService.getChannelStatus(channelName)`

## 💡 Tips

- Use `console.log` to debug - all services include logging
- Test offline mode by disabling network
- Monitor cache hit rates in development
- Use React DevTools to inspect state updates

## 📞 Need Help?

1. Check `BACKEND_GUIDE.md` for detailed documentation
2. Review `BACKEND_IMPROVEMENTS.md` for implementation details
3. Look at existing code examples in the app
4. Check console logs for detailed error messages

---

**Happy coding! 🚀**
