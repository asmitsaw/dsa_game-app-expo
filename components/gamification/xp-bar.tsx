import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

interface XPBarProps {
    currentXP: number;
    xpToNextLevel: number;
    level: number;
    showLabel?: boolean;
    animated?: boolean;
}

export function XPBar({
    currentXP,
    xpToNextLevel,
    level,
    showLabel = true,
    animated = true
}: XPBarProps) {
    const progress = Math.min((currentXP / xpToNextLevel) * 100, 100);
    const progressAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (animated) {
            // Animate progress bar
            Animated.spring(progressAnim, {
                toValue: progress,
                useNativeDriver: false,
                tension: 50,
                friction: 7,
            }).start();

            // Pulse animation for level badge
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            ).start();

            // Glow animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(glowAnim, {
                        toValue: 1,
                        duration: 2000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(glowAnim, {
                        toValue: 0,
                        duration: 2000,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            progressAnim.setValue(progress);
        }
    }, [progress, animated]);

    const progressWidth = progressAnim.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    const glowOpacity = glowAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.8],
    });

    return (
        <View style={styles.container}>
            {/* Level Badge */}
            <Animated.View
                style={[
                    styles.levelBadge,
                    { transform: [{ scale: pulseAnim }] }
                ]}
            >
                <LinearGradient
                    colors={['#6366F1', '#8B5CF6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.levelGradient}
                >
                    <Text style={styles.levelText}>{level}</Text>
                </LinearGradient>

                {/* Glow effect */}
                <Animated.View
                    style={[
                        styles.levelGlow,
                        { opacity: glowOpacity }
                    ]}
                />
            </Animated.View>

            {/* XP Bar Container */}
            <View style={styles.barContainer}>
                {showLabel && (
                    <View style={styles.labelContainer}>
                        <Text style={styles.xpText}>
                            {currentXP.toLocaleString()} / {xpToNextLevel.toLocaleString()} XP
                        </Text>
                        <Text style={styles.percentText}>{Math.round(progress)}%</Text>
                    </View>
                )}

                {/* Progress Bar Background */}
                <View style={styles.progressBarBg}>
                    {/* Animated Progress Fill */}
                    <Animated.View
                        style={[
                            styles.progressBarFillContainer,
                            { width: progressWidth }
                        ]}
                    >
                        <LinearGradient
                            colors={['#10B981', '#34D399', '#6EE7B7']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.progressBarFill}
                        >
                            {/* Shimmer effect */}
                            <Animated.View style={styles.shimmer} />
                        </LinearGradient>
                    </Animated.View>

                    {/* Milestone markers */}
                    {[25, 50, 75].map((milestone) => (
                        <View
                            key={milestone}
                            style={[
                                styles.milestone,
                                { left: `${milestone}%` },
                                progress >= milestone && styles.milestoneReached
                            ]}
                        />
                    ))}
                </View>

                {/* Next Level Preview */}
                <View style={styles.nextLevelContainer}>
                    <Text style={styles.nextLevelText}>
                        Level {level + 1}
                    </Text>
                    <View style={styles.nextLevelBadge}>
                        <Text style={styles.nextLevelBadgeText}>🎯</Text>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    levelBadge: {
        width: 56,
        height: 56,
        position: 'relative',
    },
    levelGradient: {
        width: '100%',
        height: '100%',
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        shadowColor: '#6366F1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    levelGlow: {
        position: 'absolute',
        top: -4,
        left: -4,
        right: -4,
        bottom: -4,
        borderRadius: 32,
        backgroundColor: '#6366F1',
        opacity: 0.5,
        zIndex: -1,
    },
    levelText: {
        fontSize: 24,
        fontWeight: '800',
        color: Colors.text,
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    barContainer: {
        flex: 1,
    },
    labelContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    xpText: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        color: Colors.text,
    },
    percentText: {
        fontSize: Typography.sizes.sm,
        fontWeight: '700',
        color: Colors.success,
    },
    progressBarBg: {
        height: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
        position: 'relative',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    progressBarFillContainer: {
        height: '100%',
        position: 'absolute',
        left: 0,
        top: 0,
    },
    progressBarFill: {
        height: '100%',
        borderRadius: BorderRadius.full,
        position: 'relative',
        overflow: 'hidden',
    },
    shimmer: {
        position: 'absolute',
        top: 0,
        left: -100,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        transform: [{ skewX: '-20deg' }],
    },
    milestone: {
        position: 'absolute',
        top: -2,
        width: 3,
        height: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 2,
        transform: [{ translateX: -1.5 }],
    },
    milestoneReached: {
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
    },
    nextLevelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: Spacing.xs,
        gap: Spacing.xs,
    },
    nextLevelText: {
        fontSize: Typography.sizes.xs,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    nextLevelBadge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextLevelBadgeText: {
        fontSize: 12,
    },
});
