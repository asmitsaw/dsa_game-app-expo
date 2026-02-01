import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { leaderboardApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { LinearGradient } from 'expo-linear-gradient';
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

type LeaderboardTab = 'global' | 'weekly';

interface LeaderboardUser {
    id: string;
    full_name: string;
    avatar: string;
    xp: number;
    rank: number;
}

export default function LeaderboardScreen() {
    const user = useAppStore((state) => state.user);
    const [activeTab, setActiveTab] = useState<LeaderboardTab>('global');
    const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardUser[]>([]);
    const [weeklyLeaderboard, setWeeklyLeaderboard] = useState<LeaderboardUser[]>([]);
    const [userRank, setUserRank] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLeaderboardData();
    }, [activeTab, user?.id]);

    const loadLeaderboardData = async () => {
        if (!user?.id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            if (activeTab === 'global') {
                const data = await leaderboardApi.getGlobalLeaderboard(50);
                setGlobalLeaderboard(data || []);
            } else {
                const data = await leaderboardApi.getWeeklyLeaderboard(50);
                setWeeklyLeaderboard(data || []);
            }

            // Get user's rank
            const rank = await leaderboardApi.getUserRank(user.id);
            setUserRank(rank);
        } catch (error) {
            console.error('Failed to load leaderboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const currentLeaderboard = activeTab === 'global' ? globalLeaderboard : weeklyLeaderboard;

    if (loading) {
        return (
            <View style={[styles.container, styles.centerContent]}>
                <ActivityIndicator size="large" color={Colors.primary} />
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
                        <Text style={styles.title}>Leaderboard</Text>
                        <Text style={styles.subtitle}>Compete with top coders</Text>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabs}>
                        <TabButton
                            title="Global"
                            active={activeTab === 'global'}
                            onPress={() => setActiveTab('global')}
                        />
                        <TabButton
                            title="Weekly"
                            active={activeTab === 'weekly'}
                            onPress={() => setActiveTab('weekly')}
                        />
                    </View>

                    {/* Current User Highlight */}
                    {user && userRank && (
                        <Card style={styles.currentUserCard}>
                            <Text style={styles.currentUserLabel}>Your Rank</Text>
                            <View style={styles.currentUserRow}>
                                <Text style={styles.rankBadge}>#{userRank}</Text>
                                <Text style={styles.currentUserName}>{user.full_name}</Text>
                                <Text style={styles.xpText}>{user.xp.toLocaleString()} XP</Text>
                            </View>
                        </Card>
                    )}

                    {/* Leaderboard */}
                    <View style={styles.leaderboardContainer}>
                        {currentLeaderboard.length > 0 ? (
                            currentLeaderboard.map((leaderboardUser) => (
                                <LeaderboardItem
                                    key={leaderboardUser.id}
                                    user={leaderboardUser}
                                    isCurrentUser={leaderboardUser.id === user?.id}
                                />
                            ))
                        ) : (
                            <Card style={styles.emptyCard}>
                                <Text style={styles.emptyText}>No leaderboard data available</Text>
                            </Card>
                        )}
                    </View>
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

function TabButton({
    title,
    active,
    onPress,
}: {
    title: string;
    active: boolean;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.tab, active && styles.tabActive]}
            activeOpacity={0.8}
        >
            <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}

function LeaderboardItem({
    user,
    isCurrentUser,
}: {
    user: LeaderboardUser;
    isCurrentUser: boolean;
}) {
    const isTopThree = user.rank <= 3;
    const medalEmojis = ['🥇', '🥈', '🥉'];

    return (
        <Card
            style={[
                styles.leaderboardItem,
                isCurrentUser && styles.currentUserItem,
            ]}
        >
            <View style={styles.rankContainer}>
                {isTopThree ? (
                    <Text style={styles.medal}>{medalEmojis[user.rank - 1]}</Text>
                ) : (
                    <Text style={styles.rank}>#{user.rank}</Text>
                )}
            </View>

            <Text style={styles.avatar}>{user.avatar || '👨‍💻'}</Text>

            <View style={styles.userInfo}>
                <Text style={[styles.userName, isCurrentUser && styles.currentUserNameText]}>
                    {user.full_name}
                </Text>
                <Text style={styles.userXP}>{user.xp.toLocaleString()} XP</Text>
            </View>

            {isCurrentUser && (
                <View style={styles.youBadge}>
                    <Text style={styles.youBadgeText}>YOU</Text>
                </View>
            )}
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
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
    },
    tabs: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginBottom: Spacing.xl,
    },
    tab: {
        flex: 1,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.base,
        borderRadius: BorderRadius.base,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    tabText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.base,
        fontWeight: '600',
    },
    tabTextActive: {
        color: Colors.primary,
    },
    currentUserCard: {
        padding: Spacing.lg,
        marginBottom: Spacing.base,
    },
    currentUserLabel: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
        marginBottom: Spacing.sm,
    },
    currentUserRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    rankBadge: {
        fontSize: Typography.sizes['2xl'],
        fontWeight: '800',
        color: Colors.primary,
    },
    currentUserName: {
        flex: 1,
        fontSize: Typography.sizes.xl,
        fontWeight: '700',
        color: Colors.text,
    },
    xpText: {
        fontSize: Typography.sizes.base,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    leaderboardContainer: {
        gap: Spacing.sm,
    },
    leaderboardItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.base,
    },
    currentUserItem: {
        borderColor: Colors.primary,
        borderWidth: 2,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
    },
    rankContainer: {
        width: 40,
        alignItems: 'center',
    },
    rank: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.textSecondary,
    },
    medal: {
        fontSize: 24,
    },
    avatar: {
        fontSize: 32,
        marginRight: Spacing.md,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: Typography.sizes.base,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 2,
    },
    currentUserNameText: {
        color: Colors.primary,
    },
    userXP: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    youBadge: {
        backgroundColor: 'rgba(99, 102, 241, 0.3)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.base,
    },
    youBadgeText: {
        color: Colors.primary,
        fontSize: Typography.sizes.xs,
        fontWeight: '700',
    },
    emptyCard: {
        padding: Spacing.xl,
        alignItems: 'center',
    },
    emptyText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.base,
    },
});
