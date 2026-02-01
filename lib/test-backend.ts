/**
 * Backend Connection Test
 * 
 * Run this to verify your Supabase connection is working
 * 
 * Usage:
 * 1. Import this in any screen
 * 2. Call testBackendConnection()
 * 3. Check console for results
 */

import { achievementsApi } from './api';
import { supabase } from './supabase';

export async function testBackendConnection() {
    console.log('🧪 Testing Backend Connection...\n');

    const results = {
        supabaseConnection: false,
        worldsLoaded: false,
        achievementsLoaded: false,
        leaderboardLoaded: false,
    };

    try {
        // Test 1: Supabase Connection
        console.log('1️⃣ Testing Supabase connection...');
        const { data: testData, error: testError } = await supabase
            .from('worlds')
            .select('id')
            .limit(1);

        if (!testError && testData) {
            results.supabaseConnection = true;
            console.log('✅ Supabase connected successfully');
        } else {
            console.error('❌ Supabase connection failed:', testError);
        }

        // Test 2: Worlds API
        console.log('\n2️⃣ Testing Worlds API...');
        const { data: worlds } = await supabase
            .from('worlds')
            .select('*')
            .order('order_index');

        if (worlds && worlds.length > 0) {
            results.worldsLoaded = true;
            console.log(`✅ Loaded ${worlds.length} worlds`);
            console.log('   First world:', worlds[0].name);
        } else {
            console.log('⚠️ No worlds found - database may need seeding');
        }

        // Test 3: Achievements API
        console.log('\n3️⃣ Testing Achievements API...');
        const achievements = await achievementsApi.getAllAchievements();

        if (achievements && achievements.length > 0) {
            results.achievementsLoaded = true;
            console.log(`✅ Loaded ${achievements.length} achievements`);
        } else {
            console.log('⚠️ No achievements found - database may need seeding');
        }

        // Test 4: Leaderboard API
        console.log('\n4️⃣ Testing Leaderboard API...');
        const { data: leaderboard } = await supabase
            .from('leaderboard')
            .select('*')
            .limit(5);

        if (leaderboard) {
            results.leaderboardLoaded = true;
            console.log(`✅ Leaderboard working (${leaderboard.length} entries)`);
        } else {
            console.log('⚠️ Leaderboard empty - no users yet');
        }

        // Summary
        console.log('\n📊 Test Summary:');
        console.log('================');
        console.log(`Supabase Connection: ${results.supabaseConnection ? '✅' : '❌'}`);
        console.log(`Worlds API: ${results.worldsLoaded ? '✅' : '⚠️'}`);
        console.log(`Achievements API: ${results.achievementsLoaded ? '✅' : '⚠️'}`);
        console.log(`Leaderboard API: ${results.leaderboardLoaded ? '✅' : '⚠️'}`);

        const allPassed = results.supabaseConnection;
        if (allPassed) {
            console.log('\n🎉 Backend is connected and working!');
        } else {
            console.log('\n⚠️ Some tests failed - check configuration');
        }

        return results;
    } catch (error) {
        console.error('\n❌ Test failed with error:', error);
        return results;
    }
}

/**
 * Test user authentication
 */
export async function testAuth(email: string, password: string) {
    console.log('🔐 Testing Authentication...\n');

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            console.error('❌ Auth failed:', error.message);
            return false;
        }

        if (data.user) {
            console.log('✅ Authentication successful');
            console.log('   User ID:', data.user.id);
            console.log('   Email:', data.user.email);
            return true;
        }

        return false;
    } catch (error) {
        console.error('❌ Auth error:', error);
        return false;
    }
}

/**
 * Quick database health check
 */
export async function quickHealthCheck() {
    try {
        const { data, error } = await supabase
            .from('worlds')
            .select('count')
            .limit(1);

        if (error) {
            console.log('❌ Database not accessible:', error.message);
            return false;
        }

        console.log('✅ Database is accessible');
        return true;
    } catch (error) {
        console.log('❌ Health check failed:', error);
        return false;
    }
}
