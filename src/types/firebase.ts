import { Timestamp } from "firebase/firestore"

// ============================================
// COMPLAINTS
// ============================================
export interface Complaint {
    id?: string
    submittedBy: string // userId or "anonymous"
    studentName?: string | null // null if anonymous
    studentId?: string | null
    department: string
    category: "academic" | "facility" | "administrative" | "other"
    title: string
    description: string
    isAnonymous: boolean
    status: "open" | "in-progress" | "resolved" | "closed"
    priority: "low" | "medium" | "high"
    assignedTo?: string // staff/admin ID
    response?: string
    attachments?: string[] // URLs
    submittedAt: Timestamp
    updatedAt: Timestamp
    resolvedAt?: Timestamp
}

// ============================================
// NOTES / ACADEMIC RESOURCES
// ============================================
export interface Note {
    id?: string
    title: string
    description: string
    uploadedBy: string // faculty ID
    uploadedByName: string
    subjectCode: string
    subjectName: string
    semester: number
    department: string
    fileUrl: string
    fileType: "pdf" | "ppt" | "doc" | "pptx" | "docx"
    fileSize: number // bytes
    downloads: number
    views: number
    approvalStatus: "pending" | "approved" | "rejected"
    uploadedAt: Timestamp
    approvedBy?: string // admin ID
    approvedAt?: Timestamp
    tags?: string[]
}

// ============================================
// BONAFIDE REQUESTS
// ============================================
export interface BonafideRequest {
    id?: string
    studentId: string
    studentName: string
    department: string
    semester: number
    rollNumber: string
    purpose: "bank-loan" | "scholarship" | "visa" | "passport" | "exam" | "other"
    purposeDetails: string
    status: "pending" | "approved" | "rejected"
    requestedAt: Timestamp
    processedAt?: Timestamp
    processedBy?: string // admin ID
    documentUrl?: string // generated PDF URL
    remarks?: string
}

// ============================================
// EVENTS
// ============================================
export interface Event {
    id?: string
    title: string
    description: string
    type: "exam" | "seminar" | "workshop" | "competition" | "cultural" | "sports" | "holiday"
    date: Timestamp
    startTime: string
    endTime: string
    venue: string
    organizer: string
    department?: string | null // null = all departments
    semester?: number | null // null = all semesters
    capacity?: number | null // null = unlimited
    registered: number
    isPublic: boolean
    requiresRegistration: boolean
    registrationDeadline?: Timestamp
    createdBy: string
    createdAt: Timestamp
    imageUrl?: string
    contactEmail?: string
    contactPhone?: string
}

// ============================================
// EVENT ENROLLMENTS
// ============================================
export interface EventEnrollment {
    id?: string
    eventId: string
    studentId: string
    studentName: string
    department: string
    semester: number
    email: string
    phone?: string
    status: "enrolled" | "waitlist" | "cancelled" | "attended"
    enrolledAt: Timestamp
    cancelledAt?: Timestamp
    cancellationReason?: string
}

// ============================================
// FEES
// ============================================
export interface Fee {
    id?: string // ${studentId}_${semester}
    studentId: string
    studentName: string
    department: string
    semester: number
    academicYear: string // "2024-25"
    totalFee: number
    paidAmount: number
    remainingAmount: number
    dueDate: Timestamp
    status: "paid" | "partial" | "pending" | "overdue"
    feeBreakdown: {
        tuition: number
        library: number
        lab: number
        exam: number
        other?: number
    }
    lastUpdated: Timestamp
}

// ============================================
// PAYMENTS
// ============================================
export interface Payment {
    id?: string
    studentId: string
    feeId: string
    amount: number
    method: "cash" | "online" | "card" | "upi" | "bank-transfer"
    transactionId?: string
    receiptNumber: string
    receiptUrl?: string
    paidAt: Timestamp
    processedBy: string // admin/cashier ID
    remarks?: string
}

// ============================================
// RESULTS
// ============================================
export interface Result {
    id?: string
    studentId: string
    subjectCode: string
    subjectName: string
    semester: number
    department: string
    examType: "mid-term" | "end-term" | "internal" | "assignment"
    marks: number
    maxMarks: number
    percentage: number
    grade: string // A+, A, B+, B, etc.
    credits: number
    publishedAt: Timestamp
    publishedBy: string // faculty ID
    remarks?: string
}

// ============================================
// NOTICES
// ============================================
export interface Notice {
    id?: string
    title: string
    content: string
    type: "general" | "urgent" | "academic" | "exam" | "holiday"
    targetAudience: "all" | "students" | "staff" | "specific-dept"
    department?: string | null
    semester?: number | null
    attachments?: string[] // URLs
    postedBy: string
    postedByName: string
    postedAt: Timestamp
    expiresAt?: Timestamp
    isPinned: boolean
    views: number
}

// ============================================
// USER (for profile management)
// ============================================
export interface User {
    id?: string // same as collegeId
    collegeId: string
    name: string
    email: string
    phone?: string
    role: "student" | "staff" | "admin"
    department: string
    semester?: number // for students
    rollNumber?: string // for students
    designation?: string // for staff
    photoUrl?: string
    createdAt: Timestamp
    lastLogin?: Timestamp
}

// ============================================
// ANALYTICS (per student)
// ============================================
export interface StudentAnalytics {
    id?: string
    studentId: string
    semester: number

    // Attendance
    attendancePercentage: number
    classesAttended: number
    totalClasses: number

    // Academic
    cgpa: number
    sgpa: number
    totalCredits: number

    // Fees
    feeStatus: "paid" | "partial" | "pending" | "overdue"

    // Engagement
    eventsAttended: number
    complaintsRaised: number
    complaintsResolved: number

    lastUpdated: Timestamp
}

// ============================================
// HELPER TYPES
// ============================================
export type ComplaintStatus = Complaint["status"]
export type EventType = Event["type"]
export type NoticeType = Notice["type"]
export type FeeStatus = Fee["status"]
export type PaymentMethod = Payment["method"]
