-- ========================================
-- QUICK SETUP: Run this entire script in Supabase SQL Editor
-- ========================================
-- 1. Go to your Supabase Dashboard
-- 2. Click "SQL Editor" in the left sidebar
-- 3. Click "New query"
-- 4. Copy and paste ALL of this content
-- 5. Click "Run" (or press Cmd/Ctrl + Enter)
-- ========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- TABLES
-- ========================================

-- Staff Table
CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid TEXT UNIQUE NOT NULL,
  faculty_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  department TEXT NOT NULL,
  designation TEXT,
  specialization TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Students Table  
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid TEXT UNIQUE NOT NULL,
  college_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  branch TEXT NOT NULL,
  semester INTEGER NOT NULL,
  enrollment_year INTEGER NOT NULL,
  enrollment_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Courses Table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  branch TEXT NOT NULL,
  semester INTEGER NOT NULL,
  credits INTEGER NOT NULL,
  faculty_id UUID REFERENCES staff(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT CHECK (status IN ('present', 'absent', 'late')) NOT NULL,
  marked_by UUID REFERENCES staff(id),
  marked_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, course_id, date)
);

-- Fees Table
CREATE TABLE IF NOT EXISTS fees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  academic_year TEXT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  paid_amount DECIMAL(10,2) DEFAULT 0,
  remaining_amount DECIMAL(10,2) GENERATED ALWAYS AS (total_amount - paid_amount) STORED,
  due_date DATE NOT NULL,
  status TEXT CHECK (status IN ('pending', 'partial', 'paid', 'overdue')) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Payment History Table
CREATE TABLE IF NOT EXISTS payment_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fee_id UUID REFERENCES fees(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL,
  transaction_id TEXT UNIQUE NOT NULL,
  receipt_number TEXT UNIQUE NOT NULL,
  processed_by TEXT NOT NULL,
  payment_date TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  department TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT CHECK (status IN ('pending', 'assigned', 'in_progress', 'resolved', 'closed')) DEFAULT 'pending',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
  assigned_to UUID REFERENCES staff(id),
  is_anonymous BOOLEAN DEFAULT false,
  remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  assigned_at TIMESTAMP,
  resolved_at TIMESTAMP,
  closed_at TIMESTAMP
);

-- Events Table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  venue TEXT NOT NULL,
  max_capacity INTEGER,
  current_enrollments INTEGER DEFAULT 0,
  organizer_id UUID REFERENCES staff(id),
  department TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Event Enrollments Table
CREATE TABLE IF NOT EXISTS event_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  department TEXT NOT NULL,
  semester INTEGER NOT NULL,
  email TEXT NOT NULL,
  enrollment_date TIMESTAMP DEFAULT NOW(),
  status TEXT CHECK (status IN ('enrolled', 'waitlist', 'cancelled')) DEFAULT 'enrolled',
  UNIQUE(event_id, student_id)
);

-- Bonafide Requests Table
CREATE TABLE IF NOT EXISTS bonafide_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  department TEXT NOT NULL,
  semester INTEGER NOT NULL,
  roll_number TEXT NOT NULL,
  purpose TEXT CHECK (purpose IN ('bank-loan', 'scholarship', 'visa', 'internship', 'other')) NOT NULL,
  purpose_details TEXT,
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  remarks TEXT,
  requested_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP,
  processed_by UUID REFERENCES staff(id)
);

-- Academic Notes Table
CREATE TABLE IF NOT EXISTS academic_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  subject TEXT NOT NULL,
  topic TEXT NOT NULL,
  department TEXT NOT NULL,
  semester INTEGER NOT NULL,
  file_url TEXT,
  file_type TEXT,
  uploaded_by UUID REFERENCES staff(id),
  uploaded_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Study Rooms Table
CREATE TABLE IF NOT EXISTS study_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor INTEGER NOT NULL,
  capacity INTEGER NOT NULL,
  facilities TEXT[],
  is_available BOOLEAN DEFAULT true,
  current_occupancy INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

