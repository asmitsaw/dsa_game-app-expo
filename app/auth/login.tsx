import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { authApi } from '@/lib/api';
import { useGoogleAuth } from '@/lib/hooks/useGoogleAuth';
import { useAppStore } from '@/lib/store';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function LoginScreen() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);

    // Google OAuth hook
    const { promptAsync, loading: googleLoading } = useGoogleAuth();

    const handleEmailAuth = async () => {
        if (!email || !password) {
            alert('Please fill in all fields');
            return;
        }

        if (!isLogin && !fullName) {
            alert('Please enter your full name');
            return;
        }

        setLoading(true);
        try {
            if (isLogin) {
                const { session } = await authApi.signIn({ email, password });
                console.log('✅ Login: Session received:', !!session);

                if (session?.user) {
                    console.log('✅ Login: Fetching profile for user:', session.user.id);
                    const profile = await authApi.getUserProfile(session.user.id);
                    console.log('✅ Login: Profile received:', profile);

                    if (profile) {
                        // Profile exists, login successful
                        console.log('✅ Login: Setting user in store:', profile.full_name);
                        useAppStore.getState().setUser(profile);
                        useAppStore.getState().setAuthenticated(true);
                        console.log('✅ Login: Store updated, navigating to home');
                        router.replace('/(main)/home' as any);
                    } else {
                        // Session exists but no profile - this shouldn't happen
                        console.error('❌ Login: Profile not found for user');
                        alert('Profile not found. Please contact support or try signing up again.');
                        await authApi.signOut();
                    }
                }
            } else {
                // Sign up
                await authApi.signUp({
                    email,
                    password,
                    fullName,
                });
                alert('Account created! Please login.');
                setIsLogin(true);
            }
        } catch (error: any) {
            alert(error.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleAuth = async () => {
        try {
            await promptAsync();
        } catch (error: any) {
            console.error('Google auth error:', error);
            alert('Google sign-in failed: ' + error.message);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#0A0E27', '#141938']}
                style={styles.gradient}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.title}>
                                {isLogin ? 'Welcome Back!' : 'Create Account'}
                            </Text>
                            <Text style={styles.subtitle}>
                                {isLogin
                                    ? 'Continue your DSA journey'
                                    : 'Start your coding adventure'}
                            </Text>
                        </View>

                        {/* Form */}
                        <Card style={styles.formCard}>
                            {!isLogin && (
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Full Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter your name"
                                        placeholderTextColor={Colors.textMuted}
                                        value={fullName}
                                        onChangeText={setFullName}
                                        autoCapitalize="words"
                                    />
                                </View>
                            )}

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Email</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your email"
                                    placeholderTextColor={Colors.textMuted}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Password</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your password"
                                    placeholderTextColor={Colors.textMuted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>

                            {isLogin && (
                                <TouchableOpacity style={styles.forgotPassword}>
                                    <Text style={styles.forgotPasswordText}>
                                        Forgot Password?
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <Button
                                title={isLogin ? 'Login' : 'Sign Up'}
                                onPress={handleEmailAuth}
                                variant="primary"
                                loading={loading}
                                style={styles.authButton}
                            />
                        </Card>

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>OR</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Google OAuth */}
                        <Button
                            title="Continue with Google"
                            onPress={handleGoogleAuth}
                            variant="outline"
                            icon={<Text style={styles.googleIcon}>🔍</Text>}
                            loading={googleLoading}
                        />

                        {/* Toggle */}
                        <View style={styles.toggleContainer}>
                            <Text style={styles.toggleText}>
                                {isLogin ? "Don't have an account?" : 'Already have an account?'}
                            </Text>
                            <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                                <Text style={styles.toggleLink}>
                                    {isLogin ? 'Sign Up' : 'Login'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </LinearGradient>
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
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: 60,
        paddingBottom: 40,
    },
    header: {
        marginBottom: Spacing['2xl'],
    },
    title: {
        fontSize: Typography.sizes['4xl'],
        fontWeight: '800',
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: Typography.sizes.lg,
        color: Colors.textSecondary,
    },
    formCard: {
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    inputGroup: {
        marginBottom: Spacing.lg,
    },
    label: {
        fontSize: Typography.sizes.sm,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: BorderRadius.base,
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.md,
        fontSize: Typography.sizes.base,
        color: Colors.text,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: Spacing.base,
    },
    forgotPasswordText: {
        color: Colors.primary,
        fontSize: Typography.sizes.sm,
    },
    authButton: {
        marginTop: Spacing.base,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.xl,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border,
    },
    dividerText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.sm,
        marginHorizontal: Spacing.base,
    },
    googleIcon: {
        fontSize: 20,
    },
    toggleContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Spacing.xl,
        gap: Spacing.xs,
    },
    toggleText: {
        color: Colors.textSecondary,
        fontSize: Typography.sizes.base,
    },
    toggleLink: {
        color: Colors.primary,
        fontSize: Typography.sizes.base,
        fontWeight: '600',
    },
});
