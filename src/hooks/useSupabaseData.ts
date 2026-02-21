import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    getStudentProfile,
    getStudentAttendance,
    calculateAttendanceRate,
    getStudentFees,
    getStudentComplaints,
    getEvents,
    getStudentEnrollments,
    getBonafideRequests,
    getStudyRooms,
} from '../services/supabaseService';

/**
 * Hook to get current student's profile from Supabase
 */
export function useStudentProfile() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);

    useEffect(() => {
        async function fetchProfile() {
            if (!user || user.role !== 'student') {
                setLoading(false);
                return;
            }

            try {
                const { data, error } = await getStudentProfile(user.id);
                if (error) throw error;
                setProfile(data);
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, [user]);

    return { profile, loading, error };
}

/**
 * Hook to get student's attendance from Supabase
 */
export function useStudentAttendance() {
    const { user } = useAuth();
    const { profile } = useStudentProfile();
    const [attendance, setAttendance] = useState<any[]>([]);
    const [stats, setStats] = useState({ rate: 0, attended: 0, total: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchAttendance() {
            if (!profile?.id) {
                setLoading(false);
                return;
            }

            try {
                const { data } = await getStudentAttendance(profile.id);
                setAttendance(data || []);

                const attendanceStats = await calculateAttendanceRate(profile.id);
                setStats(attendanceStats);
            } catch (err) {
                console.error('Error fetching attendance:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchAttendance();
    }, [profile]);

    return { attendance, stats, loading };
}

/**
 * Hook to get student's fees from Supabase
 */
export function useStudentFees() {
    const { profile } = useStudentProfile();
    const [fees, setFees] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchFees() {
            if (!profile?.id) {
                setLoading(false);
                return;
            }

            try {
                const { data } = await getStudentFees(profile.id);
                setFees(data || []);
            } catch (err) {
                console.error('Error fetching fees:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchFees();
    }, [profile]);

    return { fees, loading };
}

/**
 * Hook to get student's complaints from Supabase
 */
export function useStudentComplaints() {
    const { profile } = useStudentProfile();
    const [complaints, setComplaints] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchComplaints() {
            if (!profile?.id) {
                setLoading(false);
                return;
            }

            try {
                const { data } = await getStudentComplaints(profile.id);
                setComplaints(data || []);
            } catch (err) {
                console.error('Error fetching complaints:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchComplaints();
    }, [profile]);

    const refresh = async () => {
        if (profile?.id) {
            setLoading(true);
            const { data } = await getStudentComplaints(profile.id);
            setComplaints(data || []);
            setLoading(false);
        }
    };

    return { complaints, loading, refresh };
}

/**
 * Hook to get events from Supabase
 */
export function useEvents(filters?: { category?: string }) {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchEvents() {
            try {
                const { data } = await getEvents({ ...filters, isActive: true });
                setEvents(data || []);
            } catch (err) {
                console.error('Error fetching events:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchEvents();
    }, [filters?.category]);

    const refresh = async () => {
        setLoading(true);
        const { data } = await getEvents({ ...filters, isActive: true });
        setEvents(data || []);
        setLoading(false);
    };

    return { events, loading, refresh };
}

/**
 * Hook to get student's event enrollments from Supabase
 */
export function useStudentEnrollments() {
    const { profile } = useStudentProfile();
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchEnrollments() {
            if (!profile?.id) {
                setLoading(false);
                return;
            }

            try {
                const { data } = await getStudentEnrollments(profile.id);
                setEnrollments(data || []);
            } catch (err) {
                console.error('Error fetching enrollments:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchEnrollments();
    }, [profile]);

    return { enrollments, loading };
}

/**
 * Hook to get bonafide requests from Supabase
 */
export function useBonafideRequests() {
    const { profile } = useStudentProfile();
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchRequests() {
            if (!profile?.id) {
                setLoading(false);
                return;
            }

            try {
                const { data } = await getBonafideRequests({ studentId: profile.id });
                setRequests(data || []);
            } catch (err) {
                console.error('Error fetching bonafide requests:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchRequests();
    }, [profile]);

    const refresh = async () => {
        if (profile?.id) {
            setLoading(true);
            const { data } = await getBonafideRequests({ studentId: profile.id });
            setRequests(data || []);
            setLoading(false);
        }
    };

    return { requests, loading, refresh };
}

/**
 * Hook to get study rooms from Supabase
 */
export function useStudyRooms() {
    const [rooms, setRooms] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchRooms() {
            try {
                const { data } = await getStudyRooms();
                setRooms(data || []);
            } catch (err) {
                console.error('Error fetching study rooms:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchRooms();
    }, []);

    return { rooms, loading };
}
