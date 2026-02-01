import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Colors, Spacing, Typography } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
type Goal = 'placements' | 'cp' | 'fundamentals';

const ONBOARDING_STORAGE_KEY = 'onboarding_preferences';

export default function OnboardingScreen() {
    const [currentStep, setCurrentStep] = useState(0);
    const [skillLevel, setSkillLevel] = useState<SkillLevel | null>(null);
    const [goal, setGoal] = useState<Goal | null>(null);

    const handleNext = async () => {
        if (currentStep === 0 && skillLevel) {
            setCurrentStep(1);
        } else if (currentStep === 1 && goal) {
            // Save onboarding data for later use
            try {
                await AsyncStorage.setItem(
                    ONBOARDING_STORAGE_KEY,
                    JSON.stringify({ skillLevel, goal })
                );
            } catch (error) {
                console.error('Failed to save onboarding preferences:', error);
            }
            router.push('/auth/login');
        }
    };

    const handleSkip = () => {
        router.push('/auth/login');
    };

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
                    {/* Progress */}
                    <View style={styles.progressContainer}>
                        <View style={[styles.progressDot, currentStep >= 0 && styles.progressDotActive]} />
                        <View style={[styles.progressDot, currentStep >= 1 && styles.progressDotActive]} />
                    </View>

                    {/* Content */}
                    {currentStep === 0 ? (
                        <SkillLevelStep
                            selectedLevel={skillLevel}
                            onSelect={setSkillLevel}
                        />
                    ) : (
                        <GoalStep
                            selectedGoal={goal}
                            onSelect={setGoal}
                        />
                    )}

                    {/* Actions */}
                    <View style={styles.actions}>
                        <Button
                            title={currentStep === 0 ? 'Next' : 'Continue'}
                            onPress={handleNext}
                            variant="primary"
                            disabled={currentStep === 0 ? !skillLevel : !goal}
                        />
                        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                            <Text style={styles.skipText}>Skip for now</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

function SkillLevelStep({
    selectedLevel,
    onSelect,
}: {
    selectedLevel: SkillLevel | null;
    onSelect: (level: SkillLevel) => void;
}) {
    return (
        <View style={styles.stepContainer}>
            <Text style={styles.heading}>What's your current DSA level?</Text>
            <Text style={styles.description}>
                This helps us personalize your learning journey
            </Text>

            <View style={styles.optionsContainer}>
                <OptionCard
                    title="Beginner"
                    description="Just starting with DSA"
                    icon="🌱"
                    selected={selectedLevel === 'beginner'}
                    onPress={() => onSelect('beginner')}
                />
                <OptionCard
                    title="Intermediate"
                    description="Know basics, want to improve"
                    icon="🚀"
                    selected={selectedLevel === 'intermediate'}
                    onPress={() => onSelect('intermediate')}
                />
                <OptionCard
                    title="Advanced"
                    description="Ready for complex challenges"
                    icon="⚡"
                    selected={selectedLevel === 'advanced'}
                    onPress={() => onSelect('advanced')}
                />
            </View>
        </View>
    );
}

function GoalStep({
    selectedGoal,
    onSelect,
}: {
    selectedGoal: Goal | null;
    onSelect: (goal: Goal) => void;
}) {
    return (
        <View style={styles.stepContainer}>
            <Text style={styles.heading}>What's your goal?</Text>
            <Text style={styles.description}>
                We'll tailor your experience accordingly
            </Text>

            <View style={styles.optionsContainer}>
                <OptionCard
                    title="Placements & Interviews"
                    description="Prepare for job interviews"
                    icon="💼"
                    selected={selectedGoal === 'placements'}
                    onPress={() => onSelect('placements')}
                />
                <OptionCard
                    title="Competitive Programming"
                    description="Excel in coding contests"
                    icon="🏆"
                    selected={selectedGoal === 'cp'}
                    onPress={() => onSelect('cp')}
                />
                <OptionCard
                    title="Strong Fundamentals"
                    description="Build solid foundation"
                    icon="📚"
                    selected={selectedGoal === 'fundamentals'}
                    onPress={() => onSelect('fundamentals')}
                />
            </View>
        </View>
    );
}

function OptionCard({
    title,
    description,
    icon,
    selected,
    onPress,
}: {
    title: string;
    description: string;
    icon: string;
    selected: boolean;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.optionCardContainer}
        >
            <Card
                style={[
                    styles.optionCard,
                    selected && styles.optionCardSelected,
                ]}
            >
                <Text style={styles.optionIcon}>{icon}</Text>
                <View style={styles.optionContent}>
                    <Text style={styles.optionTitle}>{title}</Text>
                    <Text style={styles.optionDescription}>{description}</Text>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected && <View style={styles.radioDot} />}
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
    gradient: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: 60,
        paddingBottom: 40,
    },
    progressContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing['3xl'],
    },
    progressDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    progressDotActive: {
        backgroundColor: Colors.primary,
        width: 24,
    },
    stepContainer: {
        flex: 1,
    },
    heading: {
        fontSize: Typography.sizes['3xl'],
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    description: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
        marginBottom: Spacing['2xl'],
    },
    optionsContainer: {
        gap: Spacing.base,
    },
    optionCardContainer: {
        width: '100%',
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    optionCardSelected: {
        borderColor: Colors.primary,
        borderWidth: 2,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
    },
    optionIcon: {
        fontSize: 32,
        marginRight: Spacing.base,
    },
    optionContent: {
        flex: 1,
    },
    optionTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 4,
    },
    optionDescription: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
    },
    radio: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: Colors.textSecondary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioSelected: {
        borderColor: Colors.primary,
    },
    radioDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: Colors.primary,
    },
    actions: {
        marginTop: Spacing['2xl'],
        gap: Spacing.base,
    },
    skipButton: {
        padding: Spacing.md,
        alignItems: 'center',
    },
    skipText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.base,
    },
});
