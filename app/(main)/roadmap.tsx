import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { worldsApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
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

interface World {
    id: string;
    name: string;
    icon: string;
    description: string;
    order_index: number;
    progress: number;
    unlocked: boolean;
}

export default function RoadmapScreen() {
    const user = useAppStore((state) => state.user);
    const [worlds, setWorlds] = useState<World[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadWorlds();
    }, [user?.id]);

    const loadWorlds = async () => {
        if (!user?.id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const worldsData = await worldsApi.getWorldsWithProgress(user.id);
            setWorlds(worldsData || []);
        } catch (error) {
            console.error('Failed to load worlds:', error);
        } finally {
            setLoading(false);
        }
    };

    const completedWorlds = worlds.filter((w) => w.progress === 100).length;
    const totalWorlds = worlds.length;
    const overallProgress = totalWorlds > 0 ? Math.round((completedWorlds / totalWorlds) * 100) : 0;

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
                        <Text style={styles.title}>DSA Roadmap</Text>
                        <Text style={styles.subtitle}>
                            Master each world to unlock the next
                        </Text>
                    </View>

                    {/* Overall Progress */}
                    <Card style={styles.overallProgress}>
                        <Text style={styles.overallTitle}>Overall Progress</Text>
                        <View style={styles.progressBar}>
                            <View style={[styles.progressFill, { width: `${overallProgress}%` }]} />
                        </View>
                        <Text style={styles.overallText}>{completedWorlds} of {totalWorlds} worlds completed</Text>
                    </Card>

                    {/* Worlds */}
                    <View style={styles.worldsContainer}>
                        {worlds.map((world, index) => (
                            <WorldCard key={world.id} world={world} index={index} />
                        ))}
                    </View>
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

function WorldCard({
    world,
    index,
}: {
    world: World;
    index: number;
}) {
    const handlePress = () => {
        if (world.unlocked) {
            router.push(`/world/${world.id}`);
        }
    };

    return (
        <TouchableOpacity
            onPress={handlePress}
            activeOpacity={world.unlocked ? 0.8 : 1}
            disabled={!world.unlocked}
        >
            <Card
                style={[
                    styles.worldCard,
                    !world.unlocked && styles.worldCardLocked,
                ]}
            >
                <View style={styles.worldHeader}>
                    <View style={styles.worldIconContainer}>
                        <Text style={styles.worldIcon}>{world.icon}</Text>
                        {world.progress === 100 && (
                            <View style={styles.completeBadge}>
                                <Text style={styles.completeBadgeText}>✓</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.worldInfo}>
                        <View style={styles.worldTitleRow}>
                            <Text style={[styles.worldName, !world.unlocked && styles.lockedText]}>
                                {world.name}
                            </Text>
                            {!world.unlocked && (
                                <Text style={styles.lockIcon}>🔒</Text>
                            )}
                        </View>
                        <View style={styles.worldMeta}>
                            <Text style={styles.progressPercentage}>
                                {world.progress}% Complete
                            </Text>
                        </View>
                    </View>
                </View>

                {world.unlocked && (
                    <View style={styles.worldProgressBar}>
                        <View style={[styles.worldProgressFill, { width: `${world.progress}%` }]} />
                    </View>
                )}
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
    overallProgress: {
        marginBottom: Spacing.xl,
        padding: Spacing.lg,
    },
    overallTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    progressBar: {
        height: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
        marginBottom: Spacing.sm,
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.success,
        borderRadius: BorderRadius.full,
    },
    overallText: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    worldsContainer: {
        gap: Spacing.base,
    },
    worldCard: {
        padding: Spacing.lg,
    },
    worldCardLocked: {
        opacity: 0.5,
    },
    worldHeader: {
        flexDirection: 'row',
        gap: Spacing.base,
    },
    worldIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    worldIcon: {
        fontSize: 32,
    },
    completeBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.success,
        alignItems: 'center',
        justifyContent: 'center',
    },
    completeBadgeText: {
        color: Colors.text,
        fontSize: 14,
        fontWeight: '700',
    },
    worldInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    worldTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    worldName: {
        fontSize: Typography.sizes.xl,
        fontWeight: '700',
        color: Colors.text,
    },
    lockedText: {
        color: Colors.textMuted,
    },
    lockIcon: {
        fontSize: 18,
    },
    worldMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    progressPercentage: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    worldProgressBar: {
        height: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
        marginTop: Spacing.md,
    },
    worldProgressFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.full,
    },
});
