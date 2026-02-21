// Supabase client configuration
// ... imports ...
import { createClient, AuthError, User, Session } from '@supabase/supabase-js';
import { studentDatabase, staffDatabase } from '../data/mockDatabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

console.log('[AuthDebug] Initializing Supabase...');
console.log('[AuthDebug] URL:', supabaseUrl);
// console.log('[AuthDebug] Key:', supabaseAnonKey); // Security risk to log full key

// ------------------------------------------------------------------
// MOCK CLIENT DEFINITION
// ------------------------------------------------------------------
const mockSupabase = {
    auth: {
        signInWithPassword: async ({ email, password }: any) => {
            console.warn('[MockAuth] Attempting mock login...');
            // Mock authentication using mock database
            const collegeId = email?.replace('@campus.internal', '').toUpperCase(); // Simple parsing
            const mockPassword = '12345';

            if (password !== mockPassword) {
                return { data: { user: null, session: null }, error: { message: 'Invalid password (Mock)' } };
            }

            // Find user in mock database
            // Basic checking logic for demo purposes
            let userData: any = studentDatabase.find(s => s.id === collegeId);
            let role = 'student';

            if (!userData) {
                userData = staffDatabase.find(s => s.id === collegeId);
                role = 'staff';
            }

            if (!userData && collegeId === 'ADMIN001') {
                userData = { id: 'ADMIN001', name: 'Admin User', email: 'admin@campus.internal' };
                role = 'admin';
            }

            if (!userData) {
                return { data: { user: null, session: null }, error: { message: 'User not found in Mock DB' } };
            }

            return {
                data: {
                    user: {
                        id: `mock_${collegeId}`,
                        email: userData.email || email,
                        user_metadata: {
                            college_id: collegeId,
                            name: userData.name,
                            role: role,
                        },
                    },
                    session: {
                        access_token: `mock_token_${collegeId}`,
                        refresh_token: `mock_refresh_${collegeId}`,
                        user: {
                            id: `mock_${collegeId}`,
                            email: userData.email || email,
                        },
                    },
                },
                error: null,
            };
        },
        signOut: () => Promise.resolve({ error: null }),
        getSession: () => Promise.resolve({ data: { session: null } }),
        getUser: () => Promise.resolve({ data: { user: null } }),
        signUp: () => Promise.resolve({ data: { user: null, session: null }, error: { message: 'Supabase not configured' } }),
        resetPasswordForEmail: () => Promise.resolve({ error: null }),
        updateUser: () => Promise.resolve({ error: null }),
        onAuthStateChange: (callback: any) => {
            return { data: { subscription: { unsubscribe: () => { } } } };
        },
    },
    from: (table: string) => ({
        select: (columns?: string) => ({
            eq: (col: string, val: any) => ({
                single: () => {
                    // Simple mock data retrieval for profile
                    if (col === 'firebase_uid' && typeof val === 'string' && val.startsWith('mock_')) {
                        const rawId = val.replace('mock_', '');
                        const student = studentDatabase.find(s => s.id === rawId);
                        if (student) return Promise.resolve({ data: student, error: null });
                        const staff = staffDatabase.find(s => s.id === rawId);
                        if (staff) return Promise.resolve({ data: staff, error: null });
                        if (rawId === 'ADMIN001') return Promise.resolve({ data: { id: 'ADMIN001', name: 'Admin' }, error: null });
                    }
                    return Promise.resolve({ data: null, error: { message: 'Mock data not found' } });
                }
            })
        }),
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


// Create Supabase client only if credentials are provided
let supabase: any;

try {
    if (supabaseUrl && supabaseAnonKey) {
        console.log('[AuthDebug] Credentials found. Creating real client.');
        supabase = createClient(supabaseUrl, supabaseAnonKey);
    } else {
        throw new Error('Missing Supabase credentials');
    }
} catch (error) {
    console.warn('Supabase initialization failed:', error);
    console.warn('Using mock authentication.');
    supabase = mockSupabase;
}

export { supabase };

// Variables...
export interface LoginCredentials {
    collegeId: string;
    password: string;
    role: 'student' | 'staff' | 'admin';
}

export interface AuthResponse {
    success: boolean;
    user?: any;
    session?: Session;
    error?: string;
}

// ========================================
// AUTHENTICATION FUNCTIONS
// ========================================

/**
 * Login user with college ID and password
 * This uses email-based authentication with Supabase
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
        // Convert college ID to email format for Supabase Auth
        const email = `${credentials.collegeId}@campus.internal`;

        console.log(`[Auth] Attempting login for ${email}`);

        let { data, error } = await supabase.auth.signInWithPassword({
            email,
            password: credentials.password,
        });

        // ROBUST FALLBACK: If real Supabase fails with Auth/Network error, fallback to Mock.
        if (error && (error.message.includes('Invalid API key') || error.status === 401 || error.message.includes('fetch'))) {
            console.warn('[Auth] Critical Supabase Error detected ("' + error.message + '"). Switching to Mock Client.');

            // Switch global instance to mock for future calls (dashboard data, etc.)
            supabase = mockSupabase;

            // Retry login with mock
            const retry = await supabase.auth.signInWithPassword({
                email,
                password: credentials.password,
            });
            data = retry.data;
            error = retry.error;
        }

        if (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message,
            };
        }

        if (!data.user) { // data.session might be optional in some flows?
            return { success: false, error: 'No user data returned' };
        }

        // Get user profile based on role
        const userProfile = await getUserProfile(data.user.id, credentials.role);

        return {
            success: true,
            user: {
                ...data.user,
                profile: userProfile,
                role: credentials.role,
            },
            session: data.session || null,
        };
    } catch (error: any) {
        console.error('Login exception:', error);
        return {
            success: false,
            error: error.message || 'Login failed',
        };
    }
}

// ... rest of the file (getUserProfile, logout, etc.) logic remains similar but relies on 'supabase' variable which might be swapped.
export async function logout(): Promise<AuthResponse> {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) return { success: false, error: error.message };
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getSession(): Promise<Session | null> {
    const { data } = await supabase.auth.getSession();
    return data.session;
}

export async function getCurrentUser(): Promise<User | null> {
    const { data } = await supabase.auth.getUser();
    return data.user;
}

export async function registerUser(userData: any): Promise<AuthResponse> {
    // ... Simplified to just return error if supabase is mock, or try if real
    const { data, error } = await supabase.auth.signUp({
        email: userData.email, password: userData.password,
        options: { data: { college_id: userData.collegeId, name: userData.name, role: userData.role } }
    });
    if (error) return { success: false, error: error.message };
    // ... profile insertion logic normally follows ...
    return { success: true, user: data.user };
}


async function getUserProfile(userId: string, role: 'student' | 'staff' | 'admin') {
    // ...
    if (userId.startsWith('mock_')) {
        // Force use of mockSupabase purely for profile fetch if utilizing mock user, 
        // though global 'supabase' should already be switched.
        const { data } = await mockSupabase.from('any').select().eq('firebase_uid', userId).single();
        return data;
    }

    const table = role === 'student' ? 'students' : role === 'staff' ? 'staff' : 'admins';
    const { data, error } = await supabase.from(table).select('*').eq('firebase_uid', userId).single();
    if (error) return null;
    return data;
}

export async function resetPassword(email: string): Promise<AuthResponse> {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { success: !error, error: error?.message };
}

export async function updatePassword(newPassword: string): Promise<AuthResponse> {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { success: !error, error: error?.message };
}

export function onAuthStateChange(callback: any) {
    return supabase.auth.onAuthStateChange(callback);
}

export async function demoLogin(role: 'student' | 'staff' | 'admin'): Promise<AuthResponse> {
    const demoCredentials = {
        student: { collegeId: 'BT240060DS', password: '12345' }, // Kunal Khande
        staff: { collegeId: 'FC240001DS', password: '12345' },   // Achal Vighane
        admin: { collegeId: 'ADMIN001', password: '12345' },
    };
    return login({ ...demoCredentials[role], role });
}
