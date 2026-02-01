-- Enhanced Database Schema for Creative DSA Learning Platform

-- ============================================
-- WORLDS & LEARNING CONTENT
-- ============================================

-- Enhanced worlds table with creative themes
CREATE TABLE IF NOT EXISTS worlds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    icon TEXT NOT NULL,
    theme_color TEXT NOT NULL DEFAULT '#6366F1',
    description TEXT NOT NULL,
    story_intro TEXT,
    order_index INTEGER NOT NULL,
    level_range_min INTEGER NOT NULL,
    level_range_max INTEGER NOT NULL,
    xp_required_min INTEGER NOT NULL,
    xp_required_max INTEGER NOT NULL,
    boss_challenge_id UUID REFERENCES problems(id),
    unlock_requirement JSONB DEFAULT '{"type": "previous_world", "completion": 80}',
    rewards JSONB DEFAULT '{"badge": "", "xp_bonus": 500, "unlocks": []}',
    is_secret BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Topics with enhanced metadata
CREATE TABLE IF NOT EXISTS topics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    world_id UUID REFERENCES worlds(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    icon TEXT NOT NULL,
    description TEXT NOT NULL,
    story_text TEXT,
    order_index INTEGER NOT NULL,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
    estimated_time INTEGER, -- in minutes
    prerequisites JSONB DEFAULT '[]', -- array of topic IDs
    learning_objectives JSONB DEFAULT '[]',
    resources JSONB DEFAULT '{"videos": [], "articles": [], "visualizers": []}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(world_id, slug)
);

-- Problems with enhanced features
CREATE TABLE IF NOT EXISTS problems (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard', 'expert')),
    type TEXT CHECK (type IN ('quest', 'boss', 'daily', 'secret')) DEFAULT 'quest',
    order_index INTEGER NOT NULL,
    xp_reward INTEGER NOT NULL DEFAULT 10,
    coin_reward INTEGER NOT NULL DEFAULT 50,
    time_limit INTEGER, -- in seconds
    hints JSONB DEFAULT '[]', -- array of hint objects
    test_cases JSONB NOT NULL,
    solution_template JSONB DEFAULT '{}', -- code templates for different languages
    optimal_complexity JSONB DEFAULT '{"time": "", "space": ""}',
    tags JSONB DEFAULT '[]',
    companies JSONB DEFAULT '[]', -- companies that ask this
    is_premium BOOLEAN DEFAULT FALSE,
    unlock_requirement JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- USER PROGRESS & GAMIFICATION
-- ============================================

-- Enhanced user profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar TEXT DEFAULT '👨‍💻';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS theme TEXT DEFAULT 'dark';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS guild_id UUID;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS total_problems_solved INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS total_time_spent INTEGER DEFAULT 0; -- in seconds
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS preferred_language TEXT DEFAULT 'javascript';

-- User world progress with detailed stats
ALTER TABLE user_world_progress ADD COLUMN IF NOT EXISTS stars_earned INTEGER DEFAULT 0;
ALTER TABLE user_world_progress ADD COLUMN IF NOT EXISTS boss_defeated BOOLEAN DEFAULT FALSE;
ALTER TABLE user_world_progress ADD COLUMN IF NOT EXISTS time_spent INTEGER DEFAULT 0;
ALTER TABLE user_world_progress ADD COLUMN IF NOT EXISTS first_completion_at TIMESTAMP WITH TIME ZONE;

-- User topic progress with mastery levels
ALTER TABLE user_topic_progress ADD COLUMN IF NOT EXISTS mastery_level INTEGER DEFAULT 0 CHECK (mastery_level BETWEEN 0 AND 5);
ALTER TABLE user_topic_progress ADD COLUMN IF NOT EXISTS problems_solved INTEGER DEFAULT 0;
ALTER TABLE user_topic_progress ADD COLUMN IF NOT EXISTS total_problems INTEGER DEFAULT 0;
ALTER TABLE user_topic_progress ADD COLUMN IF NOT EXISTS time_spent INTEGER DEFAULT 0;
ALTER TABLE user_topic_progress ADD COLUMN IF NOT EXISTS last_practiced_at TIMESTAMP WITH TIME ZONE;

-- Enhanced submissions
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS hints_used INTEGER DEFAULT 0;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS time_taken INTEGER; -- in seconds
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS is_optimal BOOLEAN DEFAULT FALSE;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS bonus_xp INTEGER DEFAULT 0;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS streak_multiplier DECIMAL DEFAULT 1.0;

-- ============================================
-- ACHIEVEMENTS & REWARDS
-- ============================================

-- Enhanced achievements
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS rarity TEXT CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')) DEFAULT 'common';
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS is_secret BOOLEAN DEFAULT FALSE;
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS unlock_hint TEXT;
ALTER TABLE achievements ADD COLUMN IF NOT EXISTS rewards JSONB DEFAULT '{"xp": 0, "coins": 0, "gems": 0, "unlocks": []}';

-- User inventory (power-ups, boosters, etc.)
CREATE TABLE IF NOT EXISTS user_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK (item_type IN ('hint', 'xp_booster', 'skip_cooldown', 'visualizer', 'theme', 'avatar', 'frame')),
    item_id TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, item_type, item_id)
);

-- User badges (earned achievements displayed on profile)
CREATE TABLE IF NOT EXISTS user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    badge_type TEXT NOT NULL,
    badge_name TEXT NOT NULL,
    badge_icon TEXT NOT NULL,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_displayed BOOLEAN DEFAULT TRUE,
    display_order INTEGER
);

-- ============================================
-- SOCIAL FEATURES
-- ============================================

