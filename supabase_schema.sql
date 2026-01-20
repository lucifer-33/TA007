-- ========================================
-- CAMPUS CHAOS COORDINATOR - PRODUCTION DATABASE SCHEMA
-- ========================================
-- This schema defines the complete database structure for the production deployment
-- using Supabase (PostgreSQL) with Row-Level Security (RLS)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- USERS & AUTHENTICATION
-- ========================================

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid TEXT UNIQUE, -- For migration compatibility
    college_id TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    branch TEXT NOT NULL,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    enrollment_year INTEGER NOT NULL,
    phone TEXT,
    date_of_birth DATE,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Staff/Faculty Table
CREATE TABLE IF NOT EXISTS staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid TEXT UNIQUE, -- For migration compatibility
    faculty_code TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    department TEXT NOT NULL,
    designation TEXT,
    phone TEXT,
    specialization TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid TEXT UNIQUE, -- For migration compatibility
    admin_code TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    permissions JSONB DEFAULT '{"all": true}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- ACADEMIC DATA
-- ========================================

-- Courses Table
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    credits INTEGER NOT NULL,
    instructor_id UUID REFERENCES staff(id) ON DELETE SET NULL,
    schedule JSONB, -- Flexible schedule format
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    marked_by UUID REFERENCES staff(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, course_id, date)
);

-- Create index for fast attendance queries
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_course ON attendance(course_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);

-- Fees Table
CREATE TABLE IF NOT EXISTS fees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    fee_type TEXT NOT NULL,
    semester INTEGER NOT NULL,
    academic_year TEXT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    paid_amount DECIMAL(10, 2) DEFAULT 0,
    remaining_amount DECIMAL(10, 2) GENERATED ALWAYS AS (total_amount - paid_amount) STORED,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'overdue')),
    due_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payment History Table
CREATE TABLE IF NOT EXISTS payment_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_id UUID REFERENCES fees(id) ON DELETE CASCADE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method TEXT NOT NULL,
    transaction_id TEXT UNIQUE,
    receipt_number TEXT UNIQUE,
    processed_by UUID, -- Can be staff or admin
    payment_date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- APPLICATION FEATURES
-- ========================================

-- Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    category TEXT NOT NULL,
    department TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    is_anonymous BOOLEAN DEFAULT false,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'closed', 'rejected')),
    assigned_to UUID REFERENCES staff(id) ON DELETE SET NULL,
    resolution TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for complaints filtering
CREATE INDEX IF NOT EXISTS idx_complaints_student ON complaints(student_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_department ON complaints(department);

-- Events Table
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    event_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    location TEXT,
    organizer_id UUID REFERENCES staff(id) ON DELETE SET NULL,
    max_participants INTEGER,
    current_enrollments INTEGER DEFAULT 0,
    registration_deadline TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,
    banner_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Event Enrollments Table
CREATE TABLE IF NOT EXISTS event_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE NOT NULL,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    student_name TEXT NOT NULL,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL,
    email TEXT NOT NULL,
    status TEXT DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'attended', 'cancelled')),
    enrollment_date TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(event_id, student_id)
);

