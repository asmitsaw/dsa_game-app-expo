import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { achievementsApi, authApi } from '@/lib/api';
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

export default function ProfileScreen() {
    const user = useAppStore((state) => state.user);
    const logout = useAppStore((state) => state.logout);
    const [loading, setLoading] = useState(true);
    const [problemsSolved, setProblemsSolved] = useState(0);
    const [achievementCount, setAchievementCount] = useState(0);
    const [achievements, setAchievements] = useState<any[]>([]);

    useEffect(() => {
        loadProfileData();
    }, [user?.id]);

    const loadProfileData = async () => {
        if (!user?.id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            // Load problems solved count
            const { data: submissions } = await supabase
                .from('submissions')
                .select('problem_id')
                .eq('user_id', user.id)
                .eq('status', 'accepted');

            const uniqueProblems = new Set(submissions?.map((s) => s.problem_id) || []);
            setProblemsSolved(uniqueProblems.size);

            // Load achievements
            const userAchievements = await achievementsApi.getUserAchievements(user.id);
            setAchievements(userAchievements?.slice(0, 6) || []);
            setAchievementCount(userAchievements?.length || 0);
        } catch (error) {
            console.error('Failed to load profile data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await authApi.signOut();
            router.replace('/welcome');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, styles.centerContent]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!user) {
        return (
            <View style={[styles.container, styles.centerContent]}>
                <Text style={styles.errorText}>Please log in to view profile</Text>
            </View>
        );
    }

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
                        <Text style={styles.title}>Profile</Text>
                    </View>

                    {/* Profile Card */}
                    <Card style={styles.profileCard}>
                        <View style={styles.avatarLarge}>
                            <Text style={styles.avatarText}>{user.avatar || '👨‍💻'}</Text>
                        </View>
                        <Text style={styles.userName}>{user.full_name}</Text>
                        <Text style={styles.userEmail}>{user.email}</Text>
                        <View style={styles.levelBadge}>
                            <Text style={styles.levelText}>Level {user.level}</Text>
                        </View>
                    </Card>

                    {/* Stats */}
                    <View style={styles.statsGrid}>
                        <Card style={styles.statBox}>
                            <Text style={styles.statValue}>{problemsSolved}</Text>
                            <Text style={styles.statLabel}>Problems</Text>
                        </Card>
                        <Card style={styles.statBox}>
                            <Text style={styles.statValue}>{user.current_streak}</Text>
                            <Text style={styles.statLabel}>Streak</Text>
                        </Card>
                        <Card style={styles.statBox}>
                            <Text style={styles.statValue}>{achievementCount}</Text>
                            <Text style={styles.statLabel}>Badges</Text>
                        </Card>
                    </View>

                    {/* XP Progress */}
                    <Card style={styles.xpCard}>
                        <View style={styles.xpHeader}>
                            <Text style={styles.xpLabel}>Experience Points</Text>
                            <Text style={styles.xpValue}>{user.xp.toLocaleString()} XP</Text>
                        </View>
                        <View style={styles.xpBar}>
                            <View
                                style={[
                                    styles.xpFill,
                                    { width: `${(user.xp % 1000) / 10}%` },
                                ]}
                            />
                        </View>
                        <Text style={styles.xpNext}>
                            {1000 - (user.xp % 1000)} XP to Level {user.level + 1}
                        </Text>
                    </Card>

                    {/* Achievements */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Recent Achievements</Text>
                        <View style={styles.achievementsGrid}>
                            {achievements.length > 0 ? (
                                achievements.map((achievement, index) => (
                                    <Card key={index} style={styles.achievementItem}>
                                        <Text style={styles.achievementEmoji}>
                                            {achievement.achievements?.icon || '🏆'}
                                        </Text>
                                        <Text style={styles.achievementName}>
                                            {achievement.achievements?.name || 'Achievement'}
                                        </Text>
                                    </Card>
                                ))
                            ) : (
                                <Text style={styles.emptyText}>
                                    Complete challenges to earn achievements!
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Account Info */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Account</Text>
                        <Card style={styles.settingsCard}>
                            <InfoItem label="Skill Level" value={user.skill_level || 'Not set'} />
                            <InfoItem label="Goal" value={user.goal || 'Not set'} />
                            <InfoItem label="Coins" value={`${user.coins} 💰`} />
                            <InfoItem label="Gems" value={`${user.gems} 💎`} />
                        </Card>
                    </View>

                    {/* Logout */}
                    <TouchableOpacity
                        onPress={handleLogout}
                        activeOpacity={0.8}
                        style={styles.logoutButton}
                    >
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

function InfoItem({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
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
        marginBottom: Spacing.xl,
    },
    title: {
        fontSize: Typography.sizes['4xl'],
        fontWeight: '800',
        color: Colors.text,
    },
    profileCard: {
        alignItems: 'center',
        padding: Spacing.xl,
        marginBottom: Spacing.base,
    },
    avatarLarge: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.base,
    },
    avatarText: {
        fontSize: 48,
    },
    userName: {
        fontSize: Typography.sizes['2xl'],
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    userEmail: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
        marginBottom: Spacing.base,
    },
    levelBadge: {
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    levelText: {
        color: Colors.primary,
        fontSize: Typography.sizes.base,
        fontWeight: '700',
    },
    statsGrid: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginBottom: Spacing.base,
    },
    statBox: {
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
    xpCard: {
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    xpHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    xpLabel: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
    },
    xpValue: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.text,
    },
    xpBar: {
        height: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
        marginBottom: Spacing.sm,
    },
    xpFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.full,
    },
    xpNext: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
        textAlign: 'center',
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
    achievementsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    achievementItem: {
        width: '31%',
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.sm,
    },
    achievementEmoji: {
        fontSize: 32,
        marginBottom: Spacing.xs,
    },
    achievementName: {
        fontSize: Typography.sizes.xs,
        color: Colors.text,
        textAlign: 'center',
        fontWeight: '600',
    },
    emptyText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.sm,
        fontStyle: 'italic',
    },
    settingsCard: {
        padding: Spacing.md,
    },
    infoItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    infoLabel: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
    },
    infoValue: {
        fontSize: Typography.sizes.base,
        color: Colors.text,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    logoutButton: {
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        paddingVertical: Spacing.base,
        borderRadius: BorderRadius.base,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    logoutText: {
        color: Colors.error,
        fontSize: Typography.sizes.lg,
        fontWeight: '600',
    },
});
