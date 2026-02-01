import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase';

/**
 * Data sync service for caching and offline support
 */

const CACHE_KEYS = {
    USER_PROFILE: 'cache:user_profile',
    WORLDS: 'cache:worlds',
    ACHIEVEMENTS: 'cache:achievements',
    LEADERBOARD: 'cache:leaderboard',
    DAILY_CHALLENGE: 'cache:daily_challenge',
    LAST_SYNC: 'cache:last_sync',
};

const CACHE_DURATION = {
    USER_PROFILE: 5 * 60 * 1000, // 5 minutes
    WORLDS: 30 * 60 * 1000, // 30 minutes
    ACHIEVEMENTS: 60 * 60 * 1000, // 1 hour
    LEADERBOARD: 5 * 60 * 1000, // 5 minutes
    DAILY_CHALLENGE: 60 * 60 * 1000, // 1 hour
};

interface CachedData<T> {
    data: T;
    timestamp: number;
}

class DataSyncService {
    /**
     * Get cached data if valid, otherwise fetch fresh data
     */
    async getCachedOrFetch<T>(
        cacheKey: string,
        fetchFn: () => Promise<T>,
        cacheDuration: number
    ): Promise<T> {
        try {
            // Try to get from cache first
            const cached = await this.getFromCache<T>(cacheKey);

            if (cached && this.isCacheValid(cached.timestamp, cacheDuration)) {
                return cached.data;
            }

            // Cache miss or expired, fetch fresh data
            const freshData = await fetchFn();
            await this.saveToCache(cacheKey, freshData);
            return freshData;
        } catch (error) {
            // If fetch fails, return stale cache if available
            const cached = await this.getFromCache<T>(cacheKey);
            if (cached) {
                console.warn('Using stale cache due to fetch error:', error);
                return cached.data;
            }
            throw error;
        }
    }

    /**
     * Save data to cache
     */
    private async saveToCache<T>(key: string, data: T): Promise<void> {
        try {
            const cachedData: CachedData<T> = {
                data,
                timestamp: Date.now(),
            };
            await AsyncStorage.setItem(key, JSON.stringify(cachedData));
        } catch (error) {
            console.error('Failed to save to cache:', error);
        }
    }

    /**
     * Get data from cache
     */
    private async getFromCache<T>(key: string): Promise<CachedData<T> | null> {
        try {
            const cached = await AsyncStorage.getItem(key);
            return cached ? JSON.parse(cached) : null;
        } catch (error) {
            console.error('Failed to get from cache:', error);
            return null;
        }
    }

    /**
     * Check if cache is still valid
     */
    private isCacheValid(timestamp: number, duration: number): boolean {
        return Date.now() - timestamp < duration;
    }

    /**
     * Clear specific cache
     */
    async clearCache(key: string): Promise<void> {
        try {
            await AsyncStorage.removeItem(key);
        } catch (error) {
            console.error('Failed to clear cache:', error);
        }
    }

    /**
     * Clear all caches
     */
    async clearAllCaches(): Promise<void> {
        try {
            const keys = Object.values(CACHE_KEYS);
            await AsyncStorage.multiRemove(keys);
        } catch (error) {
            console.error('Failed to clear all caches:', error);
        }
    }

    /**
     * Prefetch and cache user data
     */
    async prefetchUserData(userId: string): Promise<void> {
        try {
            // Fetch user profile
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (profile) {
                await this.saveToCache(CACHE_KEYS.USER_PROFILE, profile);
            }

            // Fetch worlds with progress
            const { data: worlds } = await supabase
                .from('worlds')
                .select('*')
                .order('order_index');

            const { data: worldProgress } = await supabase
                .from('user_world_progress')
                .select('*')
                .eq('user_id', userId);

            if (worlds) {
                const worldsWithProgress = worlds.map(world => {
                    const progress = worldProgress?.find(p => p.world_id === world.id);
                    return {
                        ...world,
                        progress: progress?.progress_percentage || 0,
                        unlocked: progress?.is_unlocked || false,
                    };
                });
                await this.saveToCache(CACHE_KEYS.WORLDS, worldsWithProgress);
            }

            // Fetch achievements
            const { data: achievements } = await supabase
                .from('user_achievements')
                .select('*, achievements(*)')
                .eq('user_id', userId)
                .order('earned_at', { ascending: false });

            if (achievements) {
                await this.saveToCache(CACHE_KEYS.ACHIEVEMENTS, achievements);
            }

            // Update last sync time
            await AsyncStorage.setItem(CACHE_KEYS.LAST_SYNC, Date.now().toString());
        } catch (error) {
            console.error('Failed to prefetch user data:', error);
        }
    }

    /**
     * Get last sync time
     */
    async getLastSyncTime(): Promise<number | null> {
        try {
            const lastSync = await AsyncStorage.getItem(CACHE_KEYS.LAST_SYNC);
            return lastSync ? parseInt(lastSync, 10) : null;
        } catch {
            return null;
        }
    }

    /**
     * Invalidate cache for a specific key
     */
    async invalidateCache(key: string): Promise<void> {
        await this.clearCache(key);
    }
}

export const dataSyncService = new DataSyncService();
export { CACHE_DURATION, CACHE_KEYS };

