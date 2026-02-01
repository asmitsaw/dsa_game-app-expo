# DSA Gamified Learning App 🎮

A fully functional gamified Data Structures & Algorithms learning platform built with React Native Expo and Supabase.

## Features ✨

- **Authentication**: Email/Password and Google OAuth
- **Gamification**: XP, Levels, Streaks, Badges, Leaderboards
- **Learning Paths**: 10 DSA worlds with structured progression
- **Code Playground**: Built-in editor with syntax highlighting
- **Progress Tracking**: Detailed analytics and achievements
- **Social Features**: Global and weekly leaderboards

## Tech Stack 🛠️

- **Frontend**: React Native Expo
- **Backend**: Supabase (PostgreSQL)
- **State Management**: Zustand
- **Styling**: Custom theme system with glassmorphism
- **Authentication**: Supabase Auth with Google OAuth

## Setup Instructions 🚀

### 1. Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Supabase account

### 2. Clone and Install

```bash
cd dsa-gamified
npm install
```

### 3. Supabase Setup

#### Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the database to be provisioned

#### Run Database Schema

1. Go to your Supabase Dashboard > SQL Editor
2. Copy the contents of `supabase/schema.sql`
3. Paste and run it in the SQL Editor
4. Copy the contents of `supabase/seed.sql`
5. Paste and run it to populate sample data

#### Configure Google OAuth

1. Go to **Authentication > Providers > Google**
2. Enable Google provider
3. Add your Google Client ID and Client Secret (from Google Cloud Console)
4. Add authorized redirect URI: `https://your-project-id.supabase.co/auth/v1/callback`

### 4. Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Fill in your Supabase credentials:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Google OAuth (from Google Cloud Console)
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# App Configuration
EXPO_PUBLIC_APP_ENV=development
```

**Where to find these:**
- **Supabase URL & Anon Key**: Supabase Dashboard > Settings > API
- **Google Client ID**: Google Cloud Console > APIs & Services > Credentials

### 5. Run the App

```bash
# Start the development server
npm start

# Run on Android
npm run android

# Run on iOS (macOS only)
npm run ios

# Run on Web
npm run web
```

## Project Structure 📁

```
dsa-gamified/
├── app/                      # Expo Router screens
│   ├── (main)/              # Main app with tabs
│   │   ├── home.tsx         # Dashboard
│   │   ├── roadmap.tsx      # DSA worlds
│   │   ├── leaderboard.tsx  # Rankings
│   │   └── profile.tsx      # User profile
│   ├── auth/
│   │   └── login.tsx        # Authentication
│   ├── world/[worldId].tsx  # World details
│   ├── topic/[topicId].tsx  # Topic with Learn/Practice/Challenge
│   ├── problem/[problemId].tsx # Code playground
│   ├── welcome.tsx          # Welcome screen
│   ├── onboarding.tsx       # Onboarding flow
│   └── _layout.tsx          # Root layout
├── components/
│   ├── ui/                  # Reusable UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── progress-bar.tsx
│   └── gamification/        # Gamification components
│       ├── xp-bar.tsx
│       └── streak-indicator.tsx
├── lib/
│   ├── api/                 # API service layer
│   │   ├── auth.ts          # Authentication
│   │   ├── worlds.ts        # Worlds management
│   │   ├── topics.ts        # Topics & problems
│   │   ├── problems.ts      # Problem submission
│   │   ├── leaderboard.ts   # Rankings
│   │   └── achievements.ts  # Achievements
│   ├── supabase.ts          # Supabase client
│   └── store.ts             # Zustand state management
├── constants/
│   └── theme.ts             # Theme system
├── supabase/
│   ├── schema.sql           # Database schema
│   └── seed.sql             # Sample data
└── package.json
```

## Database Schema 🗄️

### Main Tables

- **profiles**: User data (XP, level, streak, coins, gems)
- **worlds**: DSA categories (Arrays, Trees, Graphs, etc.)
- **topics**: Learning topics within worlds
- **problems**: Coding problems with test cases
- **submissions**: User code submissions
- **achievements**: Achievement definitions
- **user_achievements**: Earned achievements
- **leaderboard**: Materialized view for rankings

### Key Features

- Row Level Security (RLS) enabled
- Automatic streak tracking
- XP and level calculation
- Achievement checking on problem solve
- Leaderboard refresh on XP change

## API Usage 📡

### Authentication

```typescript
import { authApi } from '@/lib/api';

