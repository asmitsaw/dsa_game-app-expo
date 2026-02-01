import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - (Spacing.xl * 2);

interface World {
    id: string;
    name: string;
    icon: string;
    description: string;
    progress: number;
    unlocked: boolean;
    order_index: number;
    theme_color?: string;
    level_range?: string;
}

interface WorldMapProps {
    worlds: World[];
    currentWorldId?: string;
}

export function WorldMap({ worlds, currentWorldId }: WorldMapProps) {
    const scrollViewRef = useRef<ScrollView>(null);
    const scrollX = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Auto-scroll to current world
        if (currentWorldId) {
            const index = worlds.findIndex(w => w.id === currentWorldId);
            if (index !== -1 && scrollViewRef.current) {
                scrollViewRef.current.scrollTo({
                    x: index * (CARD_WIDTH + Spacing.base),
                    animated: true,
                });
            }
        }
    }, [currentWorldId, worlds]);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>🗺️ Learning Journey</Text>
                <Text style={styles.subtitle}>
                    {worlds.filter(w => w.unlocked).length} / {worlds.length} Worlds Unlocked
                </Text>
            </View>

            {/* World Cards Carousel */}
            <Animated.ScrollView
                ref={scrollViewRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                snapToInterval={CARD_WIDTH + Spacing.base}
                decelerationRate="fast"
                contentContainerStyle={styles.scrollContent}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
            >
                {worlds.map((world, index) => (
                    <WorldCard
                        key={world.id}
                        world={world}
                        index={index}
                        scrollX={scrollX}
                        isActive={world.id === currentWorldId}
                    />
                ))}
            </Animated.ScrollView>

            {/* Pagination Dots */}
            <View style={styles.pagination}>
                {worlds.map((world, index) => {
                    const inputRange = [
                        (index - 1) * (CARD_WIDTH + Spacing.base),
                        index * (CARD_WIDTH + Spacing.base),
                        (index + 1) * (CARD_WIDTH + Spacing.base),
                    ];

                    const dotWidth = scrollX.interpolate({
                        inputRange,
                        outputRange: [8, 24, 8],
                        extrapolate: 'clamp',
                    });

                    const opacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.3, 1, 0.3],
                        extrapolate: 'clamp',
                    });

                    return (
                        <Animated.View
                            key={world.id}
                            style={[
                                styles.dot,
                                {
                                    width: dotWidth,
                                    opacity,
                                    backgroundColor: world.unlocked ? Colors.primary : Colors.textMuted,
                                },
                            ]}
                        />
                    );
                })}
            </View>
        </View>
    );
}

interface WorldCardProps {
    world: World;
    index: number;
    scrollX: Animated.Value;
    isActive: boolean;
}

