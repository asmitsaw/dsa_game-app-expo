-- Insert sample worlds
INSERT INTO worlds (name, icon, description, order_index) VALUES
('Basics', '📝', 'Master the fundamentals of programming and problem solving', 1),
('Arrays', '📊', 'Learn array manipulation and common patterns', 2),
('Strings', '🔤', 'Master string algorithms and techniques', 3),
('Recursion', '🔄', 'Understand recursive thinking and backtracking', 4),
('Linked Lists', '🔗', 'Work with linked data structures', 5),
('Stacks & Queues', '📚', 'Master stack and queue operations', 6),
('Trees', '🌳', 'Explore tree traversal and manipulation', 7),
('Graphs', '🕸️', 'Learn graph algorithms and traversal', 8),
('Dynamic Programming', '💡', 'Solve complex problems with DP', 9),
('Advanced', '🚀', 'Master advanced algorithms and techniques', 10);

-- Insert sample topics for Arrays world
INSERT INTO topics (world_id, name, description, difficulty, order_index, content) 
SELECT 
  id,
  'Array Basics',
  'Introduction to arrays and basic operations',
  'easy',
  1,
  '{"sections": [{"title": "What are Arrays?", "content": "Arrays are contiguous memory locations that store elements of the same type."}]}'::jsonb
FROM worlds WHERE name = 'Arrays';

INSERT INTO topics (world_id, name, description, difficulty, order_index, content)
SELECT 
  id,
  'Two Pointers',
  'Use two pointers to solve array problems efficiently',
  'medium',
  2,
  '{"sections": [{"title": "Two Pointer Technique", "content": "Use two pointers moving from different positions to solve problems in O(n) time."}]}'::jsonb
FROM worlds WHERE name = 'Arrays';

INSERT INTO topics (world_id, name, description, difficulty, order_index, content)
SELECT 
  id,
  'Sliding Window',
  'Master the sliding window pattern for subarray problems',
  'medium',
  3,
  '{"sections": [{"title": "Sliding Window", "content": "Maintain a window of elements and slide it across the array."}]}'::jsonb
FROM worlds WHERE name = 'Arrays';

-- Insert sample problems
INSERT INTO problems (topic_id, title, description, difficulty, constraints, examples, starter_code, test_cases, xp_reward, order_index)
SELECT 
  id,
  'Two Sum',
  'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
  'easy',
  ARRAY['2 ≤ nums.length ≤ 10⁴', '-10⁹ ≤ nums[i] ≤ 10⁹', '-10⁹ ≤ target ≤ 10⁹'],
  '[{"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "nums[0] + nums[1] == 9"}]'::jsonb,
  '{"javascript": "function twoSum(nums, target) {\n  // Your code here\n  \n}", "python": "def two_sum(nums, target):\n    # Your code here\n    pass"}'::jsonb,
  '[{"input": {"nums": [2,7,11,15], "target": 9}, "output": [0,1]}, {"input": {"nums": [3,2,4], "target": 6}, "output": [1,2]}]'::jsonb,
  10,
  1
FROM topics WHERE name = 'Two Pointers';

INSERT INTO problems (topic_id, title, description, difficulty, constraints, examples, starter_code, test_cases, xp_reward, order_index)
SELECT 
  id,
  'Best Time to Buy and Sell Stock',
  'You are given an array prices where prices[i] is the price of a given stock on the ith day. Maximize your profit by choosing a single day to buy and a different day in the future to sell.',
  'easy',
  ARRAY['1 ≤ prices.length ≤ 10⁵', '0 ≤ prices[i] ≤ 10⁴'],
  '[{"input": "prices = [7,1,5,3,6,4]", "output": "5", "explanation": "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5"}]'::jsonb,
  '{"javascript": "function maxProfit(prices) {\n  // Your code here\n  \n}", "python": "def max_profit(prices):\n    # Your code here\n    pass"}'::jsonb,
  '[{"input": {"prices": [7,1,5,3,6,4]}, "output": 5}, {"input": {"prices": [7,6,4,3,1]}, "output": 0}]'::jsonb,
  10,
  2
FROM topics WHERE name = 'Two Pointers';

-- Insert sample achievements
INSERT INTO achievements (name, description, icon, category, requirement, xp_reward) VALUES
('First Steps', 'Solve your first problem', '🎯', 'problems', '{"type": "problems_solved", "count": 1}'::jsonb, 50),
('Problem Solver', 'Solve 10 problems', '🏆', 'problems', '{"type": "problems_solved", "count": 10}'::jsonb, 100),
('Array Master', 'Complete the Arrays world', '📊', 'worlds', '{"type": "world_completed", "world": "Arrays"}'::jsonb, 200),
('Speed Demon', 'Solve a problem in under 5 minutes', '⚡', 'speed', '{"type": "fast_solve", "time": 300}'::jsonb, 150),
('Week Warrior', 'Maintain a 7-day streak', '🔥', 'streak', '{"type": "streak", "days": 7}'::jsonb, 100),
('Consistency King', 'Maintain a 30-day streak', '👑', 'streak', '{"type": "streak", "days": 30}'::jsonb, 500);
