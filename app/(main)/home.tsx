import { StreakIndicator } from '@/components/gamification/streak-indicator';
import { XPBar } from '@/components/gamification/xp-bar';
import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { achievementsApi, leaderboardApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface DailyChallenge {
    id: string;
    date: string;
    problem_ids: string[];
    xp_bonus: number;
    completed: number;
    total: number;
}

export default function HomeScreen() {
    const user = useAppStore((state) => state.user);
    const [loading, setLoading] = useState(true);
    const [userRank, setUserRank] = useState<number | null>(null);
    const [problemsSolved, setProblemsSolved] = useState(0);
    const [recentAchievements, setRecentAchievements] = useState<any[]>([]);
    const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);

    useEffect(() => {
        loadDashboardData();
    }, [user?.id]);

    const loadDashboardData = async () => {
        if (!user?.id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            // Load user rank
            const rank = await leaderboardApi.getUserRank(user.id);
            setUserRank(rank);

            // Load problems solved count
            const { data: submissions } = await supabase
                .from('submissions')
                .select('problem_id')
                .eq('user_id', user.id)
                .eq('status', 'accepted');

            const uniqueProblems = new Set(submissions?.map((s) => s.problem_id) || []);
            setProblemsSolved(uniqueProblems.size);

            // Load recent achievements
            const achievements = await achievementsApi.getUserAchievements(user.id);
            setRecentAchievements(achievements?.slice(0, 3) || []);

            // Load daily challenge
            const today = new Date().toISOString().split('T')[0];
            const { data: challenge } = await supabase
                .from('daily_challenges')
                .select('*')
                .eq('date', today)
                .maybeSingle();

            if (challenge) {
                const { data: progress } = await supabase
                    .from('user_daily_progress')
                    .select('*')
                    .eq('user_id', user.id)
                    .eq('challenge_id', challenge.id)
                    .maybeSingle();

                setDailyChallenge({
                    ...challenge,
                    completed: progress?.problems_completed || 0,
                    total: challenge.problem_ids?.length || 3,
                });
            }
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const xpToNextLevel = user ? user.level * 1000 : 1000;

    if (loading) {
        return (
            <View style={[styles.container, styles.centerContent]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!user) {
        console.log('Home screen: No user found in store');
        console.log('User state:', user);
        console.log('Is authenticated:', useAppStore.getState().isAuthenticated);

        return (
            <View style={[styles.container, styles.centerContent]}>
                <Text style={styles.errorText}>Please log in to continue</Text>
            </View>
        );
    }

    console.log('Home screen: User loaded:', user.full_name);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#0A0E27', '#141938']}
                style={styles.gradient}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.greeting}>Welcome back,</Text>
                            <Text style={styles.name}>{user.full_name}! 👋</Text>
                        </View>
                        <View style={styles.currencyContainer}>
                            <View style={styles.currencyItem}>
                                <Text style={styles.currencyIcon}>💰</Text>
                                <Text style={styles.currencyText}>{user.coins}</Text>
                            </View>
                            <View style={styles.currencyItem}>
                                <Text style={styles.currencyIcon}>💎</Text>
                                <Text style={styles.currencyText}>{user.gems}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Profile Card */}
                    <Card style={styles.profileCard}>
                        <View style={styles.profileHeader}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{user.avatar || '👨‍💻'}</Text>
                            </View>
                            <View style={styles.profileInfo}>
                                <XPBar
                                    currentXP={user.xp}
                                    xpToNextLevel={xpToNextLevel}
                                    level={user.level}
                                />
                            </View>
                        </View>
                        <StreakIndicator streakCount={user.current_streak} />
                    </Card>

                    {/* Daily Challenge */}
                    {dailyChallenge && (
                        <Card style={styles.challengeCard}>
                            <View style={styles.challengeHeader}>
                                <View>
                                    <Text style={styles.challengeTitle}>⚡ Daily Challenge</Text>
                                    <Text style={styles.challengeSubtitle}>
                                        Complete for bonus XP!
                                    </Text>
                                </View>
                                <View style={styles.xpBadge}>
                                    <Text style={styles.xpBadgeText}>+{dailyChallenge.xp_bonus} XP</Text>
                                </View>
                            </View>
                            <Text style={styles.challengeDescription}>
                                Solve {dailyChallenge.total} problems today
                            </Text>
                            <View style={styles.challengeProgress}>
                                <View style={styles.progressBar}>
                                    <View style={[styles.progressFill, { width: `${(dailyChallenge.completed / dailyChallenge.total) * 100}%` }]} />
                                </View>
                                <Text style={styles.progressText}>{dailyChallenge.completed}/{dailyChallenge.total}</Text>
                            </View>
                        </Card>
                    )}

                    {/* Continue Learning */}
                    <TouchableOpacity
                        onPress={() => router.push('/(main)/roadmap')}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={['#6366F1', '#8B5CF6'] as any}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.continueButton}
                        >
                            <View>
                                <Text style={styles.continueTitle}>Continue Learning</Text>
                                <Text style={styles.continueSubtitle}>
                                    Explore DSA Worlds
                                </Text>
                            </View>
                            <Text style={styles.continueIcon}>➜</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Quick Stats */}
                    <View style={styles.statsContainer}>
                        <Card style={styles.statCard}>
                            <Text style={styles.statValue}>{problemsSolved}</Text>
                            <Text style={styles.statLabel}>Problems Solved</Text>
                        </Card>
                        <Card style={styles.statCard}>
                            <Text style={styles.statValue}>#{userRank || '-'}</Text>
                            <Text style={styles.statLabel}>Global Rank</Text>
                        </Card>
                    </View>

                    {/* Recent Achievements */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Recent Achievements</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.achievementsScroll}
                        >
                            {recentAchievements.length > 0 ? (
                                recentAchievements.map((achievement) => (
                                    <AchievementBadge
                                        key={achievement.id}
                                        icon={achievement.achievements?.icon || '🏆'}
                                        title={achievement.achievements?.name || 'Achievement'}
                                    />
                                ))
                            ) : (
                                <Text style={styles.noAchievementsText}>
                                    Complete challenges to earn achievements!
                                </Text>
                            )}
                        </ScrollView>
                    </View>
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

function AchievementBadge({ icon, title }: { icon: string; title: string }) {
    return (
        <Card style={styles.achievementBadge}>
            <Text style={styles.achievementIcon}>{icon}</Text>
            <Text style={styles.achievementTitle}>{title}</Text>
        </Card>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    centerContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        color: Colors.text,
        fontSize: Typography.sizes.lg,
    },
    gradient: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.base,
        paddingTop: 60,
        paddingBottom: 100,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.xl,
    },
    greeting: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
    },
    name: {
        fontSize: Typography.sizes['2xl'],
        fontWeight: '700',
        color: Colors.text,
    },
    currencyContainer: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    currencyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.base,
        gap: Spacing.xs,
    },
    currencyIcon: {
        fontSize: 16,
    },
    currencyText: {
        color: Colors.text,
        fontWeight: '600',
        fontSize: Typography.sizes.sm,
    },
    profileCard: {
        marginBottom: Spacing.base,
        gap: Spacing.base,
    },
    profileHeader: {
        flexDirection: 'row',
        gap: Spacing.base,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 32,
    },
    profileInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    challengeCard: {
        marginBottom: Spacing.base,
    },
    challengeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.md,
    },
    challengeTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.text,
    },
    challengeSubtitle: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    xpBadge: {
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.base,
    },
    xpBadgeText: {
        color: Colors.success,
        fontWeight: '600',
        fontSize: Typography.sizes.sm,
    },
    challengeDescription: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.base,
        marginBottom: Spacing.md,
    },
    challengeProgress: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    progressBar: {
        flex: 1,
        height: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.success,
        borderRadius: BorderRadius.full,
    },
    progressText: {
        color: Colors.text,
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
    },
    continueButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.lg,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.base,
    },
    continueTitle: {
        color: Colors.text,
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        marginBottom: 4,
    },
    continueSubtitle: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: Typography.sizes.sm,
    },
    continueIcon: {
        fontSize: 24,
        color: Colors.text,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: Spacing.base,
        marginBottom: Spacing.xl,
    },
    statCard: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.lg,
    },
    statValue: {
        fontSize: Typography.sizes['2xl'],
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    statLabel: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    section: {
        marginBottom: Spacing.xl,
    },
    sectionTitle: {
        fontSize: Typography.sizes.xl,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.base,
    },
    achievementsScroll: {
        gap: Spacing.md,
    },
    achievementBadge: {
        width: 120,
        alignItems: 'center',
        paddingVertical: Spacing.base,
    },
    achievementIcon: {
        fontSize: 40,
        marginBottom: Spacing.sm,
    },
    achievementTitle: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        color: Colors.text,
        textAlign: 'center',
    },
    noAchievementsText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.sm,
        fontStyle: 'italic',
    },
});