CREATE INDEX IF NOT EXISTS idx_students_firebase_uid ON students(firebase_uid);
CREATE INDEX IF NOT EXISTS idx_students_college_id ON students(college_id);
CREATE INDEX IF NOT EXISTS idx_staff_firebase_uid ON staff(firebase_uid);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_fees_student_id ON fees(student_id);
CREATE INDEX IF NOT EXISTS idx_complaints_student_id ON complaints(student_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_event_enrollments_student_id ON event_enrollments(student_id);

-- ========================================
-- ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bonafide_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_rooms ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Students can view own profile" ON students;
DROP POLICY IF EXISTS "Staff can view all students" ON students;
DROP POLICY IF EXISTS "Students can update own profile" ON students;
DROP POLICY IF EXISTS "Students can view own attendance" ON attendance;
DROP POLICY IF EXISTS "Staff can manage attendance" ON attendance;
DROP POLICY IF EXISTS "Students can view own fees" ON fees;
DROP POLICY IF EXISTS "Staff can manage fees" ON fees;
DROP POLICY IF EXISTS "Students can view own complaints" ON complaints;
DROP POLICY IF EXISTS "Students can create complaints" ON complaints;
DROP POLICY IF EXISTS "Staff can manage complaints" ON complaints;
DROP POLICY IF EXISTS "Anyone can view events" ON events;
DROP POLICY IF EXISTS "Staff can manage events" ON events;
DROP POLICY IF EXISTS "Students can manage own enrollments" ON event_enrollments;
DROP POLICY IF EXISTS "Staff can view all enrollments" ON event_enrollments;
DROP POLICY IF EXISTS "Students can view relevant notes" ON academic_notes;
DROP POLICY IF EXISTS "Staff can manage notes" ON academic_notes;
DROP POLICY IF EXISTS "Anyone can view study rooms" ON study_rooms;

-- Create RLS policies
-- Allow public access for development (you can restrict this later)
CREATE POLICY "Allow all for students" ON students FOR ALL USING (true);
CREATE POLICY "Allow all for staff" ON staff FOR ALL USING (true);
CREATE POLICY "Allow all for attendance" ON attendance FOR ALL USING (true);
CREATE POLICY "Allow all for fees" ON fees FOR ALL USING (true);
CREATE POLICY "Allow all for payment_history" ON payment_history FOR ALL USING (true);
CREATE POLICY "Allow all for complaints" ON complaints FOR ALL USING (true);
CREATE POLICY "Allow all for events" ON events FOR ALL USING (true);
CREATE POLICY "Allow all for event_enrollments" ON event_enrollments FOR ALL USING (true);
CREATE POLICY "Allow all for bonafide_requests" ON bonafide_requests FOR ALL USING (true);
CREATE POLICY "Allow all for academic_notes" ON academic_notes FOR ALL USING (true);
CREATE POLICY "Allow all for study_rooms" ON study_rooms FOR ALL USING (true);

-- ========================================
-- HELPER FUNCTIONS
-- ========================================

-- Function to update fee payment
CREATE OR REPLACE FUNCTION update_fee_payment(
  fee_uuid UUID,
  payment_amount DECIMAL
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE fees
  SET 
    paid_amount = paid_amount + payment_amount,
    status = CASE
      WHEN (paid_amount + payment_amount) >= total_amount THEN 'paid'
      WHEN (paid_amount + payment_amount) > 0 THEN 'partial'
      ELSE 'pending'
    END,
    updated_at = NOW()
  WHERE id = fee_uuid;
END;
$$;

-- Function to increment event enrollment
CREATE OR REPLACE FUNCTION increment_event_enrollment(
  event_uuid UUID
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE events
  SET current_enrollments = current_enrollments + 1
  WHERE id = event_uuid;
END;
$$;

-- Function to calculate attendance
CREATE OR REPLACE FUNCTION calculate_attendance(
  student_uuid UUID
)
RETURNS TABLE(
  total_classes INTEGER,
  attended INTEGER,
  attendance_rate DECIMAL
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::INTEGER as total_classes,
    COUNT(*) FILTER (WHERE status = 'present')::INTEGER as attended,
    ROUND(
      (COUNT(*) FILTER (WHERE status = 'present')::DECIMAL / NULLIF(COUNT(*), 0) * 100),
      2
    ) as attendance_rate
  FROM attendance
  WHERE student_id = student_uuid;
END;
$$;

-- ========================================
-- SUCCESS MESSAGE
-- ========================================
DO $$
BEGIN
  RAISE NOTICE '✅ Supabase database setup complete!';
  RAISE NOTICE 'Tables created: 11';
  RAISE NOTICE 'Indexes created: 10';
  RAISE NOTICE 'Functions created: 3';
  RAISE NOTICE 'Ready to use with Campus Chaos Coordinator!';
END $$;
