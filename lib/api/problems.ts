import { supabase } from '../supabase';

export const problemsApi = {
    // Get problem by ID
    async getProblem(problemId: string) {
        const { data, error } = await supabase
            .from('problems')
            .select('*')
            .eq('id', problemId)
            .single();

        if (error) throw error;
        return data;
    },

    // Submit solution
    async submitSolution(
        userId: string,
        problemId: string,
        code: string,
        language: string,
        status: 'accepted' | 'wrong_answer' | 'runtime_error' | 'time_limit',
        testCasesPassed: number,
        totalTestCases: number,
        executionTime?: number
    ) {
        // Get problem XP reward
        const { data: problem } = await supabase
            .from('problems')
            .select('xp_reward, topic_id')
            .eq('id', problemId)
            .single();

        const xpEarned = status === 'accepted' ? (problem?.xp_reward || 10) : 0;

        // Create submission
        const { data: submission, error: submissionError } = await supabase
            .from('submissions')
            .insert({
                user_id: userId,
                problem_id: problemId,
                code,
                language,
                status,
                test_cases_passed: testCasesPassed,
                total_test_cases: totalTestCases,
                execution_time: executionTime,
                xp_earned: xpEarned,
            })
            .select()
            .single();

        if (submissionError) throw submissionError;

        // If accepted, update user XP and check for level up
        if (status === 'accepted') {
            await updateUserXP(userId, xpEarned);

            // Update topic progress
            if (problem?.topic_id) {
                await updateTopicProgressFromProblems(userId, problem.topic_id);
            }

            // Check for achievements
            await checkAchievements(userId);
        }

        return submission;
    },

    // Get user submissions for a problem
    async getUserSubmissions(userId: string, problemId: string) {
        const { data, error } = await supabase
            .from('submissions')
            .select('*')
            .eq('user_id', userId)
            .eq('problem_id', problemId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },
};

// Helper: Update user XP and level
async function updateUserXP(userId: string, xpToAdd: number) {
    const { data: profile } = await supabase
        .from('profiles')
        .select('xp, level')
        .eq('id', userId)
        .single();

    if (!profile) return;

    const newXP = profile.xp + xpToAdd;
    const xpForNextLevel = profile.level * 1000;
    let newLevel = profile.level;

    // Check for level up
    if (newXP >= xpForNextLevel) {
        newLevel = profile.level + 1;
    }

    await supabase
        .from('profiles')
        .update({
            xp: newXP,
            level: newLevel,
        })
        .eq('id', userId);

    // Refresh leaderboard
    await supabase.rpc('refresh_leaderboard');
}

// Helper: Update topic progress based on solved problems
async function updateTopicProgressFromProblems(userId: string, topicId: string) {
    const { data: problems } = await supabase
        .from('problems')
        .select('id')
        .eq('topic_id', topicId);

    if (!problems) return;

    const { data: submissions } = await supabase
        .from('submissions')
        .select('problem_id')
        .eq('user_id', userId)
        .eq('status', 'accepted')
        .in('problem_id', problems.map((p) => p.id));

    const solvedCount = new Set(submissions?.map((s) => s.problem_id) || []).size;
    const progressPercentage = Math.round((solvedCount / problems.length) * 100);

    await supabase
        .from('user_topic_progress')
        .upsert({
            user_id: userId,
            topic_id: topicId,
            progress_percentage: progressPercentage,
        });
}

// Helper: Check and award achievements
async function checkAchievements(userId: string) {
    // Get all achievements
    const { data: achievements } = await supabase
        .from('achievements')
        .select('*');

    if (!achievements) return;

    // Get user stats
    const { data: submissions } = await supabase
        .from('submissions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'accepted');

    const { data: userAchievements } = await supabase
        .from('user_achievements')
        .select('achievement_id')
        .eq('user_id', userId);

    const earnedAchievementIds = new Set(userAchievements?.map((a) => a.achievement_id) || []);

    // Check each achievement
    for (const achievement of achievements) {
        if (earnedAchievementIds.has(achievement.id)) continue;

        const requirement = achievement.requirement as any;
        let earned = false;

        if (requirement.type === 'problems_solved') {
            const count = submissions?.length || 0;
            earned = count >= requirement.count;
        }

        if (earned) {
            await supabase
                .from('user_achievements')
                .insert({
                    user_id: userId,
                    achievement_id: achievement.id,
                });

            // Award XP
            await updateUserXP(userId, achievement.xp_reward);
        }
    }
}
