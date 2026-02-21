/**
 * Realtime Service - Firebase Firestore Re-exports
 * This file provides backward compatibility for components that import from realtimeService.
 * All functions now delegate to firebaseService.ts.
 */

export {
    // Complaints
    submitComplaint,
    getStudentComplaints,
    getAllComplaints,
    updateComplaint,
    subscribeToComplaints,
    subscribeToAllComplaints,

    // Events
    getEvents,
    enrollInEvent,
    getStudentEnrollments,
    cancelEventEnrollment,
    subscribeToEvents,
    subscribeToStudentEnrollments,

    // Bonafide
    submitBonafideRequest,
    getBonafideRequests,
    processBonafideRequest,
    subscribeToBonafideRequests,

    // Notes
    getAcademicNotes,
    uploadNote,
    deleteNote,
    subscribeToNotes,

    // Fees
    getStudentFees,
    recordPayment,
    updateStudentFees,
    subscribeToStudentFees,

    // Study Rooms
    getStudyRooms,

    // Attendance
    getStudentAttendance,
} from './firebaseService'
