import { useState, useEffect } from 'react'
import { Logger } from '../utils/logger'
import {
    eventDatabase,
    notesDatabase,
    studentDatabase,
    staffDatabase,
    feeDatabase
} from '../data/mockDatabase'

// Use the imported data as initial state for mocks
const mockEvents = eventDatabase
const mockNotes = notesDatabase
const mockFees = feeDatabase
const mockEnrollments: any[] = []

// Generate mock complaints/bonafide since they weren't explicitly in the user's big list but we need them for the UI
const mockComplaints = [
    {
        id: "CMP001",
        title: "Projector Malfunction",
        description: "The projector in VS-006 has a flickering display.",
        category: "Infrastructure",
        status: "open",
        isAnonymous: false,
        studentName: "Kunal Khande",
        department: "CSE",
        submittedAt: { toDate: () => new Date() }
    }
]

const mockBonafideRequests = [
    {
        id: "BON001",
        studentName: "Sumit Akare",
        rollNumber: "BT240002DS",
        department: "CSE",
        semester: 4,
        purpose: "Visa Application",
        status: "pending",
        requestedAt: { toDate: () => new Date() }
    }
]

export function useRealtimeData(collection: string, query?: any) {
    const [data, setData] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        Logger.debug(`useRealtimeData: ${collection}`, { query }, 'RealtimeHook')
        setLoading(false)
    }, [collection, query])

    return { data, loading, error }
}

export function useEvents() {
    const [events, setEvents] = useState<any[]>(mockEvents)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        setEvents(mockEvents)
        setLoading(false)
    }, [])

    return { data: events, events, loading }
}

export function useComplaints(filters?: any) {
    const [complaints, setComplaints] = useState<any[]>(mockComplaints)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        setComplaints(mockComplaints)
        setLoading(false)
    }, [filters])

    return { data: complaints, complaints, loading }
}

export function useNotes(filters?: any) {
    const [notes, setNotes] = useState<any[]>(mockNotes)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        setNotes(mockNotes)
        setLoading(false)
    }, [filters])

    return { data: notes, notes, loading }
}

export function useBonafideRequests(studentId?: string) {
    const [requests, setRequests] = useState<any[]>(mockBonafideRequests)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        setRequests(mockBonafideRequests)
        setLoading(false)
    }, [studentId])

    return { data: requests, requests, loading }
}

export function useStudentEnrollments(studentId: string) {
    const [enrollments, setEnrollments] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        // First try to find explicit enrollments (which might be empty right now)
        const explicitEnrollments = mockEnrollments.filter(e => e.studentId === studentId)

        if (explicitEnrollments.length > 0) {
            setEnrollments(explicitEnrollments)
        } else {
            // Fallback: Check the student object for 'events' array
            const student = studentDatabase.find(s => s.id === studentId)
            if (student && student.events && Array.isArray(student.events)) {
                // Map the string names to meaningful objects
                const derivedEnrollments = student.events.map((evtName: string, idx: number) => ({
                    id: `ENR_MOCK_${studentId}_${idx}`,
                    studentId: studentId,
                    eventId: `EVT_${idx}`, // Mock ID
                    eventName: evtName,
                    status: 'registered',
                    enrolledAt: new Date().toISOString()
                }))
                setEnrollments(derivedEnrollments)
            } else {
                setEnrollments([])
            }
        }
        setLoading(false)
    }, [studentId])

    return { data: enrollments, enrollments, loading }
}

export function useStudentFees(studentId: string, refreshKey?: number) {
    const [fees, setFees] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const explicitFees = feeDatabase.filter(f => f.studentId === studentId)

        if (explicitFees.length > 0) {
            setFees(explicitFees)
        } else {
            // Fallback: Check the student object for 'fees' string
            const student = studentDatabase.find(s => s.id === studentId)
            if (student && student.fees) {
                // Create a synthetic fee record based on the status string
                const isPaid = student.fees === 'Paid'
                setFees([{
                    id: `FEE_MOCK_${studentId}`,
                    studentId: studentId,
                    semester: student.semester || 4,
                    totalFee: 50000,
                    paidAmount: isPaid ? 50000 : 25000,
                    status: isPaid ? 'paid' : 'pending',
                    dueDate: '2026-03-31'
                }])
            } else {
                setFees([])
            }
        }
        setLoading(false)
    }, [studentId, refreshKey])

    return { data: fees, fees, loading }
}

// New Hook for User Management
export function useUsers() {
    const [students, setStudents] = useState<any[]>(studentDatabase)
    const [staff, setStaff] = useState<any[]>(staffDatabase)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        setStudents(studentDatabase)
        setStaff(staffDatabase)
        setLoading(false)
    }, [])

    return { students, staff, loading }
}
