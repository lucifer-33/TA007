import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    getDoc,
    getDocs,
    query,
    where,
    orderBy,
    Timestamp,
    increment,
    writeBatch,
} from "firebase/firestore"
import { db } from "../config/firebase"
import type {
    Complaint,
    Note,
    Event,
    EventEnrollment,
    Fee,
    Payment,
    Result,
    Notice,
    BonafideRequest,
} from "../types/firebase"

// ============================================
// COLLECTION NAMES
// ============================================
export const COLLECTIONS = {
    COMPLAINTS: "complaints",
    NOTES: "notes",
    EVENTS: "events",
    EVENT_ENROLLMENTS: "event_enrollments",
    FEES: "fees",
    PAYMENTS: "payments",
    RESULTS: "results",
    NOTICES: "notices",
    BONAFIDE_REQUESTS: "bonafide_requests",
    USERS: "users",
    ATTENDANCE: "attendance",
    ATTENDANCE_ANALYTICS: "attendance_analytics",
} as const

// ============================================
// COMPLAINTS SERVICE
// ============================================

export async function submitComplaint(complaint: Omit<Complaint, "id" | "submittedAt" | "updatedAt">) {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.COMPLAINTS), {
            ...complaint,
            submittedAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
        })
        return docRef.id
    } catch (error) {
        console.error("Error submitting complaint:", error)
        throw error
    }
}

export async function updateComplaint(id: string, updates: Partial<Complaint>) {
    try {
        await updateDoc(doc(db, COLLECTIONS.COMPLAINTS, id), {
            ...updates,
            updatedAt: Timestamp.now(),
        })
    } catch (error) {
        console.error("Error updating complaint:", error)
        throw error
    }
}

export async function deleteComplaint(id: string) {
    try {
        await deleteDoc(doc(db, COLLECTIONS.COMPLAINTS, id))
    } catch (error) {
        console.error("Error deleting complaint:", error)
        throw error
    }
}

// ============================================
// NOTES SERVICE
// ============================================

export async function uploadNote(note: Omit<Note, "id" | "uploadedAt" | "downloads" | "views">) {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.NOTES), {
            ...note,
            uploadedAt: Timestamp.now(),
            downloads: 0,
            views: 0,
        })
        return docRef.id
    } catch (error) {
        console.error("Error uploading note:", error)
        throw error
    }
}

export async function approveNote(noteId: string, adminId: string, status: "approved" | "rejected") {
    try {
        await updateDoc(doc(db, COLLECTIONS.NOTES, noteId), {
            approvalStatus: status,
            approvedBy: adminId,
            approvedAt: Timestamp.now(),
        })
    } catch (error) {
        console.error("Error approving note:", error)
        throw error
    }
}

export async function incrementNoteDownloads(noteId: string) {
    try {
        await updateDoc(doc(db, COLLECTIONS.NOTES, noteId), {
            downloads: increment(1),
        })
    } catch (error) {
        console.error("Error incrementing downloads:", error)
    }
}

export async function incrementNoteViews(noteId: string) {
    try {
        await updateDoc(doc(db, COLLECTIONS.NOTES, noteId), {
            views: increment(1),
        })
    } catch (error) {
        console.error("Error incrementing views:", error)
    }
}

export async function deleteNote(noteId: string) {
    try {
        await deleteDoc(doc(db, COLLECTIONS.NOTES, noteId))
    } catch (error) {
        console.error("Error deleting note:", error)
        throw error
    }
}

// ============================================
// EVENTS SERVICE
// ============================================

export async function createEvent(event: Omit<Event, "id" | "createdAt" | "registered">) {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.EVENTS), {
            ...event,
            createdAt: Timestamp.now(),
            registered: 0,
        })
        return docRef.id
    } catch (error) {
        console.error("Error creating event:", error)
        throw error
    }
}

export async function updateEvent(eventId: string, updates: Partial<Event>) {
    try {
        await updateDoc(doc(db, COLLECTIONS.EVENTS, eventId), updates)
    } catch (error) {
        console.error("Error updating event:", error)
        throw error
    }
}

export async function enrollInEvent(enrollment: Omit<EventEnrollment, "id" | "enrolledAt">) {
    try {
        const batch = writeBatch(db)

        // Add enrollment
        const enrollmentRef = doc(collection(db, COLLECTIONS.EVENT_ENROLLMENTS))
        batch.set(enrollmentRef, {
            ...enrollment,
            enrolledAt: Timestamp.now(),
        })

        // Increment event registered count
        const eventRef = doc(db, COLLECTIONS.EVENTS, enrollment.eventId)
        batch.update(eventRef, {
            registered: increment(1),
        })

        await batch.commit()
        return enrollmentRef.id
    } catch (error) {
        console.error("Error enrolling in event:", error)
        throw error
    }
}

export async function cancelEventEnrollment(enrollmentId: string, eventId: string, reason?: string) {
    try {
        const batch = writeBatch(db)

        // Update enrollment status
        const enrollmentRef = doc(db, COLLECTIONS.EVENT_ENROLLMENTS, enrollmentId)
        batch.update(enrollmentRef, {
            status: "cancelled",
            cancelledAt: Timestamp.now(),
            cancellationReason: reason || "",
        })

        // Decrement event registered count
        const eventRef = doc(db, COLLECTIONS.EVENTS, eventId)
        batch.update(eventRef, {
            registered: increment(-1),
        })

        await batch.commit()
    } catch (error) {
        console.error("Error cancelling enrollment:", error)
        throw error
    }
}

