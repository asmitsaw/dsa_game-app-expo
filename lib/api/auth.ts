import { dataSyncService } from '../services/data-sync';
import { useAppStore } from '../store';
import { supabase } from '../supabase';
import { initializeNewUser } from '../utils/database';
import { apiClient } from './client';

export interface SignUpData {
    email: string;
    password: string;
    fullName: string;
    skillLevel?: 'beginner' | 'intermediate' | 'advanced';
    goal?: 'placements' | 'cp' | 'fundamentals';
}

export interface SignInData {
    email: string;
    password: string;
}

export const authApi = {
    // Sign up with email and password
    async signUp(data: SignUpData) {
        const { email, password, fullName, skillLevel, goal } = data;

        try {
            // Create auth user
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
            });

            if (authError) throw authError;
            if (!authData.user) throw new Error('User creation failed');

            // Create profile with retry logic
            await apiClient.executeWithRetry(async () => {
                return await supabase
                    .from('profiles')
                    .insert({
                        id: authData.user!.id,
                        email,
                        full_name: fullName,
                        skill_level: skillLevel,
                        goal,
                    });
            });

            // Initialize user data (unlock first world, etc.)
            await initializeNewUser(authData.user.id);

            // Prefetch user data
            await dataSyncService.prefetchUserData(authData.user.id);

            return authData;
        } catch (error: any) {
            console.error('Sign up error:', error);
            throw new Error(error.message || 'Failed to create account. Please try again.');
        }
    },

    // Sign in with email and password
    async signIn(data: SignInData) {
        const { email, password } = data;

        try {
            const { data: authData, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                // Provide user-friendly error messages
                if (error.message.includes('Invalid login credentials')) {
                    throw new Error('Invalid email or password');
                }
                throw error;
            }

            // Update streak with retry logic
            if (authData.user) {
                try {
                    await apiClient.executeWithRetry(async () => {
                        return await supabase.rpc('update_user_streak', {
                            user_uuid: authData.user!.id
                        });
                    });
                } catch (streakError) {
                    console.warn('Failed to update streak:', streakError);
                    // Don't fail login if streak update fails
                }

                // Prefetch user data in background
                dataSyncService.prefetchUserData(authData.user.id).catch(err => {
                    console.warn('Failed to prefetch user data:', err);
                });
            }

            return authData;
        } catch (error: any) {
            console.error('Sign in error:', error);
            throw new Error(error.message || 'Failed to sign in. Please try again.');
        }
    },

    // Sign in with Google
    async signInWithGoogle() {
        try {
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: 'exp://localhost:8081', // For Expo Go
                    // For production, use your app scheme: 'yourapp://auth/callback'
                },
            });

            if (error) throw error;
            return data;
        } catch (error: any) {
            console.error('Google sign in error:', error);
            throw new Error('Failed to sign in with Google. Please try again.');
        }
    },

    // Sign out
    async signOut() {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;

            // Clear store and cache
            useAppStore.getState().logout();
            await dataSyncService.clearAllCaches();
        } catch (error: any) {
            console.error('Sign out error:', error);
            // Force logout even if API call fails
            useAppStore.getState().logout();
            await dataSyncService.clearAllCaches();
        }
    },

    // Get current session
    async getSession() {
        try {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) throw error;
            return session;
        } catch (error: any) {
            console.error('Get session error:', error);
            return null;
        }
    },

    // Listen to auth changes
    onAuthStateChange(callback: (event: string, session: any) => void) {
        return supabase.auth.onAuthStateChange(callback);
    },

    // Get user profile with caching
    async getUserProfile(userId: string) {
        try {
            const profile = await apiClient.executeWithRetry(async () => {
                return await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', userId)
                    .maybeSingle();
            });

            // Return null if profile doesn't exist (valid case for new users)
            return profile;
        } catch (error: any) {
            console.error('Get user profile error:', error);
            // Return null instead of throwing to allow app to continue
            return null;
        }
    },

    // Update user profile
    async updateProfile(userId: string, updates: Partial<SignUpData>) {
        try {
            const data = await apiClient.executeWithRetry(async () => {
                const result = await supabase
                    .from('profiles')
                    .update(updates)
                    .eq('id', userId)
                    .select()
                    .single();

                return result;
            });

            // Invalidate cache
            await dataSyncService.invalidateCache('cache:user_profile');

            return data;
        } catch (error: any) {
            console.error('Update profile error:', error);
            throw new Error('Failed to update profile');
        }
    },

    // Check if user is authenticated
    async isAuthenticated(): Promise<boolean> {
        try {
            const session = await this.getSession();
            return !!session?.user;
        } catch {
            return false;
        }
    },

    // Refresh session
    async refreshSession() {
        try {
            const { data, error } = await supabase.auth.refreshSession();
            if (error) throw error;
            return data.session;
        } catch (error: any) {
            console.error('Refresh session error:', error);
            return null;
        }
    },
};
