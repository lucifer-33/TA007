import { createClient } from '@supabase/supabase-js';

// Supabase client configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create Supabase client only if credentials are provided
// Otherwise, create a mock client that won't crash
let supabase: any;
if (supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
    // Mock client for development when Supabase is not configured
    console.warn('Supabase credentials not found. Using mock client. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env');
    supabase = {
        auth: {
            signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
            signOut: () => Promise.resolve({ error: null }),
            getSession: () => Promise.resolve({ data: { session: null } }),
            getUser: () => Promise.resolve({ data: { user: null } }),
            signUp: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
            resetPasswordForEmail: () => Promise.resolve({ error: null }),
            updateUser: () => Promise.resolve({ error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
        },
        from: () => ({
            select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }),
            insert: () => Promise.resolve({ data: null, error: null }),
            update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
        }),
        channel: () => ({
            on: () => ({ subscribe: () => { } }),
            subscribe: () => { },
            unsubscribe: () => { },
        }),
        rpc: () => Promise.resolve({ data: null, error: null }),
    };
}

export { supabase };

// ========================================
// USER SYNC FUNCTIONS
// ========================================

/**
 * Sync Firebase user to Supabase on login
 * Creates or updates student/staff record
 */
export async function syncFirebaseUserToSupabase(firebaseUser: any, role: 'student' | 'staff') {
    try {
        if (role === 'student') {
            const { data, error } = await supabase
                .from('students')
                .upsert({
                    firebase_uid: firebaseUser.uid,
                    college_id: firebaseUser.collegeId,
                    name: firebaseUser.name,
                    email: firebaseUser.email,
                    branch: firebaseUser.branch || 'Computer Science',
                    semester: firebaseUser.semester || 1,
                    enrollment_year: new Date().getFullYear(),
                }, { onConflict: 'firebase_uid' });

            if (error) console.error('Error syncing student to Supabase:', error);
            return { data, error };
        } else if (role === 'staff') {
            const { data, error } = await supabase
                .from('staff')
                .upsert({
                    firebase_uid: firebaseUser.uid,
                    faculty_code: firebaseUser.collegeId,
                    name: firebaseUser.name,
                    email: firebaseUser.email,
                    department: firebaseUser.department || 'Computer Science',
                }, { onConflict: 'firebase_uid' });

            if (error) console.error('Error syncing staff to Supabase:', error);
            return { data, error };
        }
    } catch (error) {
        console.error('Sync error:', error);
        return { data: null, error };
    }
}

// ========================================
// STUDENT PROFILE
// ========================================

export async function getStudentProfile(firebaseUid: string) {
    const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('firebase_uid', firebaseUid)
        .single();

    return { data, error };
}

export async function updateStudentProfile(firebaseUid: string, updates: any) {
    const { data, error } = await supabase
        .from('students')
        .update(updates)
        .eq('firebase_uid', firebaseUid);

    return { data, error };
}

// ========================================
// ATTENDANCE
// ========================================

export async function getStudentAttendance(studentId: string) {
    const { data, error } = await supabase
        .from('attendance')
        .select(`
      *,
      courses (
        name,
        code
      )
    `)
        .eq('student_id', studentId)
        .order('date', { ascending: false });

    return { data, error };
}

export async function calculateAttendanceRate(studentId: string) {
    const { data, error } = await supabase
        .from('attendance')
        .select('status')
        .eq('student_id', studentId);

    if (error || !data) return { rate: 0, attended: 0, total: 0 };

    const total = data.length;
    const attended = data.filter((a: any) => a.status === 'present').length;
    const rate = total > 0 ? Math.round((attended / total) * 100) : 0;

    return { rate, attended, total };
}

// ========================================
// FEES
// ========================================

export async function getStudentFees(studentId: string) {
    const { data, error } = await supabase
        .from('fees')
        .select('*')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false });

    return { data, error };
}

export async function recordPayment(payment: {
    feeId: string;
    amount: number;
    method: string;
    transactionId: string;
    receiptNumber: string;
    processedBy: string;
}) {
    // Insert payment record
    const { data: paymentData, error: paymentError } = await supabase
        .from('payment_history')
        .insert({
            fee_id: payment.feeId,
            amount: payment.amount,
            payment_method: payment.method,
            transaction_id: payment.transactionId,
            receipt_number: payment.receiptNumber,
            processed_by: payment.processedBy,
        });

    if (paymentError) return { data: null, error: paymentError };

    // Update fee record
    const { data: feeData, error: feeError } = await supabase
        .rpc('update_fee_payment', {
            fee_uuid: payment.feeId,
            payment_amount: payment.amount,
        });

    return { data: feeData, error: feeError };
}

// ========================================
// COMPLAINTS
// ========================================

export async function submitComplaint(complaint: {
    studentId: string | null;
    studentName?: string | null;
    submittedBy?: string;
    category: string;
    department: string;
    title: string;
    description: string;
    isAnonymous: boolean;
    priority?: string;
    status?: string;
}) {
    const { data, error } = await supabase
        .from('complaints')
        .insert({
            student_id: complaint.studentId,
            category: complaint.category,
            department: complaint.department,
            subject: complaint.title,
            description: complaint.description,
            is_anonymous: complaint.isAnonymous,
            priority: complaint.priority || 'medium',
            status: complaint.status || 'pending',
        });

    return { data, error };
}

