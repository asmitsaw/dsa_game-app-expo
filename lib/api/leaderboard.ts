import { supabase } from '../supabase';

export const leaderboardApi = {
    // Get global leaderboard
    async getGlobalLeaderboard(limit: number = 100) {
        const { data, error } = await supabase
            .from('leaderboard')
            .select('*')
            .limit(limit);

        if (error) throw error;
        return data;
    },

    // Get user rank
    async getUserRank(userId: string) {
        const { data, error } = await supabase
            .from('leaderboard')
            .select('rank')
            .eq('id', userId)
            .single();

        if (error) throw error;
        return data?.rank || 0;
    },

    // Get weekly leaderboard (based on XP gained this week)
    async getWeeklyLeaderboard(limit: number = 100) {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const { data, error } = await supabase
            .from('submissions')
            .select(`
        user_id,
        xp_earned,
        profiles!inner(full_name, avatar)
      `)
            .eq('status', 'accepted')
            .gte('created_at', oneWeekAgo.toISOString());

        if (error) throw error;

        // Aggregate XP by user
        const userXPMap = new Map();
        data?.forEach((submission: any) => {
            const userId = submission.user_id;
            const currentXP = userXPMap.get(userId) || { xp: 0, profile: submission.profiles };
            userXPMap.set(userId, {
                xp: currentXP.xp + submission.xp_earned,
                profile: submission.profiles,
            });
        });

        // Convert to array and sort
        const leaderboard = Array.from(userXPMap.entries())
            .map(([userId, data]: [string, any]) => ({
                id: userId,
                full_name: data.profile.full_name,
                avatar: data.profile.avatar,
                xp: data.xp,
            }))
            .sort((a, b) => b.xp - a.xp)
            .slice(0, limit)
            .map((user, index) => ({
                ...user,
                rank: index + 1,
            }));

        return leaderboard;
    },

    // Refresh leaderboard materialized view
    async refreshLeaderboard() {
        const { error } = await supabase.rpc('refresh_leaderboard');
        if (error) throw error;
    },
};
