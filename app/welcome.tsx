import { Button } from '@/components/ui/button';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
    StatusBar,
    StyleSheet,
    Text,
    View
} from 'react-native';

export default function WelcomeScreen() {
    const handleGetStarted = () => {
        router.push('/onboarding');
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#0A0E27', '#141938', '#1a1f4a']}
                style={styles.gradient}
            >
                <View style={styles.content}>
                    {/* Hero Section */}
                    <View style={styles.hero}>
                        <View style={styles.iconContainer}>
                            <Text style={styles.iconText}>⚔️</Text>
                        </View>
                        <Text style={styles.title}>DSA Quest</Text>
                        <Text style={styles.subtitle}>
                            Master Data Structures & Algorithms{'\n'}Through Epic Challenges
                        </Text>
                    </View>

                    {/* Features */}
                    <View style={styles.features}>
                        <FeatureItem icon="🎮" text="Gamified Learning Experience" />
                        <FeatureItem icon="🏆" text="Earn XP, Levels & Badges" />
                        <FeatureItem icon="⚔️" text="Conquer Boss Challenges" />
                        <FeatureItem icon="📈" text="Track Your Progress" />
                    </View>

                    {/* CTA */}
                    <View style={styles.ctaContainer}>
                        <Button
                            title="Get Started"
                            onPress={handleGetStarted}
                            variant="primary"
                            style={styles.button}
                        />
                    </View>
                </View>
            </LinearGradient>
        </View>
    );
}

function FeatureItem({ icon, text }: { icon: string; text: string }) {
    return (
        <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>{icon}</Text>
            <Text style={styles.featureText}>{text}</Text>
        </View>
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
    content: {
        flex: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: 80,
        paddingBottom: 40,
        justifyContent: 'space-between',
    },
    hero: {
        alignItems: 'center',
        marginTop: 40,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderWidth: 2,
        borderColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.xl,
    },
    iconText: {
        fontSize: 64,
    },
    title: {
        fontSize: Typography.sizes['5xl'],
        fontWeight: '800',
        color: Colors.text,
        marginBottom: Spacing.md,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: Typography.sizes.lg,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 28,
    },
    features: {
        gap: Spacing.base,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 25, 56, 0.5)',
        padding: Spacing.base,
        borderRadius: BorderRadius.base,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    featureIcon: {
        fontSize: 28,
        marginRight: Spacing.md,
    },
    featureText: {
        fontSize: Typography.sizes.base,
        color: Colors.text,
        fontWeight: '500',
    },
    ctaContainer: {
        marginTop: Spacing.xl,
    },
    button: {
        width: '100%',
    },
});
