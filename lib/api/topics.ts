import { supabase } from '../supabase';

export const topicsApi = {
    // Get topics for a world with user progress
    async getTopicsForWorld(worldId: string, userId: string) {
        const { data: topics, error: topicsError } = await supabase
            .from('topics')
            .select('*')
            .eq('world_id', worldId)
            .order('order_index');

        if (topicsError) throw topicsError;

        const { data: progress, error: progressError } = await supabase
            .from('user_topic_progress')
            .select('*')
            .eq('user_id', userId);

        if (progressError) throw progressError;

        // Merge topics with progress
        return topics.map((topic) => {
            const userProgress = progress?.find((p) => p.topic_id === topic.id);
            return {
                ...topic,
                progress: userProgress?.progress_percentage || 0,
                unlocked: userProgress?.is_unlocked || false,
            };
        });
    },

    // Get topic by ID
    async getTopic(topicId: string) {
        const { data, error } = await supabase
            .from('topics')
            .select('*')
            .eq('id', topicId)
            .single();

        if (error) throw error;
        return data;
    },

    // Get problems for a topic
    async getProblemsForTopic(topicId: string, userId: string) {
        const { data: problems, error: problemsError } = await supabase
            .from('problems')
            .select('*')
            .eq('topic_id', topicId)
            .order('order_index');

        if (problemsError) throw problemsError;

        // Get user submissions to check which problems are solved
        const { data: submissions, error: submissionsError } = await supabase
            .from('submissions')
            .select('problem_id, status')
            .eq('user_id', userId)
            .eq('status', 'accepted');

        if (submissionsError) throw submissionsError;

        const solvedProblemIds = new Set(submissions?.map((s) => s.problem_id) || []);

        return problems.map((problem) => ({
            ...problem,
            solved: solvedProblemIds.has(problem.id),
        }));
    },

    // Update topic progress
    async updateTopicProgress(userId: string, topicId: string, progressPercentage: number) {
        const { data, error } = await supabase
            .from('user_topic_progress')
            .upsert({
                user_id: userId,
                topic_id: topicId,
                progress_percentage: progressPercentage,
                completed_at: progressPercentage === 100 ? new Date().toISOString() : null,
            })
            .select()
            .single();

        if (error) throw error;

        // Update world progress based on topic completion
        const { data: topic } = await supabase
            .from('topics')
            .select('world_id')
            .eq('id', topicId)
            .single();

        if (topic) {
            await updateWorldProgressFromTopics(userId, topic.world_id);
        }

        return data;
    },
};

// Helper function to update world progress based on topic completion
async function updateWorldProgressFromTopics(userId: string, worldId: string) {
    const { data: topics } = await supabase
        .from('topics')
        .select('id')
        .eq('world_id', worldId);

    if (!topics) return;

    const { data: progress } = await supabase
        .from('user_topic_progress')
        .select('progress_percentage')
        .eq('user_id', userId)
        .in('topic_id', topics.map((t) => t.id));

    if (!progress) return;

    const avgProgress = progress.reduce((sum, p) => sum + p.progress_percentage, 0) / topics.length;

    await supabase
        .from('user_world_progress')
        .upsert({
            user_id: userId,
            world_id: worldId,
            progress_percentage: Math.round(avgProgress),
        });
}
