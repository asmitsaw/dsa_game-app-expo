import * as Google from 'expo-auth-session/providers/google';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { useAppStore } from '../store';
import { supabase } from '../supabase';

// Complete auth session when returning from browser
WebBrowser.maybeCompleteAuthSession();

export function useGoogleAuth() {
    const setUser = useAppStore((state) => state.setUser);
    const setAuthenticated = useAppStore((state) => state.setAuthenticated);

    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || webClientId;
    const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || webClientId;

    const [request, response, promptAsync] = Google.useAuthRequest({
        // Web Client ID from Google Cloud Console
        webClientId,
        // Android Client ID (falls back to web client ID)
        androidClientId,
        // iOS Client ID (falls back to web client ID)
        iosClientId,
    });

    useEffect(() => {
        async function handleGoogleResponse() {
            if (response?.type === 'success') {
                const { authentication } = response;

                if (authentication?.idToken) {
                    try {
                        // Sign in with Google ID token
                        const { data, error } = await supabase.auth.signInWithIdToken({
                            provider: 'google',
                            token: authentication.idToken,
                            access_token: authentication.accessToken,
                        });

                        if (error) {
                            console.error('Supabase auth error:', error);
                            alert('Google sign-in failed: ' + error.message);
                            return;
                        }

                        if (data.user) {
                            // Check if profile exists, if not create one
                            const { data: existingProfile, error: profileError } = await supabase
                                .from('profiles')
                                .select('*')
                                .eq('id', data.user.id)
                                .single();

                            if (profileError && profileError.code === 'PGRST116') {
                                // Profile doesn't exist, create it
                                const { error: insertError } = await supabase
                                    .from('profiles')
                                    .insert({
                                        id: data.user.id,
                                        email: data.user.email!,
                                        full_name: data.user.user_metadata.full_name || data.user.email!.split('@')[0],
                                        avatar: data.user.user_metadata.avatar_url || '👨‍💻',
                                    });

                                if (insertError) {
                                    console.error('Profile creation error:', insertError);
                                }

                                // Initialize first world as unlocked
                                const { data: worlds } = await supabase
                                    .from('worlds')
                                    .select('id')
                                    .order('order_index')
                                    .limit(1);

                                if (worlds && worlds.length > 0) {
                                    await supabase.from('user_world_progress').insert({
                                        user_id: data.user.id,
                                        world_id: worlds[0].id,
                                        is_unlocked: true,
                                    });
                                }
                            }

                            // Fetch profile and update store
                            const { data: profile } = await supabase
                                .from('profiles')
                                .select('*')
                                .eq('id', data.user.id)
                                .single();

                            if (profile) {
                                setUser(profile);
                                setAuthenticated(true);
                                router.replace('/(main)/home' as any);
                            }
                        }
                    } catch (error: any) {
                        console.error('Google auth error:', error);
                        alert('Authentication failed: ' + error.message);
                    }
                }
            } else if (response?.type === 'error') {
                console.error('Google auth error:', response.error);
                alert('Google sign-in was cancelled or failed');
            }
        }

        handleGoogleResponse();
    }, [response]);

    return {
        promptAsync,
        loading: !request,
        request,
    };
}