-- Guilds/Teams
CREATE TABLE IF NOT EXISTS guilds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '🛡️',
    leader_id UUID REFERENCES profiles(id),
    total_members INTEGER DEFAULT 0,
    total_xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    is_public BOOLEAN DEFAULT TRUE,
    max_members INTEGER DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Guild members
CREATE TABLE IF NOT EXISTS guild_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    guild_id UUID REFERENCES guilds(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('leader', 'officer', 'member')) DEFAULT 'member',
    contribution_xp INTEGER DEFAULT 0,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(guild_id, user_id)
);

-- Friend system
CREATE TABLE IF NOT EXISTS friendships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    friend_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    status TEXT CHECK (status IN ('pending', 'accepted', 'blocked')) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, friend_id)
);

-- ============================================
-- CHALLENGES & EVENTS
-- ============================================

-- Daily challenges
ALTER TABLE daily_challenges ADD COLUMN IF NOT EXISTS theme TEXT;
ALTER TABLE daily_challenges ADD COLUMN IF NOT EXISTS difficulty TEXT;
ALTER TABLE daily_challenges ADD COLUMN IF NOT EXISTS bonus_multiplier DECIMAL DEFAULT 1.5;

-- Special events
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    type TEXT CHECK (type IN ('weekly', 'seasonal', 'special')),
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    rewards JSONB DEFAULT '{}',
    requirements JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User event participation
CREATE TABLE IF NOT EXISTS user_event_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    rewards_claimed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, event_id)
);

-- ============================================
-- ANALYTICS & TRACKING
-- ============================================

-- User activity log
CREATE TABLE IF NOT EXISTS user_activity (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    activity_data JSONB DEFAULT '{}',
    xp_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Problem attempts (for analytics)
CREATE TABLE IF NOT EXISTS problem_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
    attempt_number INTEGER DEFAULT 1,
    time_spent INTEGER, -- in seconds
    hints_used INTEGER DEFAULT 0,
    success BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_worlds_order ON worlds(order_index);
CREATE INDEX IF NOT EXISTS idx_topics_world ON topics(world_id, order_index);
CREATE INDEX IF NOT EXISTS idx_problems_topic ON problems(topic_id, order_index);
CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_world_progress ON user_world_progress(user_id, world_id);
CREATE INDEX IF NOT EXISTS idx_user_topic_progress ON user_topic_progress(user_id, topic_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_rank ON leaderboard(rank);
CREATE INDEX IF NOT EXISTS idx_guild_members ON guild_members(guild_id, user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity ON user_activity(user_id, created_at DESC);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to calculate XP with bonuses
CREATE OR REPLACE FUNCTION calculate_submission_xp(
    base_xp INTEGER,
    is_first_try BOOLEAN,
    is_under_time BOOLEAN,
    is_optimal BOOLEAN,
    hints_used INTEGER,
    streak_days INTEGER
) RETURNS INTEGER AS $$
DECLARE
    total_xp INTEGER;
    bonus_multiplier DECIMAL := 1.0;
BEGIN
    -- Base XP
    total_xp := base_xp;
    
    -- First try bonus
    IF is_first_try THEN
        bonus_multiplier := bonus_multiplier + 0.5;
    END IF;
    
    -- Time bonus
    IF is_under_time THEN
        bonus_multiplier := bonus_multiplier + 0.25;
    END IF;
    
    -- Optimal solution bonus
    IF is_optimal THEN
        bonus_multiplier := bonus_multiplier + 0.3;
    END IF;
    
    -- No hints bonus
    IF hints_used = 0 THEN
        bonus_multiplier := bonus_multiplier + 0.2;
    END IF;
    
    -- Streak bonus (max 100%)
    IF streak_days > 0 THEN
        bonus_multiplier := bonus_multiplier + LEAST(streak_days * 0.1, 1.0);
    END IF;
    
    RETURN FLOOR(total_xp * bonus_multiplier);
END;
$$ LANGUAGE plpgsql;

-- Function to update topic mastery level
CREATE OR REPLACE FUNCTION update_topic_mastery()
RETURNS TRIGGER AS $$
BEGIN
    NEW.mastery_level := CASE
        WHEN NEW.progress_percentage >= 95 THEN 5
        WHEN NEW.progress_percentage >= 75 THEN 4
        WHEN NEW.progress_percentage >= 50 THEN 3
        WHEN NEW.progress_percentage >= 25 THEN 2
        WHEN NEW.progress_percentage > 0 THEN 1
        ELSE 0
    END;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_topic_mastery_trigger
    BEFORE UPDATE ON user_topic_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_topic_mastery();

-- Function to update guild stats
CREATE OR REPLACE FUNCTION update_guild_stats()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE guilds
    SET total_xp = (
        SELECT COALESCE(SUM(contribution_xp), 0)
        FROM guild_members
        WHERE guild_id = NEW.guild_id
    ),
    total_members = (
        SELECT COUNT(*)
        FROM guild_members
        WHERE guild_id = NEW.guild_id
    ),
    updated_at = NOW()
    WHERE id = NEW.guild_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_guild_stats_trigger
    AFTER INSERT OR UPDATE OR DELETE ON guild_members
    FOR EACH ROW
    EXECUTE FUNCTION update_guild_stats();

-- ============================================
-- SAMPLE DATA INSERTION
-- ============================================

-- Insert creative worlds (run this to populate initial data)
-- See CREATIVE_ROADMAP.md for full details

COMMENT ON TABLE worlds IS 'Learning worlds with creative themes and progression';
COMMENT ON TABLE topics IS 'Topics within each world with learning resources';
COMMENT ON TABLE problems IS 'Coding problems with different types and rewards';
COMMENT ON TABLE user_inventory IS 'User-owned items, power-ups, and cosmetics';
COMMENT ON TABLE guilds IS 'Learning groups for social features';
COMMENT ON TABLE events IS 'Special challenges and seasonal events';