export async function getStudentComplaints(studentId: string) {
    const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false });

    return { data, error };
}

export async function getAllComplaints(staffDepartment?: string) {
    let query = supabase
        .from('complaints')
        .select('*, students(name, college_id, branch)');

    if (staffDepartment) {
        query = query.eq('department', staffDepartment);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    return { data, error };
}

// ========================================
// EVENTS
// ========================================

export async function getEvents(filters?: { category?: string; isActive?: boolean }) {
    let query = supabase.from('events').select('*');

    if (filters?.category) {
        query = query.eq('category', filters.category);
    }

    if (filters?.isActive !== undefined) {
        query = query.eq('is_active', filters.isActive);
    }

    const { data, error } = await query.order('event_date', { ascending: true });

    return { data, error };
}

export async function enrollInEvent(enrollment: {
    eventId: string;
    studentId: string;
    studentName: string;
    department: string;
    semester: number;
    email: string;
}) {
    const { data, error } = await supabase
        .from('event_enrollments')
        .insert({
            event_id: enrollment.eventId,
            student_id: enrollment.studentId,
            student_name: enrollment.studentName,
            department: enrollment.department,
            semester: enrollment.semester,
            email: enrollment.email,
            status: 'enrolled',
        });

    if (!error) {
        // Increment enrollment count
        await supabase.rpc('increment_event_enrollment', {
            event_uuid: enrollment.eventId,
        });
    }

    return { data, error };
}

export async function getStudentEnrollments(studentId: string) {
    const { data, error } = await supabase
        .from('event_enrollments')
        .select('*, events(*)')
        .eq('student_id', studentId)
        .order('enrollment_date', { ascending: false });

    return { data, error };
}

export async function cancelEventEnrollment(eventId: string, studentId: string) {
    const { data, error } = await supabase
        .from('event_enrollments')
        .delete()
        .eq('event_id', eventId)
        .eq('student_id', studentId);

    if (!error) {
        // Decrement enrollment count
        // Note: rpc might fail if not defined in DB, but won't crash the app
        await supabase.rpc('decrement_event_enrollment', {
            event_uuid: eventId,
        });
    }

    return { data, error };
}

// ========================================
// BONAFIDE REQUESTS
// ========================================

export async function submitBonafideRequest(request: {
    studentId: string;
    studentName: string;
    department: string;
    semester: number;
    rollNumber: string;
    purpose: string;
    purposeDetails?: string;
}) {
    const { data, error } = await supabase
        .from('bonafide_requests')
        .insert({
            student_id: request.studentId,
            student_name: request.studentName,
            department: request.department,
            semester: request.semester,
            roll_number: request.rollNumber,
            purpose: request.purpose,
            purpose_details: request.purposeDetails,
            status: 'pending',
        });

    return { data, error };
}

export async function getBonafideRequests(filters?: { studentId?: string; status?: string }) {
    let query = supabase.from('bonafide_requests').select('*');

    if (filters?.studentId) {
        query = query.eq('student_id', filters.studentId);
    }

    if (filters?.status) {
        query = query.eq('status', filters.status);
    }

    const { data, error } = await query.order('requested_at', { ascending: false });

    return { data, error };
}

// ========================================
// ACADEMIC NOTES
// ========================================

export async function getAcademicNotes(filters: { department: string; semester: number }) {
    const { data, error } = await supabase
        .from('academic_notes')
        .select('*')
        .eq('department', filters.department)
        .eq('semester', filters.semester)
        .order('uploaded_at', { ascending: false });

    return { data, error };
}

export async function uploadAcademicNote(note: {
    title: string;
    content: string;
    subject: string;
    topic: string;
    department: string;
    semester: number;
    fileUrl?: string;
    fileType?: string;
    uploadedBy: string;
}) {
    const { data, error } = await supabase
        .from('academic_notes')
        .insert(note);

    return { data, error };
}

// ========================================
// STUDY ROOMS
// ========================================

export async function getStudyRooms() {
    const { data, error } = await supabase
        .from('study_rooms')
        .select('*')
        .eq('is_available', true)
        .order('name', { ascending: true });

    return { data, error };
}

// ========================================
// REAL-TIME SUBSCRIPTIONS
// ========================================

export function subscribeToComplaints(studentId: string, callback: (payload: any) => void) {
    return supabase
        .channel('complaints')
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'complaints',
                filter: `student_id=eq.${studentId}`,
            },
            callback
        )
        .subscribe();
}

export function subscribeToEvents(callback: (payload: any) => void) {
    return supabase
        .channel('events')
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'events',
            },
            callback
        )
        .subscribe();
}

// ========================================
// STUB EXPORTS FOR COMPATIBILITY
// ========================================

export async function updateComplaint(complaintId: string, updates: any) {
    console.warn('supabaseService.updateComplaint is a stub.');
    return { data: null, error: 'Not implemented' };
}

export async function deleteNote(noteId: string) {
    console.warn('supabaseService.deleteNote is a stub.');
    return { data: null, error: 'Not implemented' };
}

export async function uploadNote(note: any) {
    console.warn('supabaseService.uploadNote is a stub.');
    return { data: null, error: 'Not implemented' };
}

export async function deleteComplaint(complaintId: string) {
    console.warn('supabaseService.deleteComplaint is a stub.');
    return { data: null, error: 'Not implemented' };
}