function WorldCard({ world, index, scrollX, isActive }: WorldCardProps) {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isActive && world.unlocked) {
            // Pulse animation for active world
            Animated.loop(
                Animated.sequence([
                    Animated.timing(scaleAnim, {
                        toValue: 1.02,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(scaleAnim, {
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
                        duration: 1500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(glowAnim, {
                        toValue: 0,
                        duration: 1500,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        }
    }, [isActive, world.unlocked]);

    const inputRange = [
        (index - 1) * (CARD_WIDTH + Spacing.base),
        index * (CARD_WIDTH + Spacing.base),
        (index + 1) * (CARD_WIDTH + Spacing.base),
    ];

    const scale = scrollX.interpolate({
        inputRange,
        outputRange: [0.9, 1, 0.9],
        extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.6, 1, 0.6],
        extrapolate: 'clamp',
    });

    const handlePress = () => {
        if (world.unlocked) {
            router.push(`/world/${world.id}` as any);
        }
    };

    const gradientColors = world.unlocked
        ? [world.theme_color || '#6366F1', '#8B5CF6']
        : ['#374151', '#4B5563'];

    return (
        <Animated.View
            style={[
                styles.cardContainer,
                {
                    transform: [{ scale: Animated.multiply(scale, scaleAnim) }],
                    opacity,
                },
            ]}
        >
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={handlePress}
                disabled={!world.unlocked}
                style={styles.cardTouchable}
            >
                <LinearGradient
                    colors={gradientColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.card}
                >
                    {/* Glow effect for active world */}
                    {isActive && world.unlocked && (
                        <Animated.View
                            style={[
                                styles.activeGlow,
                                { opacity: glowAnim },
                            ]}
                        />
                    )}

                    {/* Lock Overlay */}
                    {!world.unlocked && (
                        <View style={styles.lockOverlay}>
                            <Text style={styles.lockIcon}>🔒</Text>
                            <Text style={styles.lockText}>Complete previous world</Text>
                        </View>
                    )}

                    {/* World Icon */}
                    <View style={styles.iconContainer}>
                        <Text style={styles.worldIcon}>{world.icon}</Text>
                        {world.unlocked && world.progress === 100 && (
                            <View style={styles.completeBadge}>
                                <Text style={styles.completeBadgeText}>✓</Text>
                            </View>
                        )}
                    </View>

                    {/* World Info */}
                    <View style={styles.worldInfo}>
                        <View style={styles.worldHeader}>
                            <Text style={styles.worldName}>{world.name}</Text>
                            {world.level_range && (
                                <View style={styles.levelBadge}>
                                    <Text style={styles.levelBadgeText}>{world.level_range}</Text>
                                </View>
                            )}
                        </View>

                        <Text
                            style={styles.worldDescription}
                            numberOfLines={2}
                        >
                            {world.description}
                        </Text>

                        {/* Progress Bar */}
                        {world.unlocked && (
                            <View style={styles.progressContainer}>
                                <View style={styles.progressBar}>
                                    <View
                                        style={[
                                            styles.progressFill,
                                            { width: `${world.progress}%` }
                                        ]}
                                    />
                                </View>
                                <Text style={styles.progressText}>
                                    {Math.round(world.progress)}%
                                </Text>
                            </View>
                        )}

                        {/* Action Button */}
                        <View style={styles.actionButton}>
                            <Text style={styles.actionButtonText}>
                                {!world.unlocked
                                    ? '🔒 Locked'
                                    : world.progress === 100
                                        ? '✓ Completed'
                                        : world.progress > 0
                                            ? '▶ Continue'
                                            : '🚀 Start'}
                            </Text>
                        </View>
                    </View>

                    {/* Order Badge */}
                    <View style={styles.orderBadge}>
                        <Text style={styles.orderText}>{world.order_index}</Text>
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginVertical: Spacing.base,
    },
    header: {
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.base,
    },
    title: {
        fontSize: Typography.sizes['2xl'],
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    subtitle: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        gap: Spacing.base,
    },
    cardContainer: {
        width: CARD_WIDTH,
    },
    cardTouchable: {
        width: '100%',
    },
    card: {
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        minHeight: 280,
        position: 'relative',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 12,
    },
    activeGlow: {
        position: 'absolute',
        top: -20,
        left: -20,
        right: -20,
        bottom: -20,
        backgroundColor: '#FFF',
        opacity: 0.1,
    },
    lockOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BorderRadius.lg,
        zIndex: 10,
    },
    lockIcon: {
        fontSize: 48,
        marginBottom: Spacing.sm,
    },
    lockText: {
        color: Colors.text,
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: Spacing.md,
        position: 'relative',
    },
    worldIcon: {
        fontSize: 72,
    },
    completeBadge: {
        position: 'absolute',
        top: 0,
        right: '30%',
        backgroundColor: Colors.success,
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: Colors.text,
    },
    completeBadgeText: {
        color: Colors.text,
        fontSize: 16,
        fontWeight: '700',
    },
    worldInfo: {
        flex: 1,
    },
    worldHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.xs,
    },
    worldName: {
        fontSize: Typography.sizes.xl,
        fontWeight: '700',
        color: Colors.text,
        flex: 1,
    },
    levelBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.sm,
    },
    levelBadgeText: {
        color: Colors.text,
        fontSize: Typography.sizes.xs,
        fontWeight: '600',
    },
    worldDescription: {
        fontSize: Typography.sizes.sm,
        color: 'rgba(255, 255, 255, 0.9)',
        marginBottom: Spacing.md,
        lineHeight: 20,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    progressBar: {
        flex: 1,
        height: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: BorderRadius.full,
    },
    progressText: {
        fontSize: Typography.sizes.xs,
        fontWeight: '700',
        color: Colors.text,
        minWidth: 40,
        textAlign: 'right',
    },
    actionButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.base,
        borderRadius: BorderRadius.base,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    actionButtonText: {
        color: Colors.text,
        fontSize: Typography.sizes.base,
        fontWeight: '600',
    },
    orderBadge: {
        position: 'absolute',
        top: Spacing.base,
        right: Spacing.base,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    orderText: {
        color: Colors.text,
        fontSize: Typography.sizes.sm,
        fontWeight: '700',
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.xs,
        marginTop: Spacing.base,
    },
    dot: {
        height: 8,
        borderRadius: 4,
    },
});
