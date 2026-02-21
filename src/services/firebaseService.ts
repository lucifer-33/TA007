/**
 * Firebase Service - Unified Firestore CRUD Operations
 * Replaces supabaseService.ts with Firebase/Firestore implementations
 */

import { db } from './firebaseConfig'
import {
    collection,
    doc,
    addDoc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    serverTimestamp,
    Timestamp,
    increment,
} from 'firebase/firestore'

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
    try {
        const docRef = await addDoc(collection(db, 'complaints'), {
            studentId: complaint.studentId,
            studentName: complaint.studentName || null,
            submittedBy: complaint.submittedBy || complaint.studentId,
            category: complaint.category,
            department: complaint.department,
            title: complaint.title,
            description: complaint.description,
            isAnonymous: complaint.isAnonymous,
            priority: complaint.priority || 'medium',
            status: complaint.status || 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        })
        return { data: { id: docRef.id }, error: null }
    } catch (error) {
        console.error('Error submitting complaint:', error)
        return { data: null, error }
    }
}

export async function getStudentComplaints(studentId: string) {
    try {
        const q = query(
            collection(db, 'complaints'),
            where('studentId', '==', studentId),
            orderBy('createdAt', 'desc')
        )
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting student complaints:', error)
        return { data: [], error }
    }
}

export async function getAllComplaints(staffDepartment?: string) {
    try {
        let q
        if (staffDepartment) {
            q = query(
                collection(db, 'complaints'),
                where('department', '==', staffDepartment),
                orderBy('createdAt', 'desc')
            )
        } else {
            q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'))
        }
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting all complaints:', error)
        return { data: [], error }
    }
}

export async function updateComplaint(complaintId: string, updates: any) {
    try {
        await updateDoc(doc(db, 'complaints', complaintId), {
            ...updates,
            updatedAt: serverTimestamp(),
        })
        return { data: { id: complaintId }, error: null }
    } catch (error) {
        console.error('Error updating complaint:', error)
        return { data: null, error }
    }
}

// ========================================
// EVENTS
// ========================================

export async function getEvents(filters?: { category?: string; isActive?: boolean }) {
    try {
        let q = query(collection(db, 'events'), orderBy('date', 'asc'))
        const snapshot = await getDocs(q)
        let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

        if (filters?.category) {
            data = data.filter((e: any) => e.category === filters.category || e.type === filters.category)
        }
        return { data, error: null }
    } catch (error) {
        console.error('Error getting events:', error)
        return { data: [], error }
    }
}

export async function enrollInEvent(enrollment: {
    eventId: string;
    studentId: string;
    studentName: string;
    department: string;
    semester: number;
    email: string;
}) {
    try {
        const docRef = await addDoc(collection(db, 'event_enrollments'), {
            eventId: enrollment.eventId,
            studentId: enrollment.studentId,
            studentName: enrollment.studentName,
            department: enrollment.department,
            semester: enrollment.semester,
            email: enrollment.email,
            status: 'enrolled',
            enrollmentDate: serverTimestamp(),
        })

        // Increment registered count on event
        try {
            await updateDoc(doc(db, 'events', enrollment.eventId), {
                registered: increment(1)
            })
        } catch (_) { /* event doc might not have registered field */ }

        return { data: { id: docRef.id }, error: null }
    } catch (error) {
        console.error('Error enrolling in event:', error)
        return { data: null, error }
    }
}

export async function getStudentEnrollments(studentId: string) {
    try {
        const q = query(
            collection(db, 'event_enrollments'),
            where('studentId', '==', studentId)
        )
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting enrollments:', error)
        return { data: [], error }
    }
}

export async function cancelEventEnrollment(eventId: string, studentId: string) {
    try {
        const q = query(
            collection(db, 'event_enrollments'),
            where('eventId', '==', eventId),
            where('studentId', '==', studentId)
        )
        const snapshot = await getDocs(q)
        for (const docSnap of snapshot.docs) {
            await deleteDoc(doc(db, 'event_enrollments', docSnap.id))
        }

        // Decrement registered count on event
        try {
            await updateDoc(doc(db, 'events', eventId), {
                registered: increment(-1)
            })
        } catch (_) { /* ignore */ }

        return { data: null, error: null }
    } catch (error) {
        console.error('Error cancelling enrollment:', error)
        return { data: null, error }
    }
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
    try {
        const docRef = await addDoc(collection(db, 'bonafide_requests'), {
            studentId: request.studentId,
            studentName: request.studentName,
            department: request.department,
            semester: request.semester,
            rollNumber: request.rollNumber,
            purpose: request.purpose,
            purposeDetails: request.purposeDetails || '',
            status: 'pending',
            requestedAt: serverTimestamp(),
        })
        return { data: { id: docRef.id }, error: null }
    } catch (error) {
        console.error('Error submitting bonafide request:', error)
        return { data: null, error }
    }
}

export async function getBonafideRequests(filters?: { studentId?: string; status?: string }) {
    try {
        let q
        if (filters?.studentId) {
            q = query(
                collection(db, 'bonafide_requests'),
                where('studentId', '==', filters.studentId),
                orderBy('requestedAt', 'desc')
            )
        } else {
            q = query(collection(db, 'bonafide_requests'), orderBy('requestedAt', 'desc'))
        }
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting bonafide requests:', error)
        return { data: [], error }
    }
}

export async function processBonafideRequest(requestId: string, adminId: string, status: string, certUrl?: string) {
    try {
        await updateDoc(doc(db, 'bonafide_requests', requestId), {
            status,
            processedBy: adminId,
            processedAt: serverTimestamp(),
            ...(certUrl && { certificateUrl: certUrl }),
        })
        return { success: true }
    } catch (error) {
        console.error('Error processing bonafide request:', error)
        return { success: false, error }
    }
}

