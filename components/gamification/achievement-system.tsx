import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    unlocked: boolean;
    progress?: number;
    maxProgress?: number;
    unlockedAt?: string;
}

interface AchievementPopupProps {
    achievement: Achievement | null;
    visible: boolean;
    onClose: () => void;
}

export function AchievementPopup({ achievement, visible, onClose }: AchievementPopupProps) {
    const slideAnim = useRef(new Animated.Value(-300)).current;
    const scaleAnim = useRef(new Animated.Value(0)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;
    const confettiAnims = useRef(
        Array.from({ length: 20 }, () => ({
            translateY: new Animated.Value(0),
            translateX: new Animated.Value(0),
            rotate: new Animated.Value(0),
            opacity: new Animated.Value(1),
        }))
    ).current;

    useEffect(() => {
        if (visible && achievement) {
            // Slide in from top
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 50,
                friction: 7,
            }).start();

            // Scale animation for icon
            Animated.sequence([
                Animated.delay(300),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    useNativeDriver: true,
                    tension: 100,
                    friction: 5,
                }),
            ]).start();

            // Rotation animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(rotateAnim, {
                        toValue: 1,
                        duration: 2000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(rotateAnim, {
                        toValue: 0,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                ])
            ).start();

            // Glow pulse
            Animated.loop(
                Animated.sequence([
                    Animated.timing(glowAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(glowAnim, {
                        toValue: 0,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            ).start();

            // Confetti animation
            confettiAnims.forEach((anim, index) => {
                const angle = (index / confettiAnims.length) * Math.PI * 2;
                const distance = 150 + Math.random() * 100;

                Animated.parallel([
                    Animated.timing(anim.translateX, {
                        toValue: Math.cos(angle) * distance,
                        duration: 1500 + Math.random() * 500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(anim.translateY, {
                        toValue: Math.sin(angle) * distance,
                        duration: 1500 + Math.random() * 500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(anim.rotate, {
                        toValue: Math.random() * 360,
                        duration: 1500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(anim.opacity, {
                        toValue: 0,
                        duration: 1500,
                        useNativeDriver: true,
                    }),
                ]).start();
            });

            // Auto-close after 5 seconds
            const timeout = setTimeout(() => {
                handleClose();
            }, 5000);

            return () => clearTimeout(timeout);
        } else {
            slideAnim.setValue(-300);
            scaleAnim.setValue(0);
            confettiAnims.forEach(anim => {
                anim.translateX.setValue(0);
                anim.translateY.setValue(0);
                anim.rotate.setValue(0);
                anim.opacity.setValue(1);
            });
        }
    }, [visible, achievement]);

    const handleClose = () => {
        Animated.timing(slideAnim, {
            toValue: -300,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            onClose();
        });
    };

    if (!achievement) return null;

    const rarityColors = getRarityColors(achievement.rarity);
    const rotation = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={handleClose}
            >
                <Animated.View
                    style={[
                        styles.container,
                        { transform: [{ translateY: slideAnim }] },
                    ]}
                >
                    <LinearGradient
                        colors={rarityColors.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.card}
                    >
                        {/* Glow effect */}
                        <Animated.View
                            style={[
                                styles.glow,
                                { opacity: glowAnim },
                            ]}
                        />

                        {/* Confetti */}
                        <View style={styles.confettiContainer}>
                            {confettiAnims.map((anim, index) => (
                                <Animated.View
                                    key={index}
                                    style={[
                                        styles.confetti,
                                        {
                                            transform: [
                                                { translateX: anim.translateX },
                                                { translateY: anim.translateY },
                                                {
                                                    rotate: anim.rotate.interpolate({
                                                        inputRange: [0, 360],
                                                        outputRange: ['0deg', '360deg'],
                                                    })
                                                },
                                            ],
                                            opacity: anim.opacity,
                                        },
                                    ]}
                                >
                                    <Text style={styles.confettiText}>
                                        {['✨', '⭐', '🎉', '🎊', '💫'][index % 5]}
                                    </Text>
                                </Animated.View>
                            ))}
                        </View>

                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.headerText}>🏆 Achievement Unlocked!</Text>
                            <View style={[styles.rarityBadge, { backgroundColor: rarityColors.badge }]}>
                                <Text style={styles.rarityText}>{achievement.rarity.toUpperCase()}</Text>
                            </View>
                        </View>

                        {/* Icon */}
                        <Animated.View
                            style={[
                                styles.iconContainer,
                                {
                                    transform: [
                                        { scale: scaleAnim },
                                        { rotate: rotation },
                                    ],
                                },
                            ]}
                        >
                            <Text style={styles.icon}>{achievement.icon}</Text>
                        </Animated.View>

                        {/* Info */}
                        <View style={styles.info}>
                            <Text style={styles.name}>{achievement.name}</Text>
                            <Text style={styles.description}>{achievement.description}</Text>
                        </View>

                        {/* Close Button */}
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={handleClose}
                        >
                            <Text style={styles.closeButtonText}>Awesome! ✓</Text>
                        </TouchableOpacity>
                    </LinearGradient>
                </Animated.View>
            </TouchableOpacity>
        </Modal>
    );
}

interface AchievementCardProps {
    achievement: Achievement;
    onPress?: () => void;
}

export function AchievementCard({ achievement, onPress }: AchievementCardProps) {
    const rarityColors = getRarityColors(achievement.rarity);
    const progress = achievement.progress || 0;
    const maxProgress = achievement.maxProgress || 100;
    const progressPercent = (progress / maxProgress) * 100;

    return (
        <TouchableOpacity
            style={styles.achievementCard}
            onPress={onPress}
            activeOpacity={0.8}
            disabled={!achievement.unlocked}
        >
            <LinearGradient
                colors={achievement.unlocked ? rarityColors.gradient : ['#374151', '#4B5563']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.achievementGradient}
            >
                {/* Lock overlay */}
                {!achievement.unlocked && (
                    <View style={styles.lockOverlay}>
                        <Text style={styles.lockIcon}>🔒</Text>
                    </View>
                )}

                {/* Icon */}
                <View style={styles.achievementIcon}>
                    <Text style={styles.achievementIconText}>{achievement.icon}</Text>
                </View>

                {/* Info */}
                <View style={styles.achievementInfo}>
                    <View style={styles.achievementHeader}>
                        <Text
                            style={styles.achievementName}
                            numberOfLines={1}
                        >
                            {achievement.name}
                        </Text>
                        {achievement.unlocked && (
                            <View style={[styles.rarityDot, { backgroundColor: rarityColors.badge }]} />
                        )}
                    </View>

                    <Text
                        style={styles.achievementDescription}
                        numberOfLines={2}
                    >
                        {achievement.description}
                    </Text>

                    {/* Progress bar for locked achievements */}
                    {!achievement.unlocked && achievement.maxProgress && (
                        <View style={styles.progressContainer}>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${progressPercent}%` }
                                    ]}
                                />
                            </View>
                            <Text style={styles.progressText}>
                                {progress}/{maxProgress}
                            </Text>
                        </View>
                    )}

                    {/* Unlocked date */}
                    {achievement.unlocked && achievement.unlockedAt && (
                        <Text style={styles.unlockedDate}>
                            Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                        </Text>
                    )}
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
}

function getRarityColors(rarity: Achievement['rarity']) {
    switch (rarity) {
        case 'common':
            return {
                gradient: ['#6B7280', '#9CA3AF'],
                badge: '#9CA3AF',
            };
        case 'rare':
            return {
                gradient: ['#3B82F6', '#60A5FA'],
                badge: '#60A5FA',
            };
        case 'epic':
            return {
                gradient: ['#8B5CF6', '#A78BFA'],
                badge: '#A78BFA',
            };
        case 'legendary':
            return {
                gradient: ['#F59E0B', '#FBBF24'],
                badge: '#FBBF24',
            };
    }
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'flex-start',
        paddingTop: 60,
    },
    container: {
        marginHorizontal: Spacing.xl,
    },
    card: {
        borderRadius: BorderRadius.lg,
        padding: Spacing.xl,
        position: 'relative',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 16,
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
    confettiContainer: {
        position: 'absolute',
        top: '50%',
        left: '50%',
    },
    confetti: {
        position: 'absolute',
    },
    confettiText: {
        fontSize: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    headerText: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.text,
    },
    rarityBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.sm,
    },
    rarityText: {
        fontSize: Typography.sizes.xs,
        fontWeight: '700',
        color: Colors.text,
    },
    iconContainer: {
        alignItems: 'center',
        marginVertical: Spacing.xl,
    },
    icon: {
        fontSize: 80,
    },
    info: {
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    name: {
        fontSize: Typography.sizes['2xl'],
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.xs,
        textAlign: 'center',
    },
    description: {
        fontSize: Typography.sizes.base,
        color: 'rgba(255, 255, 255, 0.9)',
        textAlign: 'center',
        lineHeight: 22,
    },
    closeButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.base,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    closeButtonText: {
        color: Colors.text,
        fontSize: Typography.sizes.base,
        fontWeight: '600',
    },
    // Achievement Card Styles
    achievementCard: {
        marginBottom: Spacing.base,
    },
    achievementGradient: {
        flexDirection: 'row',
        padding: Spacing.base,
        borderRadius: BorderRadius.md,
        position: 'relative',
        overflow: 'hidden',
    },
    lockOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    lockIcon: {
        fontSize: 32,
    },
    achievementIcon: {
        width: 60,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    achievementIconText: {
        fontSize: 40,
    },
    achievementInfo: {
        flex: 1,
    },
    achievementHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginBottom: 4,
    },
    achievementName: {
        fontSize: Typography.sizes.base,
        fontWeight: '700',
        color: Colors.text,
        flex: 1,
    },
    rarityDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    achievementDescription: {
        fontSize: Typography.sizes.sm,
        color: 'rgba(255, 255, 255, 0.8)',
        lineHeight: 18,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginTop: Spacing.xs,
    },
    progressBar: {
        flex: 1,
        height: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        borderRadius: 2,
    },
    progressText: {
        fontSize: Typography.sizes.xs,
        color: 'rgba(255, 255, 255, 0.7)',
        minWidth: 40,
    },
    unlockedDate: {
        fontSize: Typography.sizes.xs,
        color: 'rgba(255, 255, 255, 0.6)',
        marginTop: 4,
    },
});
