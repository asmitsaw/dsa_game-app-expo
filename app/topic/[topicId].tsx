import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

type TopicTab = 'learn' | 'practice' | 'challenge';

const mockProblems = [
    { id: 'p1', name: 'Two Sum', difficulty: 'easy', solved: true },
    { id: 'p2', name: 'Best Time to Buy and Sell Stock', difficulty: 'easy', solved: true },
    { id: 'p3', name: 'Container With Most Water', difficulty: 'medium', solved: false },
    { id: 'p4', name: 'Trapping Rain Water', difficulty: 'hard', solved: false },
];

export default function TopicScreen() {
    const { topicId } = useLocalSearchParams();
    const [activeTab, setActiveTab] = useState<TopicTab>('learn');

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
                        <Text style={styles.title}>Two Pointers</Text>
                        <Text style={styles.subtitle}>Arrays • Medium Difficulty</Text>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabs}>
                        <TabButton title="Learn" active={activeTab === 'learn'} onPress={() => setActiveTab('learn')} />
                        <TabButton title="Practice" active={activeTab === 'practice'} onPress={() => setActiveTab('practice')} />
                        <TabButton title="Challenge" active={activeTab === 'challenge'} onPress={() => setActiveTab('challenge')} />
                    </View>

                    {/* Content */}
                    {activeTab === 'learn' && <LearnContent />}
                    {activeTab === 'practice' && <PracticeContent problems={mockProblems} />}
                    {activeTab === 'challenge' && <ChallengeContent />}
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

function TabButton({ title, active, onPress }: { title: string; active: boolean; onPress: () => void }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.tab, active && styles.tabActive]}
        >
            <Text style={[styles.tabText, active && styles.tabTextActive]}>{title}</Text>
        </TouchableOpacity>
    );
}

function LearnContent() {
    return (
        <View style={styles.content}>
            <Card style={styles.learnCard}>
                <Text style={styles.learnTitle}>📚 What is Two Pointers?</Text>
                <Text style={styles.learnText}>
                    The two-pointer technique is an efficient way to solve array problems.
                    It uses two pointers that traverse the array from different positions.
                </Text>

                <Text style={styles.learnTitle}>💡 When to Use</Text>
                <Text style={styles.learnText}>
                    • Searching pairs in a sorted array{'\n'}
                    • Finding subarrays meeting certain criteria{'\n'}
                    • Reversing arrays in-place{'\n'}
                    • Removing duplicates
                </Text>

                <Text style={styles.learnTitle}>⚡ Time Complexity</Text>
                <Text style={styles.learnText}>
                    O(n) - Linear time, much better than nested loops O(n²)
                </Text>
            </Card>

            <Button title="Start Practice →" onPress={() => { }} variant="primary" />
        </View>
    );
}

function PracticeContent({ problems }: { problems: typeof mockProblems }) {
    return (
        <View style={styles.content}>
            {problems.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
            ))}
        </View>
    );
}

function ChallengeContent() {
    return (
        <View style={styles.content}>
            <Card style={styles.challengeCard}>
                <Text style={styles.challengeIcon}>⏱️</Text>
                <Text style={styles.challengeTitle}>Timed Challenge</Text>
                <Text style={styles.challengeDescription}>
                    Solve 3 problems in 45 minutes. No hints allowed!
                </Text>
                <Text style={styles.xpReward}>+100 XP Bonus</Text>
                <Button title="Start Challenge" onPress={() => { }} variant="primary" style={{ marginTop: Spacing.base }} />
            </Card>
        </View>
    );
}

function ProblemCard({ problem }: { problem: typeof mockProblems[0] }) {
    const difficultyColors: { [key: string]: string } = {
        easy: Colors.easy,
        medium: Colors.medium,
        hard: Colors.hard,
    };

    return (
        <TouchableOpacity onPress={() => router.push(`/problem/${problem.id}` as any)} activeOpacity={0.8}>
            <Card style={styles.problemCard}>
                <View style={styles.problemHeader}>
                    <Text style={styles.problemName}>{problem.name}</Text>
                    {problem.solved && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <View style={[styles.difficultyBadge, { backgroundColor: `${difficultyColors[problem.difficulty]}20` }]}>
                    <Text style={[styles.difficultyText, { color: difficultyColors[problem.difficulty] }]}>
                        {problem.difficulty}
                    </Text>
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
        marginBottom: Spacing.xl,
    },
    title: {
        fontSize: Typography.sizes['3xl'],
        fontWeight: '800',
        color: Colors.text,
        marginBottom: Spacing.xs,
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
    content: {
        gap: Spacing.base,
    },
    learnCard: {
        padding: Spacing.lg,
        gap: Spacing.base,
    },
    learnTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.text,
        marginTop: Spacing.md,
    },
    learnText: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
        lineHeight: 24,
    },
    problemCard: {
        padding: Spacing.lg,
    },
    problemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    problemName: {
        fontSize: Typography.sizes.lg,
        fontWeight: '600',
        color: Colors.text,
        flex: 1,
    },
    checkmark: {
        fontSize: 24,
        color: Colors.success,
    },
    difficultyBadge: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.base,
        alignSelf: 'flex-start',
    },
    difficultyText: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    challengeCard: {
        padding: Spacing.xl,
        alignItems: 'center',
    },
    challengeIcon: {
        fontSize: 64,
        marginBottom: Spacing.base,
    },
    challengeTitle: {
        fontSize: Typography.sizes['2xl'],
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    challengeDescription: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.base,
    },
    xpReward: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.success,
    },
});
