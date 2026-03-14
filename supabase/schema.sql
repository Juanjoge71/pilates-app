-- Pilates Hub Schema
-- Enables pgcrypto for UUID generation if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum types for statuses
CREATE TYPE membership_status_enum AS ENUM ('active', 'expired');
CREATE TYPE class_status_enum AS ENUM ('confirmed', 'cancelled');
CREATE TYPE user_role_enum AS ENUM ('admin', 'client');

-- PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role user_role_enum DEFAULT 'client'::user_role_enum NOT NULL,
  phone TEXT,
  membership_status BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- MEMBERSHIPS
CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status membership_status_enum DEFAULT 'active'::membership_status_enum NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- CLASSES
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  color_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- SCHEDULES
CREATE TABLE IF NOT EXISTS public.schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 6=Saturday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_capacity INTEGER NOT NULL DEFAULT 10,
  instructor_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  status class_status_enum DEFAULT 'confirmed'::class_status_enum NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(profile_id, schedule_id, booking_date)
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(profile_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = profile_id AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Profiles: 
-- Clients can read/update their own profile
-- Admins can read/update all profiles
CREATE POLICY "Users can view own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id OR is_admin(auth.uid()));

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id OR is_admin(auth.uid()));

-- Memberships:
-- Clients can read their own
-- Admins have full access
CREATE POLICY "Clients can view own memberships" 
ON public.memberships FOR SELECT 
USING (profile_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Admins have full access to memberships" 
ON public.memberships FOR ALL 
USING (is_admin(auth.uid()));

-- Classes & Schedules:
-- Everyone can read
-- Admins can create/update/delete
CREATE POLICY "Everyone can view classes" 
ON public.classes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins have full access to classes" 
ON public.classes FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Everyone can view schedules" 
ON public.schedules FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins have full access to schedules" 
ON public.schedules FOR ALL 
USING (is_admin(auth.uid()));

-- Bookings:
-- Clients can read/create/update their own (e.g., cancel)
-- Admins have full access
CREATE POLICY "Clients can view own bookings" 
ON public.bookings FOR SELECT 
USING (profile_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Clients can create own bookings" 
ON public.bookings FOR INSERT 
WITH CHECK (profile_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Clients can update own bookings" 
ON public.bookings FOR UPDATE 
USING (profile_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Admins have full access to bookings" 
ON public.bookings FOR ALL 
USING (is_admin(auth.uid()));

-- Set up realtime
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;
alter publication supabase_realtime add table public.bookings;
