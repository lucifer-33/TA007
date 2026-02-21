/**
 * Authentication Service - Firebase Auth Implementation
 * Handles login, logout, session management, and user profiles.
 * Uses Firebase Auth for real auth + mock login for demo mode.
 */

import { auth } from './firebaseConfig'
import {
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    User,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    updatePassword as firebaseUpdatePassword,
} from 'firebase/auth'
import { studentDatabase, staffDatabase } from '../data/mockDatabase'

// ========================================
// TYPES
// ========================================

export interface LoginCredentials {
    collegeId: string
    password: string
    role: 'student' | 'staff' | 'admin'
}

export interface AuthResponse {
    success: boolean
    user?: any
    session?: any
    error?: string
}

// In-memory session for mock login
let currentMockUser: any = null

// ========================================
// AUTHENTICATION FUNCTIONS
// ========================================

/**
 * Login user with college ID and password.
 * Tries Firebase Auth first. Falls back to mock login for demo.
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { collegeId, password, role } = credentials

    // Demo password check
    if (password !== '12345') {
        return { success: false, error: 'Invalid password. Demo password is 12345.' }
    }

    // Try mock login first (since Firebase Auth users may not exist yet)
    const mockResult = attemptMockLogin(collegeId, role)
    if (mockResult.success) {
        currentMockUser = mockResult.user
        return mockResult
    }

    // Try Firebase Auth (email-based)
    try {
        const email = `${collegeId.toLowerCase()}@campus.edu`
        const userCredential = await signInWithEmailAndPassword(auth, email, password)
        const user = userCredential.user

        const userData = {
            uid: user.uid,
            email: user.email,
            collegeId,
            role,
            displayName: user.displayName || collegeId,
        }

        currentMockUser = userData
        return { success: true, user: userData }
    } catch (firebaseError) {
        // Firebase auth failed, but mock already tried
        console.warn('Firebase Auth failed, using mock login:', firebaseError)

        // Retry mock as final fallback
        const fallback = attemptMockLogin(collegeId, role)
        if (fallback.success) {
            currentMockUser = fallback.user
            return fallback
        }

        return { success: false, error: `User ${collegeId} not found in ${role} database.` }
    }
}

/**
 * Attempt mock login using in-memory databases
 */
function attemptMockLogin(collegeId: string, role: string): AuthResponse {
    if (role === 'admin' && (collegeId === 'admin001' || collegeId === 'ADMIN001')) {
        const user = {
            uid: 'admin-001',
            email: 'admin@campus.edu',
            collegeId: 'admin001',
            role: 'admin',
            displayName: 'Campus Admin',
            name: 'Campus Administrator',
        }
        return { success: true, user }
    }

    if (role === 'student') {
        const student = studentDatabase.find(
            (s) => s.id.toLowerCase() === collegeId.toLowerCase()
        )
        if (student) {
            const user = {
                uid: `student-${student.id}`,
                email: student.email,
                collegeId: student.id,
                role: 'student',
                displayName: student.name,
                name: student.name,
                branch: student.branch,
                semester: student.semester,
            }
            return { success: true, user }
        }
    }

    if (role === 'staff') {
        const staff = staffDatabase.find(
            (s) =>
                s.id.toLowerCase() === collegeId.toLowerCase() ||
                s.oldCode?.toLowerCase() === collegeId.toLowerCase()
        )
        if (staff) {
            const user = {
                uid: `staff-${staff.id}`,
                email: staff.email,
                collegeId: staff.id,
                role: 'staff',
                displayName: staff.name,
                name: staff.name,
                department: staff.department,
            }
            return { success: true, user }
        }
    }

    return { success: false, error: `User not found in ${role} database.` }
}

/**
 * Logout the current user
 */
export async function logout(): Promise<AuthResponse> {
    currentMockUser = null
    try {
        await firebaseSignOut(auth)
    } catch (e) {
        // Ignore errors if no Firebase session
    }
    return { success: true }
}

/**
 * Session management
 */
export async function getSession(): Promise<any> {
    if (currentMockUser) {
        return { user: currentMockUser }
    }
    const user = auth.currentUser
    return user ? { user } : null
}

export async function getCurrentUser(): Promise<any> {
    return currentMockUser || auth.currentUser || null
}

/**
 * Register a new user (Firebase Auth)
 */
export async function registerUser(userData: any): Promise<AuthResponse> {
    try {
        const email = userData.email || `${userData.collegeId}@campus.edu`
        const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            userData.password || '12345'
        )
        return { success: true, user: userCredential.user }
    } catch (error: any) {
        return { success: false, error: error.message }
    }
}

/**
 * Get user profile based on role
 */
export function getUserProfile(userId: string, role: 'student' | 'staff' | 'admin') {
    if (role === 'student') {
        const student = studentDatabase.find(
            (s) => s.id.toLowerCase() === userId.toLowerCase()
        )
        return { data: student || null, error: student ? null : 'Student not found' }
    }

    if (role === 'staff') {
        const staff = staffDatabase.find(
            (s) =>
                s.id.toLowerCase() === userId.toLowerCase() ||
                s.oldCode?.toLowerCase() === userId.toLowerCase()
        )
        return { data: staff || null, error: staff ? null : 'Staff not found' }
    }

    if (role === 'admin') {
        return {
            data: {
                id: 'admin001',
                name: 'Campus Administrator',
                role: 'admin',
                department: 'Administration',
            },
            error: null,
        }
    }

    return { data: null, error: 'Invalid role' }
}

/**
 * Password reset
 */
export async function resetPassword(email: string): Promise<AuthResponse> {
    try {
        await sendPasswordResetEmail(auth, email)
        return { success: true }
    } catch (e: any) {
        return { success: false, error: e.message }
    }
}

/**
 * Update password
 */
export async function updatePassword(newPassword: string): Promise<AuthResponse> {
    const user = auth.currentUser
    if (!user) return { success: false, error: 'No authenticated user' }
    try {
        await firebaseUpdatePassword(user, newPassword)
        return { success: true }
    } catch (e: any) {
        return { success: false, error: e.message }
    }
}

/**
 * Auth state change listener
 */
export function onAuthStateChange(callback: any) {
    return onAuthStateChanged(auth, (user) => {
        if (user) {
            callback('SIGNED_IN', { user })
        } else if (currentMockUser) {
            callback('SIGNED_IN', { user: currentMockUser })
        } else {
            callback('SIGNED_OUT', null)
        }
    })
}

/**
 * Demo login shortcut
 */
export async function demoLogin(
    role: 'student' | 'staff' | 'admin'
): Promise<AuthResponse> {
    const demoCredentials: Record<string, LoginCredentials> = {
        student: { collegeId: 'BT240002DS', password: '12345', role: 'student' },
        staff: { collegeId: 'AAV', password: '12345', role: 'staff' },
        admin: { collegeId: 'admin001', password: '12345', role: 'admin' },
    }
    return login(demoCredentials[role])
}

// Export supabase placeholder for components that import it
export const supabase = null
