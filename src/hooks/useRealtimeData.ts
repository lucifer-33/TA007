/**
 * Real-Time Data Hooks
 * Uses Firestore onSnapshot for live data, with mock data fallback
 */

import { useState, useEffect } from 'react'
import { db } from '../services/firebaseConfig'
import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    DocumentData,
} from 'firebase/firestore'
import {
    eventDatabase,
    notesDatabase,
    studentDatabase,
    staffDatabase,
    feeDatabase,
} from '../data/mockDatabase'

// Helper: check if Firestore is available
let firestoreAvailable: boolean | null = null

function useFirestoreCollection(
    collectionName: string,
    constraints: any[] = [],
    fallbackData: any[] = []
) {
    const [data, setData] = useState<any[]>(fallbackData)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<any>(null)

    useEffect(() => {
        // If we already know Firestore is unavailable, use fallback immediately
        if (firestoreAvailable === false) {
            setData(fallbackData)
            setLoading(false)
            return
        }

        try {
            const q = query(collection(db, collectionName), ...constraints)
            const unsubscribe = onSnapshot(
                q,
                (snapshot) => {
                    firestoreAvailable = true
                    const docs = snapshot.docs.map((doc) => ({
                        id: doc.id,
                        ...doc.data(),
                    }))
                    setData(docs.length > 0 ? docs : fallbackData)
                    setLoading(false)
                },
                (err) => {
                    console.warn(`Firestore listener error for ${collectionName}:`, err.message)
                    firestoreAvailable = false
                    setData(fallbackData)
                    setError(err)
                    setLoading(false)
                }
            )
            return () => unsubscribe()
        } catch (err) {
            console.warn(`Firestore setup error for ${collectionName}:`, err)
            firestoreAvailable = false
            setData(fallbackData)
            setLoading(false)
        }
    }, [collectionName])

    return { data, loading, error }
}

// ==========================================
// EVENTS HOOK
// ==========================================
export function useEvents() {
    return useFirestoreCollection(
        'events',
        [orderBy('date', 'asc')],
        eventDatabase
    )
}

// ==========================================
// COMPLAINTS HOOK
// ==========================================
export function useComplaints(studentId?: string) {
    const constraints = studentId
        ? [where('studentId', '==', studentId), orderBy('createdAt', 'desc')]
        : [orderBy('createdAt', 'desc')]

    return useFirestoreCollection('complaints', constraints, [])
}

// ==========================================
// NOTES HOOK
// ==========================================
export function useNotes(department?: string, semester?: number) {
    // Map mock notes to match the expected format
    const fallbackNotes = notesDatabase.map((n) => ({
        id: n.id,
        title: n.title,
        uploadedBy: n.staffId,
        uploadedByName: n.staffName,
        subjectCode: n.course,
        semester: n.semester,
        uploadedAt: n.uploadDate,
        views: n.views,
        downloads: n.downloads,
        fileUrl: '#',
    }))

    return useFirestoreCollection(
        'notes',
        [orderBy('uploadedAt', 'desc')],
        fallbackNotes
    )
}

// ==========================================
// BONAFIDE REQUESTS HOOK
// ==========================================
export function useBonafideRequests(studentId?: string) {
    const constraints = studentId
        ? [where('studentId', '==', studentId), orderBy('requestedAt', 'desc')]
        : [orderBy('requestedAt', 'desc')]

    return useFirestoreCollection('bonafide_requests', constraints, [])
}

// ==========================================
// STUDENT ENROLLMENTS HOOK
// ==========================================
export function useStudentEnrollments(studentId?: string) {
    if (!studentId) {
        return { data: [], loading: false, error: null }
    }

    return useFirestoreCollection(
        'event_enrollments',
        [where('studentId', '==', studentId)],
        []
    )
}

// ==========================================
// STUDENT FEES HOOK
// ==========================================
export function useStudentFees(studentId?: string) {
    if (!studentId) {
        return { data: [], loading: false, error: null }
    }

    const fallbackFees = feeDatabase.filter((f) => f.studentId === studentId)

    return useFirestoreCollection(
        'fees',
        [where('studentId', '==', studentId)],
        fallbackFees
    )
}

// ==========================================
// STUDENT DATA HELPERS (from mock database)
// ==========================================
export function getStudentData(collegeId: string) {
    return studentDatabase.find((s) => s.id === collegeId) || null
}

export function getStaffData(collegeId: string) {
    return (
        staffDatabase.find((s) => s.id === collegeId || s.oldCode === collegeId) ||
        null
    )
}

// ==========================================
// USERS HOOK (Admin use - combined students & staff)
// ==========================================
export function useUsers() {
    const allUsers = [
        ...studentDatabase.map((s) => ({
            id: s.id,
            name: s.name,
            email: s.email,
            role: 'student' as const,
            department: s.branch,
            semester: s.semester,
        })),
        ...staffDatabase.map((s) => ({
            id: s.id,
            name: s.name,
            email: s.email,
            role: 'staff' as const,
            department: s.department,
        })),
    ]
    return { data: allUsers, loading: false, error: null }
}
