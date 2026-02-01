import { supabase } from '../supabase';

/**
 * Initialize user data after signup
 * This ensures the first world is unlocked and user has starting resources
 */
export async function initializeNewUser(userId: string) {
    try {
        console.log('Initializing new user:', userId);

        // Get the first world (Basics)
        const { data: worlds, error: worldsError } = await supabase
            .from('worlds')
            .select('id')
            .order('order_index')
            .limit(1);

        if (worldsError) {
            console.error('Error fetching worlds:', worldsError);
            return;
        }

        if (worlds && worlds.length > 0) {
            const firstWorldId = worlds[0].id;

            // Unlock the first world
            const { error: progressError } = await supabase
                .from('user_world_progress')
                .insert({
                    user_id: userId,
                    world_id: firstWorldId,
                    is_unlocked: true,
                    progress_percentage: 0,
                });

            if (progressError) {
                console.error('Error creating world progress:', progressError);
            } else {
                console.log('First world unlocked for user');
            }

            // Get the first topic in the first world
            const { data: topics, error: topicsError } = await supabase
                .from('topics')
                .select('id')
                .eq('world_id', firstWorldId)
                .order('order_index')
                .limit(1);

            if (!topicsError && topics && topics.length > 0) {
                // Unlock the first topic
                const { error: topicProgressError } = await supabase
                    .from('user_topic_progress')
                    .insert({
                        user_id: userId,
                        topic_id: topics[0].id,
                        is_unlocked: true,
                        progress_percentage: 0,
                    });

                if (topicProgressError) {
                    console.error('Error creating topic progress:', topicProgressError);
                } else {
                    console.log('First topic unlocked for user');
                }
            }
        }

        console.log('User initialization complete');
    } catch (error) {
        console.error('Error initializing user:', error);
    }
}

/**
 * Check if database has required seed data
 * Returns true if data exists, false otherwise
 */
export async function checkDatabaseSeeded(): Promise<boolean> {
    try {
        const { data: worlds, error } = await supabase
            .from('worlds')
            .select('id')
            .limit(1);

        if (error) {
            console.error('Error checking database:', error);
            return false;
        }

        return worlds && worlds.length > 0;
    } catch (error) {
        console.error('Error checking database:', error);
        return false;
    }
}

/**
 * Seed the database with initial data if empty
 * This should only be run once when setting up the app
 */
export async function seedDatabase() {
    try {
        console.log('Checking if database needs seeding...');

        const isSeeded = await checkDatabaseSeeded();
        if (isSeeded) {
            console.log('Database already seeded');
            return;
        }

        console.log('Seeding database with initial data...');

        // Insert worlds
        const { data: worldsData, error: worldsError } = await supabase
            .from('worlds')
            .insert([
                { name: 'Basics', icon: '📝', description: 'Master the fundamentals of programming and problem solving', order_index: 1 },
                { name: 'Arrays', icon: '📊', description: 'Learn array manipulation and common patterns', order_index: 2 },
                { name: 'Strings', icon: '🔤', description: 'Master string algorithms and techniques', order_index: 3 },
                { name: 'Recursion', icon: '🔄', description: 'Understand recursive thinking and backtracking', order_index: 4 },
                { name: 'Linked Lists', icon: '🔗', description: 'Work with linked data structures', order_index: 5 },
                { name: 'Stacks & Queues', icon: '📚', description: 'Master stack and queue operations', order_index: 6 },
                { name: 'Trees', icon: '🌳', description: 'Explore tree traversal and manipulation', order_index: 7 },
                { name: 'Graphs', icon: '🕸️', description: 'Learn graph algorithms and traversal', order_index: 8 },
                { name: 'Dynamic Programming', icon: '💡', description: 'Solve complex problems with DP', order_index: 9 },
                { name: 'Advanced', icon: '🚀', description: 'Master advanced algorithms and techniques', order_index: 10 },
            ])
            .select();

        if (worldsError) {
            console.error('Error seeding worlds:', worldsError);
            return;
        }

        console.log('Worlds seeded successfully');

        // Insert achievements
        const { error: achievementsError } = await supabase
            .from('achievements')
            .insert([
                {
                    name: 'First Steps',
                    description: 'Solve your first problem',
                    icon: '🎯',
                    category: 'problems',
                    requirement: { type: 'problems_solved', count: 1 },
                    xp_reward: 50,
                },
                {
                    name: 'Problem Solver',
                    description: 'Solve 10 problems',
                    icon: '🏆',
                    category: 'problems',
                    requirement: { type: 'problems_solved', count: 10 },
                    xp_reward: 100,
                },
                {
                    name: 'Array Master',
                    description: 'Complete the Arrays world',
                    icon: '📊',
                    category: 'worlds',
                    requirement: { type: 'world_completed', world: 'Arrays' },
                    xp_reward: 200,
                },
                {
                    name: 'Speed Demon',
                    description: 'Solve a problem in under 5 minutes',
                    icon: '⚡',
                    category: 'speed',
                    requirement: { type: 'fast_solve', time: 300 },
                    xp_reward: 150,
                },
                {
                    name: 'Week Warrior',
                    description: 'Maintain a 7-day streak',
                    icon: '🔥',
                    category: 'streak',
                    requirement: { type: 'streak', days: 7 },
                    xp_reward: 100,
                },
                {
                    name: 'Consistency King',
                    description: 'Maintain a 30-day streak',
                    icon: '👑',
                    category: 'streak',
                    requirement: { type: 'streak', days: 30 },
                    xp_reward: 500,
                },
            ]);

        if (achievementsError) {
            console.error('Error seeding achievements:', achievementsError);
            return;
        }

        console.log('Achievements seeded successfully');
        console.log('Database seeding complete!');
    } catch (error) {
        console.error('Error seeding database:', error);
    }
}

/**
 * Refresh the leaderboard materialized view
 * Call this after XP updates
 */
export async function refreshLeaderboard() {
    try {
        const { error } = await supabase.rpc('refresh_leaderboard');
        if (error) {
            console.error('Error refreshing leaderboard:', error);
        }
    } catch (error) {
        console.error('Error refreshing leaderboard:', error);
    }
}

/**
 * Update user streak based on login
 */
export async function updateUserStreak(userId: string) {
    try {
        const { error } = await supabase.rpc('update_user_streak', { user_uuid: userId });
        if (error) {
            console.error('Error updating streak:', error);
        }
    } catch (error) {
        console.error('Error updating streak:', error);
    }
}
