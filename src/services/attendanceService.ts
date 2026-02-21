/**
 * Attendance Service - Firebase Firestore Implementation
 * Full attendance management using Firestore
 */

import { db } from './firebaseConfig'
import {
    collection,
    doc,
    addDoc,
    getDocs,
    updateDoc,
    query,
    where,
    orderBy,
    limit as firestoreLimit,
    serverTimestamp,
    Timestamp,
} from 'firebase/firestore'

// ========================================
// TYPES
// ========================================

export interface StudentAttendance {
    studentId: string
    studentName: string
    status: 'present' | 'absent' | 'late' | 'excused'
    markedAt: Date
    remarks?: string
}

export interface AttendanceRecord {
    id?: string
    classId: string
    subjectCode: string
    subjectName: string
    facultyCode: string
    facultyName: string
    semester: number
    department: string
    date: Date
    students: StudentAttendance[]
    totalPresent: number
    totalAbsent: number
    totalLate: number
    totalStudents: number
    markedAt: Date
    notes?: string
    createdAt?: Date
    updatedAt?: Date
}

export interface AttendanceAnalytics {
    studentId: string
    studentName: string
    subjectCode: string
    semester: number
    totalClasses: number
    classesAttended: number
    classesAbsent: number
    classesLate: number
    attendancePercentage: number
}

// ========================================
// ATTENDANCE OPERATIONS
// ========================================

/** Mark attendance for a class */
export async function markAttendance(
    attendanceData: Omit<AttendanceRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
    try {
        const docRef = await addDoc(collection(db, 'attendance'), {
            ...attendanceData,
            date: Timestamp.fromDate(new Date(attendanceData.date)),
            markedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            students: attendanceData.students.map((s) => ({
                ...s,
                markedAt: new Date(s.markedAt).toISOString(),
            })),
        })

        return { success: true, data: { id: docRef.id } }
    } catch (error: any) {
        console.error('Error marking attendance:', error)
        return { success: false, error: error.message }
    }
}

/** Update existing attendance record */
export async function updateAttendanceRecord(
    attendanceId: string,
    updates: Partial<AttendanceRecord>
) {
    try {
        await updateDoc(doc(db, 'attendance', attendanceId), {
            ...updates,
            updatedAt: serverTimestamp(),
        })
        return { success: true }
    } catch (error: any) {
        console.error('Error updating attendance:', error)
        return { success: false, error: error.message }
    }
}

/** Get attendance records for a specific class/subject by faculty */
export async function getAttendanceByClass(
    facultyCode: string,
    subjectCode: string,
    startDate?: Date,
    endDate?: Date
): Promise<AttendanceRecord[]> {
    try {
        const constraints: any[] = [
            where('facultyCode', '==', facultyCode),
            where('subjectCode', '==', subjectCode),
            orderBy('date', 'desc'),
        ]

        const q = query(collection(db, 'attendance'), ...constraints)
        const snapshot = await getDocs(q)
        let records = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
        })) as AttendanceRecord[]

        // Filter by date range client-side if needed
        if (startDate || endDate) {
            records = records.filter((r: any) => {
                const recordDate = r.date?.toDate ? r.date.toDate() : new Date(r.date)
                if (startDate && recordDate < startDate) return false
                if (endDate && recordDate > endDate) return false
                return true
            })
        }

        return records
    } catch (error) {
        console.error('Error getting attendance by class:', error)
        return []
    }
}

/** Get all attendance records for a student */
export async function getStudentAttendance(
    studentId: string,
    semester?: number
): Promise<AttendanceRecord[]> {
    try {
        // Firestore can't do array-contains with nested field queries,
        // so we query all and filter client-side
        const q = query(
            collection(db, 'attendance'),
            orderBy('date', 'desc'),
            firestoreLimit(200)
        )
        const snapshot = await getDocs(q)
        const allRecords = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
        })) as any[]

        // Filter records that contain this student
        return allRecords.filter((record) => {
            if (semester && record.semester !== semester) return false
            return record.students?.some(
                (s: any) => s.studentId === studentId
            )
        })
    } catch (error) {
        console.error('Error getting student attendance:', error)
        return []
    }
}

/** Get attendance history for staff member */
export async function getStaffAttendanceHistory(
    facultyCode: string,
    limitCount: number = 50
): Promise<AttendanceRecord[]> {
    try {
        const q = query(
            collection(db, 'attendance'),
            where('facultyCode', '==', facultyCode),
            orderBy('date', 'desc'),
            firestoreLimit(limitCount)
        )
        const snapshot = await getDocs(q)
        return snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
        })) as AttendanceRecord[]
    } catch (error) {
        console.error('Error getting staff attendance history:', error)
        return []
    }
}

/** Export attendance report */
export async function exportAttendanceReport(
    facultyCode: string,
    subjectCode: string,
    startDate: Date,
    endDate: Date
) {
    try {
        const records = await getAttendanceByClass(
            facultyCode,
            subjectCode,
            startDate,
            endDate
        )
        return { success: true, data: records }
    } catch (error: any) {
        console.error('Error exporting attendance report:', error)
        return { success: false, error: error.message }
    }
}

/** Check if attendance exists for a class on a date */
export async function checkAttendanceExists(
    facultyCode: string,
    subjectCode: string,
    date: Date
): Promise<boolean> {
    try {
        const dayStart = new Date(date)
        dayStart.setHours(0, 0, 0, 0)
        const dayEnd = new Date(date)
        dayEnd.setHours(23, 59, 59, 999)

        const q = query(
            collection(db, 'attendance'),
            where('facultyCode', '==', facultyCode),
            where('subjectCode', '==', subjectCode),
            where('date', '>=', Timestamp.fromDate(dayStart)),
            where('date', '<=', Timestamp.fromDate(dayEnd))
        )
        const snapshot = await getDocs(q)
        return !snapshot.empty
    } catch (error) {
        console.error('Error checking attendance exists:', error)
        return false
    }
}
