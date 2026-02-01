import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Colors } from '@/constants/theme';
import { authApi } from '@/lib/api';
import { dataSyncService } from '@/lib/services/data-sync';
import { realtimeService } from '@/lib/services/realtime';
import { useAppStore } from '@/lib/store';
import { useFonts } from 'expo-font';
import { Slot, SplashScreen, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({});
  const [authChecked, setAuthChecked] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const setUser = useAppStore((state) => state.setUser);
  const setAuthenticated = useAppStore((state) => state.setAuthenticated);
  const user = useAppStore((state) => state.user);

  useEffect(() => {
    if (error) {
      console.error('Font loading error:', error);
      setInitError('Failed to load fonts');
    }
  }, [error]);

  // Check for existing session on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const session = await authApi.getSession();
        if (session?.user) {
          // Load user profile
          const profile = await authApi.getUserProfile(session.user.id);
          if (profile) {
            setUser(profile);
            setAuthenticated(true);

            // Prefetch user data in background
            dataSyncService.prefetchUserData(session.user.id).catch(err => {
              console.warn('Failed to prefetch user data:', err);
            });
          }
        }
      } catch (error) {
        console.error('Session check failed:', error);
        // Don't set error state - just mark as not authenticated
        setAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    }

    checkSession();

    // Listen to auth changes
    const { data: { subscription } } = authApi.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);

      if (event === 'SIGNED_IN' && session?.user) {
        try {
          const profile = await authApi.getUserProfile(session.user.id);
          if (profile) {
            setUser(profile);
            setAuthenticated(true);
          }
        } catch (error) {
          console.error('Failed to load profile after sign in:', error);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setAuthenticated(false);
        await dataSyncService.clearAllCaches();
        realtimeService.unsubscribeAll();
      } else if (event === 'TOKEN_REFRESHED') {
        console.log('Token refreshed successfully');
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Set up real-time subscriptions when user is authenticated
  useEffect(() => {
    if (user?.id) {
      // Subscribe to profile changes
      const unsubProfile = realtimeService.subscribeToProfile(user.id, (updatedProfile) => {
        console.log('Profile updated via realtime:', updatedProfile);
      });

      // Subscribe to achievement unlocks
      const unsubAchievements = realtimeService.subscribeToAchievements(user.id, (achievement) => {
        console.log('New achievement unlocked:', achievement);
        // You can show a toast notification here
      });

      // Subscribe to progress changes
      const unsubProgress = realtimeService.subscribeToWorldProgress(user.id, (progress) => {
        console.log('Progress updated:', progress);
      });

      return () => {
        unsubProfile();
        unsubAchievements();
        unsubProgress();
      };
    }
  }, [user?.id]);

  // Auto-refresh session periodically
  useEffect(() => {
    if (isAuthenticated) {
      const interval = setInterval(async () => {
        try {
          await authApi.refreshSession();
        } catch (error) {
          console.error('Failed to refresh session:', error);
        }
      }, 15 * 60 * 1000); // Every 15 minutes

      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (loaded && authChecked) {
      SplashScreen.hideAsync();

      // Navigate based on auth status
      setTimeout(() => {
        if (!isAuthenticated) {
          router.replace('/welcome');
        }
      }, 100);
    }
  }, [loaded, authChecked, isAuthenticated]);

  if (!loaded || !authChecked) {
    return <Slot />; // Render Slot to ensure navigator is mounted
  }

  if (initError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>⚠️</Text>
        <Text style={styles.errorMessage}>{initError}</Text>
        <Text style={styles.errorHint}>Please restart the app</Text>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <Slot />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 20,
  },
  errorText: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorMessage: {
    fontSize: 18,
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorHint: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
