import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

interface StreakIndicatorProps {
    streakCount: number;
    longestStreak?: number;
    showDetails?: boolean;
}

export function StreakIndicator({
    streakCount,
    longestStreak,
    showDetails = true
}: StreakIndicatorProps) {
    const flameScale = useRef(new Animated.Value(1)).current;
    const flameRotate = useRef(new Animated.Value(0)).current;
    const glowOpacity = useRef(new Animated.Value(0.5)).current;
    const particleAnims = useRef(
        Array.from({ length: 5 }, () => ({
            translateY: new Animated.Value(0),
            opacity: new Animated.Value(1),
        }))
    ).current;

    useEffect(() => {
        if (streakCount > 0) {
            // Flame animation - more intense with higher streaks
            const intensity = Math.min(streakCount / 7, 1);

            Animated.loop(
                Animated.sequence([
                    Animated.parallel([
                        Animated.timing(flameScale, {
                            toValue: 1 + (0.2 * intensity),
                            duration: 500,
                            useNativeDriver: true,
                        }),
                        Animated.timing(flameRotate, {
                            toValue: 1,
                            duration: 500,
                            useNativeDriver: true,
                        }),
                    ]),
                    Animated.parallel([
                        Animated.timing(flameScale, {
                            toValue: 1,
                            duration: 500,
                            useNativeDriver: true,
                        }),
                        Animated.timing(flameRotate, {
                            toValue: 0,
                            duration: 500,
                            useNativeDriver: true,
                        }),
                    ]),
                ])
            ).start();

            // Glow pulse
            Animated.loop(
                Animated.sequence([
                    Animated.timing(glowOpacity, {
                        toValue: 0.8,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(glowOpacity, {
                        toValue: 0.3,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            ).start();

            // Particle effects for high streaks
            if (streakCount >= 7) {
                particleAnims.forEach((anim, index) => {
                    Animated.loop(
                        Animated.sequence([
                            Animated.delay(index * 200),
                            Animated.parallel([
                                Animated.timing(anim.translateY, {
                                    toValue: -30,
                                    duration: 1500,
                                    useNativeDriver: true,
                                }),
                                Animated.timing(anim.opacity, {
                                    toValue: 0,
                                    duration: 1500,
                                    useNativeDriver: true,
                                }),
                            ]),
                            Animated.timing(anim.translateY, {
                                toValue: 0,
                                duration: 0,
                                useNativeDriver: true,
                            }),
                            Animated.timing(anim.opacity, {
                                toValue: 1,
                                duration: 0,
                                useNativeDriver: true,
                            }),
                        ])
                    ).start();
                });
            }
        }
    }, [streakCount]);

    const rotation = flameRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['-5deg', '5deg'],
    });

    const getFlameEmoji = () => {
        if (streakCount === 0) return '🔥';
        if (streakCount < 3) return '🔥';
        if (streakCount < 7) return '🔥🔥';
        if (streakCount < 14) return '🔥🔥🔥';
        if (streakCount < 30) return '🔥🔥🔥🔥';
        return '🔥🔥🔥🔥🔥';
    };

    const getStreakColor = () => {
        if (streakCount === 0) return ['#6B7280', '#9CA3AF'];
        if (streakCount < 3) return ['#F59E0B', '#FBBF24'];
        if (streakCount < 7) return ['#EF4444', '#F87171'];
        if (streakCount < 14) return ['#DC2626', '#EF4444'];
        if (streakCount < 30) return ['#B91C1C', '#DC2626'];
        return ['#991B1B', '#B91C1C'];
    };

    const getStreakMessage = () => {
        if (streakCount === 0) return 'Start your streak!';
        if (streakCount === 1) return 'Great start!';
        if (streakCount < 3) return 'Keep it up!';
        if (streakCount < 7) return 'On fire! 🔥';
        if (streakCount < 14) return 'Unstoppable!';
        if (streakCount < 30) return 'Legendary streak!';
        return 'EPIC STREAK! 🏆';
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={getStreakColor()}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.card}
            >
                {/* Glow effect */}
                <Animated.View
                    style={[
                        styles.glow,
                        { opacity: glowOpacity }
                    ]}
                />

                {/* Particles for high streaks */}
                {streakCount >= 7 && (
                    <View style={styles.particlesContainer}>
                        {particleAnims.map((anim, index) => (
                            <Animated.View
                                key={index}
                                style={[
                                    styles.particle,
                                    {
                                        left: `${20 + index * 15}%`,
                                        transform: [{ translateY: anim.translateY }],
                                        opacity: anim.opacity,
                                    },
                                ]}
                            >
                                <Text style={styles.particleText}>✨</Text>
                            </Animated.View>
                        ))}
                    </View>
                )}

                <View style={styles.content}>
                    {/* Flame Icon */}
                    <Animated.View
                        style={[
                            styles.flameContainer,
                            {
                                transform: [
                                    { scale: flameScale },
                                    { rotate: rotation },
                                ],
                            },
                        ]}
                    >
                        <Text style={styles.flameEmoji}>{getFlameEmoji()}</Text>
                    </Animated.View>

                    {/* Streak Info */}
                    <View style={styles.info}>
                        <View style={styles.streakRow}>
                            <Text style={styles.streakCount}>{streakCount}</Text>
                            <Text style={styles.streakLabel}>Day Streak</Text>
                        </View>

                        {showDetails && (
                            <>
                                <Text style={styles.streakMessage}>
                                    {getStreakMessage()}
                                </Text>

                                {longestStreak !== undefined && longestStreak > 0 && (
                                    <View style={styles.longestStreakContainer}>
                                        <Text style={styles.longestStreakLabel}>
                                            Longest: {longestStreak} days 🏆
                                        </Text>
                                    </View>
                                )}
                            </>
                        )}
                    </View>
                </View>

                {/* Progress to next milestone */}
                {streakCount > 0 && streakCount < 30 && (
                    <View style={styles.milestoneContainer}>
                        <Text style={styles.milestoneText}>
                            {getNextMilestone(streakCount)} days to next milestone
                        </Text>
                        <View style={styles.milestoneBar}>
                            <View
                                style={[
                                    styles.milestoneProgress,
                                    { width: `${getMilestoneProgress(streakCount)}%` }
                                ]}
                            />
                        </View>
                    </View>
                )}
            </LinearGradient>
        </View>
    );
}

function getNextMilestone(streak: number): number {
    const milestones = [3, 7, 14, 30];
    return milestones.find(m => m > streak) || 30;
}

function getMilestoneProgress(streak: number): number {
    if (streak < 3) return (streak / 3) * 100;
    if (streak < 7) return ((streak - 3) / 4) * 100;
    if (streak < 14) return ((streak - 7) / 7) * 100;
    if (streak < 30) return ((streak - 14) / 16) * 100;
    return 100;
}

const styles = StyleSheet.create({
    container: {
        marginVertical: Spacing.sm,
    },
    card: {
        borderRadius: BorderRadius.md,
        padding: Spacing.base,
        position: 'relative',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    glow: {
        position: 'absolute',
        top: -20,
        left: -20,
        right: -20,
        bottom: -20,
        backgroundColor: '#FFF',
        opacity: 0.1,
    },
    particlesContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    particle: {
        position: 'absolute',
        top: '50%',
    },
    particleText: {
        fontSize: 16,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    flameContainer: {
        width: 60,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    flameEmoji: {
        fontSize: 40,
    },
    info: {
        flex: 1,
    },
    streakRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: Spacing.xs,
    },
    streakCount: {
        fontSize: 32,
        fontWeight: '800',
        color: Colors.text,
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    streakLabel: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        color: 'rgba(255, 255, 255, 0.9)',
    },
    streakMessage: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        color: 'rgba(255, 255, 255, 0.9)',
        marginTop: 2,
    },
    longestStreakContainer: {
        marginTop: Spacing.xs,
    },
    longestStreakLabel: {
        fontSize: Typography.sizes.xs,
        color: 'rgba(255, 255, 255, 0.8)',
        fontWeight: '500',
    },
    milestoneContainer: {
        marginTop: Spacing.md,
    },
    milestoneText: {
        fontSize: Typography.sizes.xs,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: Spacing.xs,
        textAlign: 'center',
    },
    milestoneBar: {
        height: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    milestoneProgress: {
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 2,
    },
});