// Sign up
await authApi.signUp({
  email: 'user@example.com',
  password: 'password123',
  fullName: 'John Doe',
  skillLevel: 'intermediate',
  goal: 'placements'
});

// Sign in
const { session } = await authApi.signIn({
  email: 'user@example.com',
  password: 'password123'
});

// Google OAuth
await authApi.signInWithGoogle();
```

### Worlds & Topics

```typescript
import { worldsApi, topicsApi } from '@/lib/api';

// Get worlds with progress
const worlds = await worldsApi.getWorldsWithProgress(userId);

// Get topics for a world
const topics = await topicsApi.getTopicsForWorld(worldId, userId);

// Get problems for a topic
const problems = await topicsApi.getProblemsForTopic(topicId, userId);
```

### Problem Submission

```typescript
import { problemsApi } from '@/lib/api';

// Submit solution
await problemsApi.submitSolution(
  userId,
  problemId,
  code,
  'javascript',
  'accepted',
  10, // test cases passed
  10, // total test cases
  150 // execution time in ms
);
```

### Leaderboard

```typescript
import { leaderboardApi } from '@/lib/api';

// Get global leaderboard
const rankings = await leaderboardApi.getGlobalLeaderboard(100);

// Get weekly leaderboard
const weekly = await leaderboardApi.getWeeklyLeaderboard(100);

// Get user rank
const rank = await leaderboardApi.getUserRank(userId);
```

## Gamification Logic 🎯

### XP & Leveling

- Each problem awards XP based on difficulty
- XP required for next level = `current_level * 1000`
- Automatic level up when XP threshold is reached
- Bonus XP for achievements and challenges

### Streak System

- Daily login tracked automatically
- Streak increments on consecutive days
- Resets if more than 1 day gap
- Bonus XP for maintaining streaks

### Achievements

- Automatically checked on problem solve
- Various categories: problems, worlds, speed, streaks
- XP rewards on achievement unlock
- Displayed in profile and home dashboard

## Customization 🎨

### Theme

Edit `constants/theme.ts` to customize:
- Colors and gradients
- Typography scales
- Spacing system
- Border radius
- Shadows and effects

### Adding New Worlds/Topics

1. Insert into `worlds` table via Supabase Dashboard
2. Add topics for the world
3. Create problems with test cases
4. App will automatically display them

## Troubleshooting 🔧

### Common Issues

**1. "Cannot connect to Supabase"**
- Check `.env` file has correct URL and anon key
- Verify Supabase project is active
- Check network connection

**2. "Google OAuth not working"**
- Verify Google Client ID in `.env`
- Check redirect URI in Google Cloud Console
- Ensure Google provider is enabled in Supabase

**3. "App crashes on startup"**
- Clear Metro bundler cache: `npx expo start -c`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check all environment variables are set

**4. "Leaderboard not updating"**
- Run `SELECT refresh_leaderboard();` in Supabase SQL Editor
- Check RLS policies are enabled

## Development Tips 💡

### Testing with Mock Data

The app works with the seed data provided. To add more:

```sql
-- Add more problems
INSERT INTO problems (topic_id, title, description, difficulty, ...)
VALUES (...);

-- Add more achievements
INSERT INTO achievements (name, description, icon, requirement, ...)
VALUES (...);
```

### Debugging

- Use React Native Debugger for state inspection
- Check Supabase logs for database errors
- Use `console.log` in API functions to trace calls

### Performance

- Leaderboard is a materialized view (refresh periodically)
- Use pagination for large lists
- Cache user profile data in Zustand store

## Contributing 🤝

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License 📄

MIT License - feel free to use this project for learning or commercial purposes.

## Support 💬

For issues or questions:
- Check the troubleshooting section
- Review Supabase documentation
- Check Expo documentation

---

**Happy Coding! 🚀**

Built with ❤️ using React Native Expo and Supabase
