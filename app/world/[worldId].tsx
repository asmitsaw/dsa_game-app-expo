import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { topicsApi, worldsApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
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

interface Topic {
    id: string;
    name: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    order_index: number;
    progress: number;
    unlocked: boolean;
}

interface World {
    id: string;
    name: string;
    icon: string;
    description: string;
}

export default function WorldDetailScreen() {
    const { worldId } = useLocalSearchParams();
    const user = useAppStore((state) => state.user);
    const [world, setWorld] = useState<World | null>(null);
    const [topics, setTopics] = useState<Topic[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadWorldData();
    }, [worldId, user?.id]);

    const loadWorldData = async () => {
        if (!worldId || !user?.id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            // Load world details
            const worldData = await worldsApi.getWorld(worldId as string);
            setWorld(worldData);

            // Load topics for this world
            const topicsData = await topicsApi.getTopicsForWorld(worldId as string, user.id);
            setTopics(topicsData || []);
        } catch (error) {
            console.error('Failed to load world data:', error);
        } finally {
            setLoading(false);
        }
    };

    const allTopicsCompleted = topics.every((t) => t.progress === 100);

    if (loading) {
        return (
            <View style={[styles.container, styles.centerContent]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!world) {
        return (
            <View style={[styles.container, styles.centerContent]}>
                <Text style={styles.errorText}>World not found</Text>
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
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <Text style={styles.worldIcon}>{world.icon}</Text>
                        <Text style={styles.title}>{world.name}</Text>
                        <Text style={styles.subtitle}>{world.description}</Text>
                    </View>

                    {/* Topics */}
                    <View style={styles.topicsContainer}>
                        {topics.map((topic) => (
                            <TopicCard key={topic.id} topic={topic} />
                        ))}
                    </View>

                    {/* Boss Fight */}
                    <Card style={[styles.bossCard, !allTopicsCompleted && styles.bossCardLocked]}>
                        <View style={styles.bossHeader}>
                            <Text style={styles.bossIcon}>👑</Text>
                            <View style={styles.bossInfo}>
                                <Text style={styles.bossTitle}>Boss Challenge</Text>
                                <Text style={styles.bossSubtitle}>
                                    {allTopicsCompleted ? 'Ready to challenge!' : 'Complete all topics to unlock'}
                                </Text>
                            </View>
                            {!allTopicsCompleted && <Text style={styles.lockIcon}>🔒</Text>}
                        </View>
                    </Card>
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

function TopicCard({ topic }: { topic: Topic }) {
    const difficultyColors: { [key: string]: string } = {
        easy: Colors.easy,
        medium: Colors.medium,
        hard: Colors.hard,
    };

    return (
        <TouchableOpacity
            onPress={() => topic.unlocked && router.push(`/topic/${topic.id}` as any)}
            activeOpacity={topic.unlocked ? 0.8 : 1}
            disabled={!topic.unlocked}
        >
            <Card style={[styles.topicCard, !topic.unlocked && { opacity: 0.5 }]}>
                <View style={styles.topicHeader}>
                    <Text style={styles.topicName}>{topic.name}</Text>
                    {!topic.unlocked && <Text style={styles.topicLock}>🔒</Text>}
                </View>
                <View style={styles.topicMeta}>
                    <View style={[styles.difficultyBadge, { backgroundColor: `${difficultyColors[topic.difficulty]}20` }]}>
                        <Text style={[styles.difficultyText, { color: difficultyColors[topic.difficulty] }]}>
                            {topic.difficulty}
                        </Text>
                    </View>
                    {topic.unlocked && (
                        <Text style={styles.progressText}>{topic.progress}% Complete</Text>
                    )}
                </View>
            </Card>
        </TouchableOpacity>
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
    backButton: {
        marginBottom: Spacing.base,
    },
    backText: {
        color: Colors.primary,
        fontSize: Typography.sizes.base,
        fontWeight: '600',
    },
    header: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    worldIcon: {
        fontSize: 64,
        marginBottom: Spacing.base,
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
        textAlign: 'center',
    },
    topicsContainer: {
        gap: Spacing.base,
        marginBottom: Spacing.xl,
    },
    topicCard: {
        padding: Spacing.lg,
    },
    topicHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    topicName: {
        fontSize: Typography.sizes.xl,
        fontWeight: '700',
        color: Colors.text,
    },
    topicLock: {
        fontSize: 18,
    },
    topicMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    difficultyBadge: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.base,
    },
    difficultyText: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    progressText: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    bossCard: {
        padding: Spacing.lg,
    },
    bossCardLocked: {
        opacity: 0.6,
    },
    bossHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.base,
    },
    bossIcon: {
        fontSize: 40,
    },
    bossInfo: {
        flex: 1,
    },
    bossTitle: {
        fontSize: Typography.sizes.xl,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 4,
    },
    bossSubtitle: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    lockIcon: {
        fontSize: 24,
    },
});
