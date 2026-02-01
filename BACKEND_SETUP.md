# Backend Setup & Connectivity Guide

## Quick Start

The app is now fully connected to Supabase backend. Follow these steps to get started:

### 1. Verify Environment Variables

Check that your `.env` file has the correct Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://lfbaqequkcxymvopbibc.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_client_id
EXPO_PUBLIC_APP_ENV=development
```

### 2. Database Setup

#### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the schema file: `supabase/schema.sql`
4. Run the seed file: `supabase/seed.sql`

#### Option B: Using the App

The app includes a database utility that can seed initial data:

```typescript
import { seedDatabase } from '@/lib/utils/database';

// Call this once when setting up
await seedDatabase();
```

### 3. Test the Connection

1. Start the app: `npx expo start -c`
2. Try to sign up with a new account
3. Check if the home screen loads user data
4. Navigate to the roadmap to see worlds

## What's Connected

### ✅ Completed Integrations

1. **Authentication**
   - Email/password signup and login
   - Google OAuth (configured)
   - Session management
   - Profile creation

2. **Home Screen**
   - User profile data
   - XP and level display
   - Streak tracking
   - Daily challenges
   - Recent achievements
   - Problems solved count
   - Global rank

3. **Roadmap Screen**
   - All worlds with progress
   - Unlock status
   - Completion tracking
   - Overall progress calculation

4. **World Detail Screen**
   - World information
   - Topics list with difficulty
   - Progress per topic
   - Boss challenge unlock logic

### 🔄 Needs Integration

1. **Topic Detail Screen** - Load problems for topic
2. **Problem Screen** - Submit solutions, run tests
3. **Leaderboard Screen** - Display rankings
4. **Profile Screen** - User stats and settings

## API Reference

### Quick Examples

#### Fetch User Profile
```typescript
import { authApi } from '@/lib/api';

const profile = await authApi.getUserProfile(userId);
```

#### Get Worlds with Progress
```typescript
import { worldsApi } from '@/lib/api';

const worlds = await worldsApi.getWorldsWithProgress(userId);
```

#### Submit a Solution
```typescript
import { problemsApi } from '@/lib/api';

const submission = await problemsApi.submitSolution(
    userId,
    problemId,
    code,
    language,
    'accepted',
    10,
    10
);
```

#### Get Leaderboard
```typescript
import { leaderboardApi } from '@/lib/api';

const leaderboard = await leaderboardApi.getGlobalLeaderboard(100);
const rank = await leaderboardApi.getUserRank(userId);
```

## Database Schema

### Core Tables

**profiles**
- User account data
- XP, level, streak
- Coins and gems
- Skill level and goals

**worlds**
- DSA world definitions
- Icons and descriptions
- Order for progression

**topics**
- Topics within worlds
- Difficulty levels
- Learning content

**problems**
- Coding problems
- Test cases
- Starter code
- XP rewards

**submissions**
- User code submissions
- Test results
- Execution time
- XP earned

### Progress Tables

**user_world_progress**
- Tracks completion per world
- Unlock status
- Progress percentage

**user_topic_progress**
- Tracks completion per topic
- Unlock status
- Progress percentage

**user_achievements**
- Earned achievements
- Timestamp

**user_daily_progress**
- Daily challenge progress
- Completion status

## Common Tasks

### Add a New World

```sql
INSERT INTO worlds (name, icon, description, order_index)
VALUES ('New World', '🌟', 'Description here', 11);
```

### Add a New Topic

```sql
INSERT INTO topics (world_id, name, description, difficulty, order_index)
VALUES (
    'world-uuid-here',
    'Topic Name',
    'Description',
    'medium',
    1
);
```

### Add a New Problem

```sql
INSERT INTO problems (
    topic_id,
    title,
    description,
    difficulty,
    constraints,
    examples,
    starter_code,
    test_cases,
    xp_reward,
    order_index
) VALUES (
    'topic-uuid-here',
    'Problem Title',
    'Problem description',
    'medium',
    ARRAY['constraint 1', 'constraint 2'],
    '[{"input": "example", "output": "result"}]'::jsonb,
    '{"javascript": "function solve() {}", "python": "def solve():"}'::jsonb,
    '[{"input": {"data": 1}, "output": 2}]'::jsonb,
    20,
    1
);
```

### Refresh Leaderboard

```typescript
import { refreshLeaderboard } from '@/lib/utils/database';

await refreshLeaderboard();
```

## Troubleshooting

### Issue: "User not found" after login

**Solution:** Check that the profile was created in the `profiles` table. The signup process should automatically create it.

### Issue: "No worlds showing"

**Solution:** Run the seed script to populate the database:
```typescript
import { seedDatabase } from '@/lib/utils/database';
await seedDatabase();
```

### Issue: "First world not unlocked for new users"

**Solution:** The `initializeNewUser` function should run after signup. Check the auth API implementation.

### Issue: Data not updating in real-time

**Solution:** Make sure you're calling the load functions in `useEffect` with proper dependencies:
```typescript
useEffect(() => {
    loadData();
}, [user?.id]);
```

### Issue: "Cannot read property of undefined"

**Solution:** Add null checks before accessing user data:
```typescript
if (!user) return;
// Safe to use user.property here
```

## Performance Tips

1. **Use Selective Queries**
   ```typescript
   // Good - only fetch needed columns
   .select('id, name, xp')
   
   // Bad - fetches everything
   .select('*')
   ```

2. **Implement Pagination**
   ```typescript
   .range(0, 49) // First 50 results
   ```

3. **Cache Data in Store**
   ```typescript
   const user = useAppStore((state) => state.user);
   // Don't refetch if already in store
   ```

4. **Use Materialized Views**
   - Leaderboard already uses this
   - Refresh periodically, not on every request

## Security Notes

1. **Row Level Security (RLS)** is enabled on all user tables
2. Users can only access their own data
3. Public tables (worlds, topics, problems) are read-only
4. Never expose service role key in client code
5. Use anon key for client-side access

## Next Steps

1. Complete the remaining screen integrations
2. Add real-time subscriptions for leaderboard
3. Implement problem submission and testing
4. Add achievement checking logic
5. Set up daily challenge generation
6. Implement streak tracking automation

## Support

For issues or questions:
1. Check the console for error messages
2. Review Supabase logs in the dashboard
3. Verify RLS policies are correct
4. Check network tab for failed requests
5. Ensure environment variables are set

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [React Native Supabase Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
