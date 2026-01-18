import { useState, useEffect } from "react"
import { where, orderBy, QueryConstraint, limit as limitConstraint } from "firebase/firestore"
import { realtimeStore } from "../services/realtimeStore"

/**
 * Generic hook for real-time collection data
 */
export function useRealtimeCollection<T = any>(
    collectionName: string,
    constraints: QueryConstraint[] = []
) {
    const [data, setData] = useState<T[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    useEffect(() => {
        setLoading(true)

        const unsubscribe = realtimeStore.subscribe(
            collectionName,
            (newData: T[]) => {
                setData(newData)
                setLoading(false)
            },
            constraints
        )

        return () => {
            unsubscribe()
        }
    }, [collectionName, JSON.stringify(constraints)])

    return { data, loading, error, refresh: () => setLoading(true) }
}

/**
 * Real-time complaints data
 */
export function useComplaints(filters?: {
    status?: string
    department?: string
    assignedTo?: string
}) {
    const constraints: QueryConstraint[] = [orderBy("submittedAt", "desc")]

    if (filters?.status) {
        constraints.push(where("status", "==", filters.status))
    }
    if (filters?.department) {
        constraints.push(where("department", "==", filters.department))
    }
    if (filters?.assignedTo) {
        constraints.push(where("assignedTo", "==", filters.assignedTo))
    }

    return useRealtimeCollection("complaints", constraints)
}

/**
 * Real-time notes data
 */
export function useNotes(filters?: {
    department?: string
    semester?: number
    subjectCode?: string
    approvalStatus?: string
}) {
    const constraints: QueryConstraint[] = [orderBy("uploadedAt", "desc")]

    if (filters?.department) {
        constraints.push(where("department", "==", filters.department))
    }
    if (filters?.semester) {
        constraints.push(where("semester", "==", filters.semester))
    }
    if (filters?.subjectCode) {
        constraints.push(where("subjectCode", "==", filters.subjectCode))
    }
    if (filters?.approvalStatus) {
        constraints.push(where("approvalStatus", "==", filters.approvalStatus))
    }

    return useRealtimeCollection("notes", constraints)
}

/**
 * Real-time events data
 */
export function useEvents(filters?: {
    type?: string
    department?: string
    upcoming?: boolean
}) {
    const constraints: QueryConstraint[] = [orderBy("date", "asc")]

    if (filters?.type) {
        constraints.push(where("type", "==", filters.type))
    }
    if (filters?.department) {
        constraints.push(where("department", "==", filters.department))
    }

    return useRealtimeCollection("events", constraints)
}

/**
 * Real-time event enrollments for a student
 */
export function useStudentEnrollments(studentId: string) {
    const constraints: QueryConstraint[] = [
        where("studentId", "==", studentId),
        orderBy("enrolledAt", "desc"),
    ]

    return useRealtimeCollection("event_enrollments", constraints)
}

/**
 * Real-time bonafide requests
 */
export function useBonafideRequests(filters?: {
    status?: string
    studentId?: string
}) {
    const constraints: QueryConstraint[] = [orderBy("requestedAt", "desc")]

    if (filters?.status) {
        constraints.push(where("status", "==", filters.status))
    }
    if (filters?.studentId) {
        constraints.push(where("studentId", "==", filters.studentId))
    }

    return useRealtimeCollection("bonafide_requests", constraints)
}

/**
 * Real-time fee data for a student
 */
export function useStudentFees(studentId: string) {
    const constraints: QueryConstraint[] = [
        where("studentId", "==", studentId),
        orderBy("semester", "desc"),
    ]

    return useRealtimeCollection("fees", constraints)
}

/**
 * Real-time results for a student
 */
export function useStudentResults(studentId: string, semester?: number) {
    const constraints: QueryConstraint[] = [where("studentId", "==", studentId)]

    if (semester) {
        constraints.push(where("semester", "==", semester))
    }

    constraints.push(orderBy("publishedAt", "desc"))

    return useRealtimeCollection("results", constraints)
}

/**
 * Real-time notices
 */
export function useNotices(filters?: {
    targetAudience?: string
    department?: string
    limit?: number
}) {
    const constraints: QueryConstraint[] = [orderBy("postedAt", "desc")]

    if (filters?.targetAudience) {
        constraints.push(where("targetAudience", "==", filters.targetAudience))
    }
    if (filters?.department) {
        constraints.push(where("department", "==", filters.department))
    }
    if (filters?.limit) {
        constraints.push(limitConstraint(filters.limit))
    }

    return useRealtimeCollection("notices", constraints)
}

/**
 * Real-time attendance analytics for a student
 */
export function useStudentAttendanceAnalytics(studentId: string, semester?: number) {
    const constraints: QueryConstraint[] = [where("studentId", "==", studentId)]

    if (semester) {
        constraints.push(where("semester", "==", semester))
    }

    return useRealtimeCollection("attendance_analytics", constraints)
}

/**
 * Real-time payment history for a student
 */
export function usePaymentHistory(studentId: string) {
    const constraints: QueryConstraint[] = [
        where("studentId", "==", studentId),
        orderBy("paidAt", "desc"),
    ]

    return useRealtimeCollection("payments", constraints)
}
