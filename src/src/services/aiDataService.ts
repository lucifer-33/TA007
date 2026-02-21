/**
 * AI Data Service
 * Provides AI assistant with access to user data across all app features
 */

import { studentDatabase, notesDatabase, examResultsDatabase, feeDatabase } from '../data/mockDatabase'

export interface UserContext {
    userId: string
    userName: string
    role: 'student' | 'staff' | 'admin'
}

/**
 * Get student attendance information
 */
export const getAttendanceData = (studentId: string) => {
    const student = studentDatabase.find((s) => s.id === studentId)
    if (!student) return null

    return {
        rate: 87, // Could be calculated from actual data
        totalClasses: 120,
        attended: 104,
        target: 75,
    }
}

/**
 * Get today's class schedule
 */
export const getTodaySchedule = (studentId: string) => {
    // Mock data - in real app, this would fetch from database
    return [
        {
            time: '09:00 AM',
            subject: 'Data Structures & Algorithms',
            room: 'Lab 301',
            faculty: 'Prof. Kumar',
            status: 'completed',
        },
        {
            time: '11:30 AM',
            subject: 'Machine Learning Fundamentals',
            room: 'CR 204',
            faculty: 'Dr. Sharma',
            status: 'upcoming',
        },
        {
            time: '02:00 PM',
            subject: 'Web Development Workshop',
            room: 'Lab 105',
            faculty: 'Prof. Patel',
            status: 'upcoming',
        },
    ]
}

/**
 * Get exam results
 */
export const getExamResults = (studentId: string) => {
    return examResultsDatabase.filter((r) => r.studentId === studentId)
}

/**
 * Get fee status
 */
export const getFeeStatus = (studentId: string) => {
    const feeData = feeDatabase.find((f) => f.studentId === studentId)
    if (!feeData) return null

    return {
        totalFee: feeData.totalFee,
        paidAmount: feeData.paidAmount,
        remaining: feeData.totalFee - feeData.paidAmount,
        dueDate: feeData.dueDate,
        status: feeData.status,
    }
}

/**
 * Get available study spaces
 */
export const getStudySpaces = () => {
    return [
        {
            name: 'Library Reading Room A',
            capacity: 30,
            occupied: 18,
            available: true,
            type: 'Silent study',
            availableUntil: '6:00 PM',
        },
        {
            name: 'Discussion Room 301',
            capacity: 8,
            occupied: 0,
            available: true,
            type: 'Group work',
            availableUntil: '4:00 PM',
        },
        {
            name: 'Innovation Lab',
            capacity: 25,
            occupied: 12,
            available: true,
            type: 'Project workspace',
            availableUntil: '7:00 PM',
        },
    ]
}

/**
 * Get recent notices
 */
export const getNotices = () => {
    return [
        {
            title: 'GDG Hackathon Registration Open',
            time: '2h ago',
            priority: 'high',
            category: 'Event',
            content: 'Register for the upcoming GDG Hackathon. Deadline: Jan 20',
        },
        {
            title: 'Library Hours Extended',
            time: '5h ago',
            priority: 'normal',
            category: 'Facility',
            content: 'Library will remain open until 10:00 PM this week for exam preparation',
        },
        {
            title: 'Sports Day Schedule Released',
            time: '1d ago',
            priority: 'low',
            category: 'Sports',
            content: 'Sports Day schedule has been released. Check notice board for details',
        },
    ]
}

/**
 * Get upcoming events
 */
export const getUpcomingEvents = () => {
    return [
        {
            name: 'GDG Tech Talk',
            date: 'Jan 18',
            time: '10:00 AM',
            attendees: 120,
            venue: 'Auditorium',
            enrolled: false,
        },
        {
            name: 'Placement Drive - TCS',
            date: 'Jan 20',
            time: '09:00 AM',
            attendees: 85,
            venue: 'Seminar Hall',
            enrolled: true,
        },
        {
            name: 'Alumni Tech Talk',
            date: 'Jan 21',
            time: '3:00 PM',
            attendees: 150,
            venue: 'Auditorium',
            enrolled: false,
        },
    ]
}

/**
 * Get academic notes
 */
export const getAcademicNotes = () => {
    return notesDatabase
}

/**
 * Generate comprehensive context for AI
 */
export const generateAIContext = (studentId: string, userName: string) => {
    const attendance = getAttendanceData(studentId)
    const schedule = getTodaySchedule(studentId)
    const feeStatus = getFeeStatus(studentId)
    const results = getExamResults(studentId)
    const events = getUpcomingEvents()

    return `
Student Profile:
- Name: ${userName}
- ID: ${studentId}
- Attendance: ${attendance?.rate}% (${attendance?.attended}/${attendance?.totalClasses} classes)

Today's Schedule:
${schedule.map((c) => `- ${c.time}: ${c.subject} (${c.room})`).join('\n')}

Fee Status:
- Total: ₹${feeStatus?.totalFee.toLocaleString()}
- Paid: ₹${feeStatus?.paidAmount.toLocaleString()}
- Remaining: ₹${feeStatus?.remaining.toLocaleString()}
- Due Date: ${feeStatus?.dueDate}
- Status: ${feeStatus?.status}

Enrolled Events:
${events.filter((e) => e.enrolled).map((e) => `- ${e.name} on ${e.date} at ${e.time}`).join('\n') || 'None'}

Available Features:
- View/manage attendance
- Check class schedule
- Access exam results
- Pay fees / check fee status
- Submit complaints
- Apply for bonafide certificate
- Enroll in events
- Access academic notes
- Find study spaces
- View notices
`
}
