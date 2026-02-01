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
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CodePlaygroundScreen() {
    const { problemId } = useLocalSearchParams();
    const [code, setCode] = useState('function twoSum(nums, target) {\n  // Your code here\n  \n}');
    const [language, setLanguage] = useState('javascript');
    const [selectedTab, setSelectedTab] = useState<'description' | 'testcases'>('description');

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#0A0E27', '#141938']}
                style={styles.gradient}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.problemTitle}>Two Sum</Text>
                    <View style={styles.difficultyBadge}>
                        <Text style={styles.difficultyText}>Easy</Text>
                    </View>
                </View>

                {/* Split View */}
                <View style={styles.splitContainer}>
                    {/* Left: Problem Description */}
                    <ScrollView style={styles.leftPanel} showsVerticalScrollIndicator={false}>
                        <View style={styles.tabs}>
                            <TouchableOpacity
                                onPress={() => setSelectedTab('description')}
                                style={[styles.tab, selectedTab === 'description' && styles.tabActive]}
                            >
                                <Text style={[styles.tabText, selectedTab === 'description' && styles.tabTextActive]}>
                                    Description
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setSelectedTab('testcases')}
                                style={[styles.tab, selectedTab === 'testcases' && styles.tabActive]}
                            >
                                <Text style={[styles.tabText, selectedTab === 'testcases' && styles.tabTextActive]}>
                                    Test Cases
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {selectedTab === 'description' ? (
                            <View style={styles.description}>
                                <Text style={styles.descTitle}>Problem Statement</Text>
                                <Text style={styles.descText}>
                                    Given an array of integers nums and an integer target, return indices of the two numbers
                                    such that they add up to target.
                                </Text>

                                <Text style={styles.descTitle}>Example</Text>
                                <Card style={styles.exampleCard}>
                                    <Text style={styles.codeText}>
                                        Input: nums = [2,7,11,15], target = 9{'\n'}
                                        Output: [0,1]{'\n'}
                                        Explanation: nums[0] + nums[1] == 9
                                    </Text>
                                </Card>

                                <Text style={styles.descTitle}>Constraints</Text>
                                <Text style={styles.descText}>
                                    • 2 ≤ nums.length ≤ 10⁴{'\n'}
                                    • -10⁹ ≤ nums[i] ≤ 10⁹{'\n'}
                                    • -10⁹ ≤ target ≤ 10⁹
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.testCases}>
                                <TestCaseCard
                                    input="nums = [2,7,11,15], target = 9"
                                    output="[0,1]"
                                    passed={true}
                                />
                                <TestCaseCard
                                    input="nums = [3,2,4], target = 6"
                                    output="[1,2]"
                                    passed={false}
                                />
                            </View>
                        )}
                    </ScrollView>

                    {/* Right: Code Editor */}
                    <View style={styles.rightPanel}>
                        <View style={styles.editorHeader}>
                            <Text style={styles.editorTitle}>Code Editor</Text>
                            <View style={styles.languageSelector}>
                                <Text style={styles.languageText}>JavaScript</Text>
                            </View>
                        </View>

                        <TextInput
                            style={styles.codeEditor}
                            value={code}
                            onChangeText={setCode}
                            multiline
                            placeholderTextColor={Colors.textMuted}
                        />

                        <View style={styles.actionsuccess}>
                            <Button title="Run Code" onPress={() => { }} variant="outline" style={styles.actionButton} />
                            <Button title="Submit" onPress={() => { }} variant="primary" style={styles.actionButton} />
                        </View>
                    </View>
                </View>
            </LinearGradient>
        </View>
    );
}

function TestCaseCard({ input, output, passed }: { input: string; output: string; passed: boolean }) {
    return (
        <Card style={styles.testCaseCard}>
            <View style={styles.testCaseHeader}>
                <Text style={styles.testCaseLabel}>Test Case</Text>
                <Text style={passed ? styles.passedBadge : styles.failedBadge}>
                    {passed ? '✓ Passed' : '✗ Failed'}
                </Text>
            </View>
            <Text style={styles.testCaseText}>Input: {input}</Text>
            <Text style={styles.testCaseText}>Expected: {output}</Text>
        </Card>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    backText: {
        color: Colors.primary,
        fontSize: Typography.sizes.base,
        fontWeight: '600',
    },
    problemTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.text,
        flex: 1,
        marginLeft: Spacing.base,
    },
    difficultyBadge: {
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.base,
    },
    difficultyText: {
        color: Colors.easy,
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
    },
    splitContainer: {
        flex: 1,
        flexDirection: 'row',
    },
    leftPanel: {
        flex: 1,
        paddingHorizontal: Spacing.base,
        paddingTop: Spacing.base,
    },
    rightPanel: {
        flex: 1,
        paddingHorizontal: Spacing.base,
        paddingTop: Spacing.base,
        borderLeftWidth: 1,
        borderLeftColor: Colors.border,
    },
    tabs: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginBottom: Spacing.base,
    },
    tab: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.base,
        borderRadius: BorderRadius.base,
    },
    tabActive: {
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
    },
    tabText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
    },
    tabTextActive: {
        color: Colors.primary,
    },
    description: {
        gap: Spacing.base,
    },
    descTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: '700',
        color: Colors.text,
        marginTop: Spacing.base,
    },
    descText: {
        fontSize: Typography.sizes.base,
        color: Colors.textSecondary,
        lineHeight: 24,
    },
    exampleCard: {
        padding: Spacing.base,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    codeText: {
        fontFamily: 'monospace',
        fontSize: Typography.sizes.sm,
        color: Colors.text,
        lineHeight: 20,
    },
    testCases: {
        gap: Spacing.base,
    },
    testCaseCard: {
        padding: Spacing.base,
    },
    testCaseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.sm,
    },
    testCaseLabel: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        color: Colors.text,
    },
    passedBadge: {
        color: Colors.success,
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
    },
    failedBadge: {
        color: Colors.error,
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
    },
    testCaseText: {
        fontSize: Typography.sizes.sm,
        color: Colors.textSecondary,
        fontFamily: 'monospace',
        marginVertical: 2,
    },
    editorHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.base,
    },
    editorTitle: {
        fontSize: Typography.sizes.base,
        fontWeight: '600',
        color: Colors.text,
    },
    languageSelector: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.base,
    },
    languageText: {
        color: Colors.text,
        fontSize: Typography.sizes.sm,
    },
    codeEditor: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        borderRadius: BorderRadius.base,
        padding: Spacing.base,
        color: Colors.text,
        fontFamily: 'monospace',
        fontSize: Typography.sizes.sm,
        textAlignVertical: 'top',
    },
    actions: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginTop: Spacing.base,
    },
    actionButton: {
        flex: 1,
    },
});
