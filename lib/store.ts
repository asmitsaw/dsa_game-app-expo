import { create } from 'zustand';

// User profile type (matches database schema)
export interface UserProfile {
    id: string;
    email: string;
    full_name: string;
    avatar?: string;
    level: number;
    xp: number;
    current_streak: number;
    longest_streak: number;
    coins: number;
    gems: number;
    rank?: number;
    skill_level?: 'beginner' | 'intermediate' | 'advanced';
    goal?: 'placements' | 'cp' | 'fundamentals';
    created_at: string;
    updated_at: string;
    last_login_date?: string;
}

// User progress type
export interface UserProgress {
    worldId: string;
    topicId: string;
    problemsSolved: number;
    totalProblems: number;
    completionPercentage: number;
    isUnlocked: boolean;
}

// Achievement type
export interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlockedAt?: string;
}

// Store state interface
interface AppState {
    // User data
    user: UserProfile | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Progress
    progress: UserProgress[];
    achievements: Achievement[];
    dailyChallenge: any | null;

    // Actions
    setUser: (user: UserProfile | null) => void;
    setAuthenticated: (value: boolean) => void;
    setLoading: (value: boolean) => void;
    updateXP: (xp: number) => void;
    updateStreak: (streak: number) => void;
    addAchievement: (achievement: Achievement) => void;
    setProgress: (progress: UserProgress[]) => void;
    setDailyChallenge: (challenge: any) => void;
    logout: () => void;
}

// Create the store
export const useAppStore = create<AppState>((set) => ({
    // Initial state
    user: null,
    isAuthenticated: false,
    isLoading: true,
    progress: [],
    achievements: [],
    dailyChallenge: null,

    // Actions
    setUser: (user) => set({ user }),
    setAuthenticated: (value) => set({ isAuthenticated: value }),
    setLoading: (value) => set({ isLoading: value }),

    updateXP: (xp) => set((state) => ({
        user: state.user ? { ...state.user, xp } : null,
    })),

    updateStreak: (streak) => set((state) => ({
        user: state.user ? { ...state.user, current_streak: streak } : null,
    })),

    addAchievement: (achievement) => set((state) => ({
        achievements: [...state.achievements, achievement],
    })),

    setProgress: (progress) => set({ progress }),
    setDailyChallenge: (challenge) => set({ dailyChallenge: challenge }),

    logout: () => set({
        user: null,
        isAuthenticated: false,
        progress: [],
        achievements: [],
        dailyChallenge: null,
    }),
}));
