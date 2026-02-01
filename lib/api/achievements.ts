import { supabase } from '../supabase';

export const achievementsApi = {
    // Get all achievements
    async getAllAchievements() {
        const { data, error } = await supabase
            .from('achievements')
            .select('*')
            .order('created_at');

        if (error) throw error;
        return data;
    },

    // Get user achievements
    async getUserAchievements(userId: string) {
        const { data, error } = await supabase
            .from('user_achievements')
            .select(`
        *,
        achievements(*)
      `)
            .eq('user_id', userId)
            .order('earned_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    // Get user progress on all achievements
    async getUserAchievementProgress(userId: string) {
        const allAchievementsResult = await this.getAllAchievements();
        const userAchievementsResult = await this.getUserAchievements(userId);

        const earnedIds = new Set(userAchievementsResult?.map((a: any) => a.achievement_id) || []);

        return allAchievementsResult?.map((achievement: any) => ({
            ...achievement,
            earned: earnedIds.has(achievement.id),
            earnedAt: userAchievementsResult?.find((a: any) => a.achievement_id === achievement.id)?.earned_at,
        }));
    },
};