// ========================================
// ACADEMIC NOTES
// ========================================

export async function getAcademicNotes(filters: { department: string; semester: number }) {
    try {
        const q = query(
            collection(db, 'notes'),
            orderBy('uploadedAt', 'desc')
        )
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting academic notes:', error)
        return { data: [], error }
    }
}

export async function uploadNote(note: any) {
    try {
        const docRef = await addDoc(collection(db, 'notes'), {
            ...note,
            uploadedAt: serverTimestamp(),
            views: 0,
            downloads: 0,
        })
        return { data: { id: docRef.id }, error: null }
    } catch (error) {
        console.error('Error uploading note:', error)
        return { data: null, error }
    }
}

export async function deleteNote(noteId: string) {
    try {
        await deleteDoc(doc(db, 'notes', noteId))
        return { data: null, error: null }
    } catch (error) {
        console.error('Error deleting note:', error)
        return { data: null, error }
    }
}

// ========================================
// FEES
// ========================================

export async function getStudentFees(studentId: string) {
    try {
        const q = query(
            collection(db, 'fees'),
            where('studentId', '==', studentId),
            orderBy('createdAt', 'desc')
        )
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting student fees:', error)
        return { data: [], error }
    }
}

export async function recordPayment(payment: {
    feeId: string;
    amount: number;
    method: string;
    transactionId: string;
    receiptNumber: string;
    processedBy: string;
    studentId?: string;
}) {
    try {
        // Update fee record
        await updateDoc(doc(db, 'fees', payment.feeId), {
            paidAmount: increment(payment.amount),
            status: 'paid',
            lastPaymentDate: serverTimestamp(),
        })

        // Add payment record
        await addDoc(collection(db, 'payment_history'), {
            feeId: payment.feeId,
            amount: payment.amount,
            paymentMethod: payment.method,
            transactionId: payment.transactionId,
            receiptNumber: payment.receiptNumber,
            processedBy: payment.processedBy,
            paidAt: serverTimestamp(),
        })

        return {
            success: true,
            data: {
                transactionId: payment.transactionId,
                receiptNumber: payment.receiptNumber,
                amount: payment.amount,
            }
        }
    } catch (error) {
        console.error('Error recording payment:', error)
        return { success: false, error }
    }
}

// ========================================
// STUDY ROOMS
// ========================================

export async function getStudyRooms() {
    try {
        const q = query(collection(db, 'study_rooms'), orderBy('name', 'asc'))
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting study rooms:', error)
        return { data: [], error }
    }
}

// ========================================
// ATTENDANCE
// ========================================

export async function getStudentAttendance(studentId: string) {
    try {
        const q = query(
            collection(db, 'attendance'),
            where('studentId', '==', studentId),
            orderBy('date', 'desc')
        )
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { data, error: null }
    } catch (error) {
        console.error('Error getting attendance:', error)
        return { data: [], error }
    }
}

// ========================================
// UPDATE STUDENT FEES (Staff use)
// ========================================

export async function updateStudentFees(feeRecords: Array<{
    studentId: string;
    studentName?: string;
    semester: number;
    totalFee: number;
    paidAmount: number;
    dueDate: string;
    status?: string;
}>) {
    try {
        const results = []
        for (const fee of feeRecords) {
            const feeId = `FEE_${fee.studentId}_S${fee.semester}`
            await setDoc(doc(db, 'fees', feeId), {
                studentId: fee.studentId,
                studentName: fee.studentName || '',
                semester: fee.semester,
                totalFee: fee.totalFee,
                paidAmount: fee.paidAmount,
                dueDate: fee.dueDate,
                status: fee.status || (fee.paidAmount >= fee.totalFee ? 'paid' : 'pending'),
                updatedAt: serverTimestamp(),
                createdAt: serverTimestamp(),
            }, { merge: true })
            results.push({ id: feeId, studentId: fee.studentId })
        }
        return { success: true, data: results, error: null }
    } catch (error) {
        console.error('Error updating student fees:', error)
        return { success: false, data: null, error }
    }
}

// ========================================
// REAL-TIME LISTENERS (onSnapshot)
// ========================================

export function subscribeToComplaints(studentId: string, callback: (data: any[]) => void) {
    const q = query(
        collection(db, 'complaints'),
        where('studentId', '==', studentId),
        orderBy('createdAt', 'desc')
    )
    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(data)
    })
}

export function subscribeToAllComplaints(callback: (data: any[]) => void, department?: string) {
    let q
    if (department) {
        q = query(
            collection(db, 'complaints'),
            where('department', '==', department),
            orderBy('createdAt', 'desc')
        )
    } else {
        q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'))
    }
    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(data)
    })
}

export function subscribeToEvents(callback: (data: any[]) => void) {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'))
    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(data)
    })
}

export function subscribeToStudentEnrollments(studentId: string, callback: (data: any[]) => void) {
    const q = query(
        collection(db, 'event_enrollments'),
        where('studentId', '==', studentId)
    )
    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(data)
    })
}

export function subscribeToNotes(callback: (data: any[]) => void) {
    const q = query(collection(db, 'notes'), orderBy('uploadedAt', 'desc'))
    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(data)
    })
}

export function subscribeToBonafideRequests(studentId: string, callback: (data: any[]) => void) {
    const q = query(
        collection(db, 'bonafide_requests'),
        where('studentId', '==', studentId),
        orderBy('requestedAt', 'desc')
    )
    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(data)
    })
}

export function subscribeToStudentFees(studentId: string, callback: (data: any[]) => void) {
    const q = query(
        collection(db, 'fees'),
        where('studentId', '==', studentId)
    )
    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(data)
    })
}
