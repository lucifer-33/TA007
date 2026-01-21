-- ==================================================
-- Campus Chaos Coordinator - Supabase Schema
-- ==================================================
-- This SQL script creates the complete database schema
-- for the Campus Chaos Coordinator application.
-- Run this in your Supabase SQL Editor before seeding.
-- ==================================================

-- ==========================================
-- 1. STAFF (Faculty) TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.staff (
    id TEXT PRIMARY KEY,
    old_code TEXT,
    name TEXT NOT NULL,
    department TEXT NOT NULL,
    role TEXT DEFAULT 'Faculty',
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 2. STUDENTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    branch TEXT NOT NULL DEFAULT 'CSE',
    semester INTEGER NOT NULL DEFAULT 4,
    attendance DECIMAL(5,2) DEFAULT 0.0,
    fee_status TEXT DEFAULT 'Pending',
    fees_paid INTEGER DEFAULT 0,
    fees_total INTEGER DEFAULT 50000,
    events TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 3. CLASSROOMS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.classrooms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('Lab', 'Classroom', 'Auditorium')),
    capacity INTEGER DEFAULT 60,
    building TEXT,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 4. SUBJECTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.subjects (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    credits INTEGER DEFAULT 3,
    semester INTEGER NOT NULL,
    department TEXT NOT NULL DEFAULT 'CSE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 5. TIMETABLES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.timetables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day TEXT NOT NULL CHECK (day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    faculty_id TEXT REFERENCES public.staff(id) ON DELETE CASCADE,
    faculty_name TEXT,
    subject_code TEXT REFERENCES public.subjects(id) ON DELETE CASCADE,
    subject_name TEXT,
    classroom_id TEXT REFERENCES public.classrooms(id) ON DELETE SET NULL,
    semester INTEGER NOT NULL,
    branch TEXT NOT NULL DEFAULT 'CSE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 6. EVENTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    venue TEXT,  
    date DATE NOT NULL,
    time TEXT,
    category TEXT DEFAULT 'General',
    organizer_name TEXT,
    capacity INTEGER DEFAULT 100,
    registered INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 7. NOTICES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.notices (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    category TEXT DEFAULT 'General',
    posted_by TEXT,
    posted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 8. COMPLAINTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.complaints (
    id TEXT PRIMARY KEY,
    student_id TEXT REFERENCES public.students(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'closed')),
    is_anonymous BOOLEAN DEFAULT false,
    department TEXT,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 9. FEES TABLE (for detailed fee records)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.fees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id TEXT REFERENCES public.students(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL,
    total_fee INTEGER NOT NULL DEFAULT 50000,
    paid_amount INTEGER DEFAULT 0,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'overdue')),
    due_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 10. BONAFIDE REQUESTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.bonafide_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id TEXT REFERENCES public.students(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    roll_number TEXT NOT NULL,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL,
    purpose TEXT NOT NULL,
    purpose_details TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    certificate_url TEXT,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE,
    processed_by TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 11. ACADEMIC NOTES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.academic_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    subject_code TEXT,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL,
    file_url TEXT,
    uploaded_by TEXT,
    uploaded_by_name TEXT,
    views INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 12. EVENT ENROLLMENTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.event_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id TEXT REFERENCES public.events(id) ON DELETE CASCADE,
    student_id TEXT REFERENCES public.students(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    department TEXT,
    semester INTEGER,
    email TEXT,
    status TEXT DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'attended', 'cancelled')),
    enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(event_id, student_id)
);

-- ==========================================
-- INDEXES for Performance
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_students_email ON public.students(email);
CREATE INDEX IF NOT EXISTS idx_students_branch_semester ON public.students(branch, semester);
CREATE INDEX IF NOT EXISTS idx_staff_email ON public.staff(email);
CREATE INDEX IF NOT EXISTS idx_timetables_day_semester ON public.timetables(day, semester, branch);
CREATE INDEX IF NOT EXISTS idx_complaints_student_id ON public.complaints(student_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints(status);
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(date);
CREATE INDEX IF NOT EXISTS idx_bonafide_status ON public.bonafide_requests(status);
CREATE INDEX IF NOT EXISTS idx_notes_dept_sem ON public.academic_notes(department, semester);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) - Optional
-- ==========================================
-- Enable RLS on sensitive tables
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bonafide_requests ENABLE ROW LEVEL SECURITY;

-- Example RLS Policy: Students can only see their own data
-- CREATE POLICY "Students can view own data"
--   ON public.students
--   FOR SELECT
--   USING (auth.uid() = id::uuid);

-- ==========================================
-- TRIGGERS for Updated_at
-- ==========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON public.staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at BEFORE UPDATE ON public.complaints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- SUCCESS MESSAGE
-- ==========================================
DO $$
BEGIN
    RAISE NOTICE '✅ Campus Chaos Coordinator schema created successfully!';
    RAISE NOTICE '📝 Next step: Run the seeding script (seed_supabase.js)';
END $$;
