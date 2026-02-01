import { supabase } from '../supabase';
import { apiClient } from './client';

export const worldsApi = {
    // Get all worlds with user progress
    async getWorldsWithProgress(userId: string) {
        try {
            const worlds = await apiClient.executeWithRetry(async () => {
                return await supabase
                    .from('worlds')
                    .select('*')
                    .order('order_index');
            });

            const progress = await apiClient.executeWithRetry(async () => {
                return await supabase
                    .from('user_world_progress')
                    .select('*')
                    .eq('user_id', userId);
            });

            // Merge worlds with progress
            return worlds.map((world) => {
                const userProgress = progress?.find((p) => p.world_id === world.id);
                return {
                    ...world,
                    progress: userProgress?.progress_percentage || 0,
                    unlocked: userProgress?.is_unlocked || false,
                };
            });
        } catch (error: any) {
            console.error('Failed to load worlds:', error);
            throw new Error('Failed to load learning paths');
        }
    },

    // Get world by ID
    async getWorld(worldId: string) {
        try {
            const data = await apiClient.executeWithRetry(async () => {
                return await supabase
                    .from('worlds')
                    .select('*')
                    .eq('id', worldId)
                    .single();
            });

            return data;
        } catch (error: any) {
            console.error('Failed to load world:', error);
            throw new Error('Failed to load world details');
        }
    },

    // Update world progress
    async updateWorldProgress(userId: string, worldId: string, progressPercentage: number) {
        try {
            const data = await apiClient.executeWithRetry(async () => {
                return await supabase
                    .from('user_world_progress')
                    .upsert({
                        user_id: userId,
                        world_id: worldId,
                        progress_percentage: progressPercentage,
                        completed_at: progressPercentage === 100 ? new Date().toISOString() : null,
                    })
                    .select()
                    .single();
            });

            // If world is completed, unlock next world
            if (progressPercentage === 100) {
                try {
                    const currentWorld = await apiClient.executeWithRetry(async () => {
                        return await supabase
                            .from('worlds')
                            .select('order_index')
                            .eq('id', worldId)
                            .single();
                    });

                    if (currentWorld) {
                        const nextWorld = await apiClient.executeWithRetry(async () => {
                            return await supabase
                                .from('worlds')
                                .select('id')
                                .eq('order_index', currentWorld.order_index + 1)
                                .maybeSingle();
                        });

                        if (nextWorld) {
                            await apiClient.executeWithRetry(async () => {
                                return await supabase
                                    .from('user_world_progress')
                                    .upsert({
                                        user_id: userId,
                                        world_id: nextWorld.id,
                                        is_unlocked: true,
                                    });
                            });
                        }
                    }
                } catch (unlockError) {
                    console.warn('Failed to unlock next world:', unlockError);
                    // Don't fail the main operation if unlocking fails
                }
            }

            return data;
        } catch (error: any) {
            console.error('Failed to update world progress:', error);
            throw new Error('Failed to update progress');
        }
    },
};