// ============================================
// BONAFIDE SERVICE
// ============================================

export async function submitBonafideRequest(request: Omit<BonafideRequest, "id" | "requestedAt" | "status">) {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.BONAFIDE_REQUESTS), {
            ...request,
            status: "pending",
            requestedAt: Timestamp.now(),
        })
        return docRef.id
    } catch (error) {
        console.error("Error submitting bonafide request:", error)
        throw error
    }
}

export async function processBonafideRequest(
    requestId: string,
    adminId: string,
    status: "approved" | "rejected",
    documentUrl?: string,
    remarks?: string
) {
    try {
        await updateDoc(doc(db, COLLECTIONS.BONAFIDE_REQUESTS, requestId), {
            status,
            processedAt: Timestamp.now(),
            processedBy: adminId,
            documentUrl: documentUrl || null,
            remarks: remarks || "",
        })
    } catch (error) {
        console.error("Error processing bonafide request:", error)
        throw error
    }
}

// ============================================
// FEE SERVICE
// ============================================

export async function createFeeRecord(fee: Omit<Fee, "id" | "lastUpdated">) {
    try {
        const feeId = `${fee.studentId}_${fee.semester}`
        await updateDoc(doc(db, COLLECTIONS.FEES, feeId), {
            ...fee,
            lastUpdated: Timestamp.now(),
        })
        return feeId
    } catch (error) {
        // Document doesn't exist, create it
        const feeId = `${fee.studentId}_${fee.semester}`
        await addDoc(collection(db, COLLECTIONS.FEES), {
            ...fee,
            id: feeId,
            lastUpdated: Timestamp.now(),
        })
        return feeId
    }
}

export async function recordPayment(payment: Omit<Payment, "id" | "paidAt">) {
    try {
        const batch = writeBatch(db)

        // Add payment record
        const paymentRef = doc(collection(db, COLLECTIONS.PAYMENTS))
        batch.set(paymentRef, {
            ...payment,
            paidAt: Timestamp.now(),
        })

        // Update fee record
        const feeRef = doc(db, COLLECTIONS.FEES, payment.feeId)
        batch.update(feeRef, {
            paidAmount: increment(payment.amount),
            remainingAmount: increment(-payment.amount),
            lastUpdated: Timestamp.now(),
        })

        await batch.commit()
        return paymentRef.id
    } catch (error) {
        console.error("Error recording payment:", error)
        throw error
    }
}

// ============================================
// RESULTS SERVICE
// ============================================

export async function publishResult(result: Omit<Result, "id" | "publishedAt" | "percentage">) {
    try {
        const percentage = (result.marks / result.maxMarks) * 100

        const docRef = await addDoc(collection(db, COLLECTIONS.RESULTS), {
            ...result,
            percentage,
            publishedAt: Timestamp.now(),
        })
        return docRef.id
    } catch (error) {
        console.error("Error publishing result:", error)
        throw error
    }
}

export async function updateResult(resultId: string, updates: Partial<Result>) {
    try {
        // Recalculate percentage if marks changed
        if (updates.marks !== undefined || updates.maxMarks !== undefined) {
            const resultDoc = await getDoc(doc(db, COLLECTIONS.RESULTS, resultId))
            const currentData = resultDoc.data()
            const marks = updates.marks ?? currentData?.marks ?? 0
            const maxMarks = updates.maxMarks ?? currentData?.maxMarks ?? 100
            updates.percentage = (marks / maxMarks) * 100
        }

        await updateDoc(doc(db, COLLECTIONS.RESULTS, resultId), updates)
    } catch (error) {
        console.error("Error updating result:", error)
        throw error
    }
}

// ============================================
// NOTICES SERVICE
// ============================================

export async function postNotice(notice: Omit<Notice, "id" | "postedAt" | "views" | "isPinned">) {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.NOTICES), {
            ...notice,
            postedAt: Timestamp.now(),
            views: 0,
            isPinned: false,
        })
        return docRef.id
    } catch (error) {
        console.error("Error posting notice:", error)
        throw error
    }
}

export async function toggleNoticePin(noticeId: string, isPinned: boolean) {
    try {
        await updateDoc(doc(db, COLLECTIONS.NOTICES, noticeId), {
            isPinned,
        })
    } catch (error) {
        console.error("Error toggling notice pin:", error)
        throw error
    }
}

export async function incrementNoticeViews(noticeId: string) {
    try {
        await updateDoc(doc(db, COLLECTIONS.NOTICES, noticeId), {
            views: increment(1),
        })
    } catch (error) {
        console.error("Error incrementing notice views:", error)
    }
}

export async function deleteNotice(noticeId: string) {
    try {
        await deleteDoc(doc(db, COLLECTIONS.NOTICES, noticeId))
    } catch (error) {
        console.error("Error deleting notice:", error)
        throw error
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export async function checkDocumentExists(collectionName: string, docId: string): Promise<boolean> {
    try {
        const docSnap = await getDoc(doc(db, collectionName, docId))
        return docSnap.exists()
    } catch (error) {
        console.error("Error checking document existence:", error)
        return false
    }
}
