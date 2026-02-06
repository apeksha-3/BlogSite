-- ============================================
-- SUPABASE ROW LEVEL SECURITY (RLS) SETUP
-- ============================================
-- Run these commands in the Supabase SQL Editor
-- to enable Row Level Security for your blog app
-- ============================================

-- Enable Row Level Security on tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- ============================================
-- USERS TABLE POLICIES
-- ============================================

-- Policy: Users can read all user profiles (public data only)
CREATE POLICY "Users are viewable by everyone" 
ON users FOR SELECT 
USING (true);

-- Policy: Users can only update their own profile
CREATE POLICY "Users can update own profile" 
ON users FOR UPDATE 
USING (auth.uid()::text = id);

-- Policy: Users can only delete their own account
CREATE POLICY "Users can delete own account" 
ON users FOR DELETE 
USING (auth.uid()::text = id);

-- ============================================
-- POSTS TABLE POLICIES
-- ============================================

-- Policy: Anyone can read published posts
CREATE POLICY "Published posts are viewable by everyone" 
ON posts FOR SELECT 
USING (published = true);

-- Policy: Users can read their own posts (including drafts)
CREATE POLICY "Users can view own posts" 
ON posts FOR SELECT 
USING (auth.uid()::text = author_id);

-- Policy: Authenticated users can create posts
CREATE POLICY "Authenticated users can create posts" 
ON posts FOR INSERT 
WITH CHECK (auth.uid()::text = author_id);

-- Policy: Users can only update their own posts
CREATE POLICY "Users can update own posts" 
ON posts FOR UPDATE 
USING (auth.uid()::text = author_id);

-- Policy: Users can only delete their own posts
CREATE POLICY "Users can delete own posts" 
ON posts FOR DELETE 
USING (auth.uid()::text = author_id);

-- ============================================
-- IMPORTANT NOTES
-- ============================================
-- 
-- Since we're using JWT authentication (not Supabase Auth),
-- you have two options:
--
-- OPTION 1: Disable RLS for development
-- If you're handling authorization in your backend API:
--   ALTER TABLE users DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
--
-- OPTION 2: Custom RLS with JWT claims
-- If you want to use RLS with your custom JWT:
-- 1. Pass the JWT in the request headers
-- 2. Use a Supabase Edge Function to validate the JWT
-- 3. Set custom claims using `set_config()`
-- 4. Update the policies to use those claims
--
-- For most applications using Express + JWT,
-- OPTION 1 is recommended (handle auth in your backend).
-- The RLS policies above are provided as examples
-- if you choose to integrate with Supabase Auth later.
-- ============================================