-- Bonafide Requests Table
CREATE TABLE IF NOT EXISTS bonafide_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    student_name TEXT NOT NULL,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL,
    roll_number TEXT NOT NULL,
    purpose TEXT NOT NULL,
    purpose_details TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'issued')),
    processed_by UUID REFERENCES staff(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,
    issued_at TIMESTAMPTZ,
    rejection_reason TEXT,
    requested_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Academic Notes Table
CREATE TABLE IF NOT EXISTS academic_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    file_url TEXT,
    file_type TEXT,
    uploaded_by UUID REFERENCES staff(id) ON DELETE SET NULL,
    views INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for notes filtering
CREATE INDEX IF NOT EXISTS idx_notes_department_semester ON academic_notes(department, semester);

-- ========================================
-- STUDY SPACES
-- ========================================

-- Study Rooms Table
CREATE TABLE IF NOT EXISTS study_rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    amenities JSONB DEFAULT '[]'::JSONB,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Room Bookings Table
CREATE TABLE IF NOT EXISTS room_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID REFERENCES study_rooms(id) ON DELETE CASCADE NOT NULL,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- AUDIT & LOGGING
-- ========================================

-- Audit Log Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    user_type TEXT, -- 'student', 'staff', 'admin'
    action TEXT NOT NULL,
    table_name TEXT,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for audit log queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

-- ========================================
-- AUTO-UPDATE TRIGGERS
-- ========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fees_updated_at BEFORE UPDATE ON fees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at BEFORE UPDATE ON complaints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bonafide_requests_updated_at BEFORE UPDATE ON bonafide_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_academic_notes_updated_at BEFORE UPDATE ON academic_notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_study_rooms_updated_at BEFORE UPDATE ON study_rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_room_bookings_updated_at BEFORE UPDATE ON room_bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ========================================
-- Note: These policies will be enabled after authentication is set up
-- For now, they are defined but not enabled

-- Enable RLS on all tables
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bonafide_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_bookings ENABLE ROW LEVEL SECURITY;

-- Students can read their own data
CREATE POLICY "Students can view own profile" ON students
    FOR SELECT USING (auth.uid()::text = firebase_uid);

CREATE POLICY "Students can update own profile" ON students
    FOR UPDATE USING (auth.uid()::text = firebase_uid);

-- Students can view their attendance
CREATE POLICY "Students can view own attendance" ON attendance
    FOR SELECT USING (
        student_id IN (SELECT id FROM students WHERE firebase_uid = auth.uid()::text)
    );

-- Students can view their fees
CREATE POLICY "Students can view own fees" ON fees
    FOR SELECT USING (
        student_id IN (SELECT id FROM students WHERE firebase_uid = auth.uid()::text)
    );

-- Students can submit complaints
CREATE POLICY "Students can create complaints" ON complaints
    FOR INSERT WITH CHECK (
        student_id IN (SELECT id FROM students WHERE firebase_uid = auth.uid()::text)
    );

CREATE POLICY "Students can view own complaints" ON complaints
    FOR SELECT USING (
        student_id IN (SELECT id FROM students WHERE firebase_uid = auth.uid()::text)
    );

-- Public read access to events
CREATE POLICY "Anyone can view active events" ON events
    FOR SELECT USING (is_active = true);

-- Students can enroll in events
CREATE POLICY "Students can enroll in events" ON event_enrollments
    FOR INSERT WITH CHECK (
        student_id IN (SELECT id FROM students WHERE firebase_uid = auth.uid()::text)
    );

-- Public read access to academic notes
CREATE POLICY "Anyone can view published notes" ON academic_notes
    FOR SELECT USING (is_published = true);

-- Public read access to study rooms
CREATE POLICY "Anyone can view available rooms" ON study_rooms
    FOR SELECT USING (is_available = true);

-- Staff policies (to be expanded based on roles)
CREATE POLICY "Staff can view all students" ON students
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM staff WHERE firebase_uid = auth.uid()::text)
    );

CREATE POLICY "Staff can manage complaints in their department" ON complaints
    FOR ALL USING (
        department IN (SELECT department FROM staff WHERE firebase_uid = auth.uid()::text)
    );

-- Admin policies (full access)
CREATE POLICY "Admins have full access to students" ON students
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admins WHERE firebase_uid = auth.uid()::text)
    );

CREATE POLICY "Admins have full access to staff" ON staff
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admins WHERE firebase_uid = auth.uid()::text)
    );

-- ========================================
-- INITIAL DATA SEEDING
-- ========================================

-- Insert demo admin
INSERT INTO admins (admin_code, email, name, role) VALUES
    ('admin001', 'admin@campus.edu', 'System Administrator', 'super_admin')
ON CONFLICT (admin_code) DO NOTHING;

-- Insert demo student
INSERT INTO students (college_id, email, name, branch, semester, enrollment_year) VALUES
    ('BT24000205', 'student@campus.edu', 'Demo Student', 'Computer Science', 5, 2024)
ON CONFLICT (college_id) DO NOTHING;

-- Insert demo staff
INSERT INTO staff (faculty_code, email, name, department) VALUES
    ('FAC001', 'faculty@campus.edu', 'Demo Faculty', 'Computer Science')
ON CONFLICT (faculty_code) DO NOTHING;

-- Insert demo study rooms
INSERT INTO study_rooms (name, location, capacity, amenities) VALUES
    ('Study Room A', 'Library - 2nd Floor', 4, '["WiFi", "Whiteboard", "Projector"]'),
    ('Study Room B', 'Library - 2nd Floor', 6, '["WiFi", "Whiteboard"]'),
    ('Study Room C', 'Library - 3rd Floor', 8, '["WiFi", "Whiteboard", "Projector", "Conference Phone"]')
ON CONFLICT DO NOTHING;

-- ========================================
-- COMMENTS FOR DOCUMENTATION
-- ========================================

COMMENT ON TABLE students IS 'Student profiles with academic information';
COMMENT ON TABLE staff IS 'Faculty and staff member profiles';
COMMENT ON TABLE admins IS 'Admin users with elevated permissions';
COMMENT ON TABLE courses IS 'Course catalog and schedules';
COMMENT ON TABLE attendance IS 'Student attendance records per course';
COMMENT ON TABLE fees IS 'Fee records for students';
COMMENT ON TABLE payment_history IS 'Payment transaction history';
COMMENT ON TABLE complaints IS 'Student complaints and grievances';
COMMENT ON TABLE events IS 'Campus events and activities';
COMMENT ON TABLE event_enrollments IS 'Student event registrations';
COMMENT ON TABLE bonafide_requests IS 'Bonafide certificate requests';
COMMENT ON TABLE academic_notes IS 'Academic notes and study materials';
COMMENT ON TABLE study_rooms IS 'Available study rooms and facilities';
COMMENT ON TABLE room_bookings IS 'Study room booking records';
COMMENT ON TABLE audit_logs IS 'Audit trail for all system actions';
