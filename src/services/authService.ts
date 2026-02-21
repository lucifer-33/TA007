import { createClient, AuthError, User, Session } from '@supabase/supabase-js';

// Supabase client configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ========================================
// AUTHENTICATION TYPES
// ========================================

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

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password: credentials.password,
        });

        if (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message,
            };
        }

        if (!data.user || !data.session) {
            return {
                success: false,
                error: 'Invalid credentials',
            };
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
            session: data.session,
        };
    } catch (error: any) {
        console.error('Login exception:', error);
        return {
            success: false,
            error: error.message || 'Login failed',
        };
    }
}

/**
 * Logout current user
 */
export async function logout(): Promise<AuthResponse> {
    try {
        const { error } = await supabase.auth.signOut();

        if (error) {
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
        };
    } catch (error: any) {
        return {
            success: false,
            error: error.message || 'Logout failed',
        };
    }
}

/**
 * Get current session
 */
export async function getSession(): Promise<Session | null> {
    const { data } = await supabase.auth.getSession();
    return data.session;
}

/**
 * Get current user
 */
export async function getCurrentUser(): Promise<User | null> {
    const { data } = await supabase.auth.getUser();
    return data.user;
}

/**
 * Register new user (admin function)
 */
export async function registerUser(userData: {
    collegeId: string;
    email: string;
    password: string;
    name: string;
    role: 'student' | 'staff' | 'admin';
    additionalData?: any;
}): Promise<AuthResponse> {
    try {
        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: userData.email,
            password: userData.password,
            options: {
                data: {
                    college_id: userData.collegeId,
                    name: userData.name,
                    role: userData.role,
                },
            },
        });

        if (authError || !authData.user) {
            return {
                success: false,
                error: authError?.message || 'Registration failed',
            };
        }

        // Create profile based on role
        let profileError = null;

        if (userData.role === 'student') {
            const { error } = await supabase.from('students').insert({
                firebase_uid: authData.user.id,
                college_id: userData.collegeId,
                email: userData.email,
                name: userData.name,
                branch: userData.additionalData?.branch || 'Computer Science',
                semester: userData.additionalData?.semester || 1,
                enrollment_year: new Date().getFullYear(),
                ...userData.additionalData,
            });
            profileError = error;
        } else if (userData.role === 'staff') {
            const { error } = await supabase.from('staff').insert({
                firebase_uid: authData.user.id,
                faculty_code: userData.collegeId,
                email: userData.email,
                name: userData.name,
                department: userData.additionalData?.department || 'Computer Science',
                ...userData.additionalData,
            });
            profileError = error;
        } else if (userData.role === 'admin') {
            const { error } = await supabase.from('admins').insert({
                firebase_uid: authData.user.id,
                admin_code: userData.collegeId,
                email: userData.email,
                name: userData.name,
                ...userData.additionalData,
            });
            profileError = error;
        }

        if (profileError) {
            console.error('Profile creation error:', profileError);
            return {
                success: false,
                error: 'Failed to create user profile',
            };
        }

        return {
            success: true,
            user: authData.user,
        };
    } catch (error: any) {
        return {
            success: false,
            error: error.message || 'Registration failed',
        };
    }
}

/**
 * Get user profile based on role
 */
async function getUserProfile(userId: string, role: 'student' | 'staff' | 'admin') {
    try {
        let table = '';
        switch (role) {
            case 'student':
                table = 'students';
                break;
            case 'staff':
                table = 'staff';
                break;
            case 'admin':
                table = 'admins';
                break;
        }

        const { data, error } = await supabase
            .from(table)
            .select('*')
            .eq('firebase_uid', userId)
            .single();

        if (error) {
            console.error('Profile fetch error:', error);
            return null;
        }

        return data;
    } catch (error) {
        console.error('Get profile exception:', error);
        return null;
    }
}

/**
 * Reset password
 */
export async function resetPassword(email: string): Promise<AuthResponse> {
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });

        if (error) {
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
        };
    } catch (error: any) {
        return {
            success: false,
            error: error.message || 'Password reset failed',
        };
    }
}

/**
 * Update password
 */
export async function updatePassword(newPassword: string): Promise<AuthResponse> {
    try {
        const { error } = await supabase.auth.updateUser({
            password: newPassword,
        });

        if (error) {
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
        };
    } catch (error: any) {
        return {
            success: false,
            error: error.message || 'Password update failed',
        };
    }
}

/**
 * Subscribe to authentication state changes
 */
export function onAuthStateChange(callback: (event: string, session: Session | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
        callback(event, session);
    });
}

// ========================================
// DEMO AUTHENTICATION (Development Only)
// ========================================

/**
 * Demo login for development/testing
 * Uses predefined credentials
 */
export async function demoLogin(role: 'student' | 'staff' | 'admin'): Promise<AuthResponse> {
    const demoCredentials = {
        student: { collegeId: 'BT24000205', password: '12345' },
        staff: { collegeId: 'AAV', password: '12345' },
        admin: { collegeId: 'admin001', password: '12345' },
    };

    return login({
        ...demoCredentials[role],
        role,
    });
}
