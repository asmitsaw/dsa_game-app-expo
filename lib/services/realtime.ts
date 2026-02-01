import { RealtimeChannel } from '@supabase/supabase-js';
import { useAppStore, UserProfile } from '../store';
import { supabase } from '../supabase';

/**
 * Real-time subscription service for live updates
 */

type SubscriptionCallback = (payload: any) => void;

class RealtimeService {
    private channels: Map<string, RealtimeChannel> = new Map();

    /**
     * Subscribe to user profile changes
     */
    subscribeToProfile(userId: string, callback: SubscriptionCallback): () => void {
        const channelName = `profile:${userId}`;

        if (this.channels.has(channelName)) {
            this.unsubscribe(channelName);
        }

        const channel = supabase
            .channel(channelName)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'profiles',
                    filter: `id=eq.${userId}`,
                },
                (payload) => {
                    console.log('Profile updated:', payload);
                    callback(payload.new);

                    // Update store
                    if (payload.new) {
                        useAppStore.getState().setUser(payload.new as UserProfile);
                    }
                }
            )
            .subscribe();

        this.channels.set(channelName, channel);

        return () => this.unsubscribe(channelName);
    }

    /**
     * Subscribe to achievement unlocks
     */
    subscribeToAchievements(userId: string, callback: SubscriptionCallback): () => void {
        const channelName = `achievements:${userId}`;

        if (this.channels.has(channelName)) {
            this.unsubscribe(channelName);
        }

        const channel = supabase
            .channel(channelName)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'user_achievements',
                    filter: `user_id=eq.${userId}`,
                },
                async (payload) => {
                    console.log('New achievement unlocked:', payload);

                    // Fetch full achievement details
                    const { data: achievement } = await supabase
                        .from('achievements')
                        .select('*')
                        .eq('id', payload.new.achievement_id)
                        .single();

                    if (achievement) {
                        callback({
                            ...payload.new,
                            achievement,
                        });
                    }
                }
            )
            .subscribe();

        this.channels.set(channelName, channel);

        return () => this.unsubscribe(channelName);
    }

    /**
     * Subscribe to leaderboard changes
     */
    subscribeToLeaderboard(callback: SubscriptionCallback): () => void {
        const channelName = 'leaderboard';

        if (this.channels.has(channelName)) {
            this.unsubscribe(channelName);
        }

        const channel = supabase
            .channel(channelName)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'leaderboard',
                },
                (payload) => {
                    console.log('Leaderboard updated:', payload);
                    callback(payload);
                }
            )
            .subscribe();

        this.channels.set(channelName, channel);

        return () => this.unsubscribe(channelName);
    }

    /**
     * Subscribe to world progress changes
     */
    subscribeToWorldProgress(userId: string, callback: SubscriptionCallback): () => void {
        const channelName = `world_progress:${userId}`;

        if (this.channels.has(channelName)) {
            this.unsubscribe(channelName);
        }

        const channel = supabase
            .channel(channelName)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'user_world_progress',
                    filter: `user_id=eq.${userId}`,
                },
                (payload) => {
                    console.log('World progress updated:', payload);
                    callback(payload);
                }
            )
            .subscribe();

        this.channels.set(channelName, channel);

        return () => this.unsubscribe(channelName);
    }

    /**
     * Subscribe to topic progress changes
     */
    subscribeToTopicProgress(userId: string, callback: SubscriptionCallback): () => void {
        const channelName = `topic_progress:${userId}`;

        if (this.channels.has(channelName)) {
            this.unsubscribe(channelName);
        }

        const channel = supabase
            .channel(channelName)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'user_topic_progress',
                    filter: `user_id=eq.${userId}`,
                },
                (payload) => {
                    console.log('Topic progress updated:', payload);
                    callback(payload);
                }
            )
            .subscribe();

        this.channels.set(channelName, channel);

        return () => this.unsubscribe(channelName);
    }

    /**
     * Subscribe to daily challenge updates
     */
    subscribeToDailyChallenge(callback: SubscriptionCallback): () => void {
        const channelName = 'daily_challenge';

        if (this.channels.has(channelName)) {
            this.unsubscribe(channelName);
        }

        const channel = supabase
            .channel(channelName)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'daily_challenges',
                },
                (payload) => {
                    console.log('Daily challenge updated:', payload);
                    callback(payload);
                }
            )
            .subscribe();

        this.channels.set(channelName, channel);

        return () => this.unsubscribe(channelName);
    }

    /**
     * Unsubscribe from a specific channel
     */
    private unsubscribe(channelName: string): void {
        const channel = this.channels.get(channelName);
        if (channel) {
            supabase.removeChannel(channel);
            this.channels.delete(channelName);
        }
    }

    /**
     * Unsubscribe from all channels
     */
    unsubscribeAll(): void {
        this.channels.forEach((channel, name) => {
            supabase.removeChannel(channel);
        });
        this.channels.clear();
    }

    /**
     * Get channel status
     */
    getChannelStatus(channelName: string): string | null {
        const channel = this.channels.get(channelName);
        return channel?.state || null;
    }
}

export const realtimeService = new RealtimeService();
