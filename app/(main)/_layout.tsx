import { Colors } from '@/constants/theme';
import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';

export default function MainLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: Colors.backgroundSecondary,
                    borderTopWidth: 1,
                    borderTopColor: Colors.border,
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.textSecondary,
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>🏠</Text>,
                }}
            />
            <Tabs.Screen
                name="roadmap"
                options={{
                    title: 'Roadmap',
                    tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>🗺️</Text>,
                }}
            />
            <Tabs.Screen
                name="leaderboard"
                options={{
                    title: 'Leaderboard',
                    tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>🏆</Text>,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>👤</Text>,
                }}
            />
        </Tabs>
    );
}
