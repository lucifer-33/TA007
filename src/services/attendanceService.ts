import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  Timestamp,
  orderBy,
  limit,
  setDoc,
} from "firebase/firestore"
import { db } from "../config/firebase"

// ===== INTERFACES =====

export interface StudentAttendance {
  studentId: string
  studentName: string
  status: "present" | "absent" | "late"
  markedAt: Timestamp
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
  date: Timestamp
  students: StudentAttendance[]
  totalPresent: number
  totalAbsent: number
  totalLate: number
  totalStudents: number
  markedAt: Timestamp
  notes?: string
  createdAt?: Timestamp
  updatedAt?: Timestamp
}

export interface AttendanceAnalytics {
  id?: string
  studentId: string
  studentName: string
  subjectCode: string
  semester: number
  totalClasses: number
  classesAttended: number
  classesAbsent: number
  classesLate: number
  attendancePercentage: number
  lastUpdated: Timestamp
}

// ===== COLLECTIONS =====
const ATTENDANCE_COLLECTION = "attendance"
const ATTENDANCE_ANALYTICS_COLLECTION = "attendance_analytics"

// ===== ATTENDANCE OPERATIONS =====

/**
 * Mark attendance for a class
 */
export const markAttendance = async (attendanceData: Omit<AttendanceRecord, "id" | "createdAt" | "updatedAt">) => {
  try {
    // Calculate totals
    const totalPresent = attendanceData.students.filter((s) => s.status === "present").length
    const totalAbsent = attendanceData.students.filter((s) => s.status === "absent").length
    const totalLate = attendanceData.students.filter((s) => s.status === "late").length

    const record: Omit<AttendanceRecord, "id"> = {
      ...attendanceData,
      totalPresent,
      totalAbsent,
      totalLate,
      markedAt: Timestamp.now(),
      createdAt: Timestamp.now(),
    }

    const docRef = await addDoc(collection(db, ATTENDANCE_COLLECTION), record)

    // Update analytics for each student
    await updateAttendanceAnalytics(attendanceData.students, attendanceData.subjectCode, attendanceData.semester)

    return docRef.id
  } catch (error) {
    console.error("Error marking attendance:", error)
    throw error
  }
}

/**
 * Update existing attendance record
 */
export const updateAttendanceRecord = async (attendanceId: string, updates: Partial<AttendanceRecord>) => {
  try {
    // Recalculate totals if students array is updated
    if (updates.students) {
      updates.totalPresent = updates.students.filter((s) => s.status === "present").length
      updates.totalAbsent = updates.students.filter((s) => s.status === "absent").length
      updates.totalLate = updates.students.filter((s) => s.status === "late").length
    }

    const docRef = doc(db, ATTENDANCE_COLLECTION, attendanceId)
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    })

    // Update analytics if students data changed
    if (updates.students && updates.subjectCode && updates.semester) {
      await updateAttendanceAnalytics(updates.students, updates.subjectCode, updates.semester)
    }
  } catch (error) {
    console.error("Error updating attendance:", error)
    throw error
  }
}

/**
 * Get attendance records for a specific class/subject by faculty
 */
export const getAttendanceByClass = async (
  facultyCode: string,
  subjectCode: string,
  startDate?: Date,
  endDate?: Date
) => {
  try {
    let q = query(
      collection(db, ATTENDANCE_COLLECTION),
      where("facultyCode", "==", facultyCode),
      where("subjectCode", "==", subjectCode),
      orderBy("date", "desc")
    )

    const querySnapshot = await getDocs(q)
    const records: AttendanceRecord[] = []
    querySnapshot.forEach((doc) => {
      records.push({ id: doc.id, ...doc.data() } as AttendanceRecord)
    })

    // Filter by date range if provided
    if (startDate && endDate) {
      return records.filter((r) => {
        const recordDate = r.date.toDate()
        return recordDate >= startDate && recordDate <= endDate
      })
    }

    return records
  } catch (error) {
    console.error("Error getting attendance by class:", error)
    return []
  }
}

/**
 * Get all attendance records for a student
 */
export const getStudentAttendance = async (studentId: string, semester?: number) => {
  try {
    let q = query(collection(db, ATTENDANCE_COLLECTION), orderBy("date", "desc"))

    const querySnapshot = await getDocs(q)
    const records: AttendanceRecord[] = []

    querySnapshot.forEach((doc) => {
      const data = doc.data() as AttendanceRecord
      // Filter records where this student is included
      const hasStudent = data.students.some((s) => s.studentId === studentId)
      if (hasStudent && (!semester || data.semester === semester)) {
        records.push({ id: doc.id, ...data })
      }
    })

    return records
  } catch (error) {
    console.error("Error getting student attendance:", error)
    return []
  }
}

/**
 * Get attendance analytics for a student
 */
export const getStudentAttendanceAnalytics = async (studentId: string, semester?: number) => {
  try {
    let q = query(collection(db, ATTENDANCE_ANALYTICS_COLLECTION), where("studentId", "==", studentId))

    const querySnapshot = await getDocs(q)
    const analytics: AttendanceAnalytics[] = []

    querySnapshot.forEach((doc) => {
      const data = doc.data() as AttendanceAnalytics
      if (!semester || data.semester === semester) {
        analytics.push({ id: doc.id, ...data })
      }
    })

    return analytics
  } catch (error) {
    console.error("Error getting student analytics:", error)
    return []
  }
}

/**
 * Get attendance history for staff member
 */
export const getStaffAttendanceHistory = async (facultyCode: string, limitCount: number = 50) => {
  try {
    const q = query(
      collection(db, ATTENDANCE_COLLECTION),
      where("facultyCode", "==", facultyCode),
      orderBy("date", "desc"),
      limit(limitCount)
    )

    const querySnapshot = await getDocs(q)
    const records: AttendanceRecord[] = []
    querySnapshot.forEach((doc) => {
      records.push({ id: doc.id, ...doc.data() } as AttendanceRecord)
    })

    return records
  } catch (error) {
    console.error("Error getting staff attendance history:", error)
    return []
  }
}

/**
 * Update attendance analytics for students
 */
const updateAttendanceAnalytics = async (students: StudentAttendance[], subjectCode: string, semester: number) => {
  try {
    for (const student of students) {
      const analyticsId = `${student.studentId}_${subjectCode}_${semester}`
      const analyticsRef = doc(db, ATTENDANCE_ANALYTICS_COLLECTION, analyticsId)

      // Get existing analytics
      const analyticsDoc = await getDocs(
        query(
          collection(db, ATTENDANCE_ANALYTICS_COLLECTION),
          where("studentId", "==", student.studentId),
          where("subjectCode", "==", subjectCode),
          where("semester", "==", semester)
        )
      )

      let currentAnalytics: Partial<AttendanceAnalytics> = {
        studentId: student.studentId,
        studentName: student.studentName,
        subjectCode,
        semester,
        totalClasses: 0,
        classesAttended: 0,
        classesAbsent: 0,
        classesLate: 0,
        attendancePercentage: 0,
      }

      if (!analyticsDoc.empty) {
        const existingData = analyticsDoc.docs[0].data() as AttendanceAnalytics
        currentAnalytics = { ...existingData }
      }

      // Update counts
      currentAnalytics.totalClasses = (currentAnalytics.totalClasses || 0) + 1

      if (student.status === "present") {
        currentAnalytics.classesAttended = (currentAnalytics.classesAttended || 0) + 1
      } else if (student.status === "absent") {
        currentAnalytics.classesAbsent = (currentAnalytics.classesAbsent || 0) + 1
      } else if (student.status === "late") {
        currentAnalytics.classesLate = (currentAnalytics.classesLate || 0) + 1
        currentAnalytics.classesAttended = (currentAnalytics.classesAttended || 0) + 1 // Late counts as attended
      }

      // Calculate percentage (late counts as attended)
      const attended = (currentAnalytics.classesAttended || 0)
      const total = currentAnalytics.totalClasses || 1
      currentAnalytics.attendancePercentage = Math.round((attended / total) * 100)
      currentAnalytics.lastUpdated = Timestamp.now()

      // Save or update
      await setDoc(analyticsRef, currentAnalytics)
    }
  } catch (error) {
    console.error("Error updating attendance analytics:", error)
  }
}

/**
 * Get attendance for a specific date
 */
export const getAttendanceByDate = async (facultyCode: string, date: Date) => {
  try {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    const q = query(
      collection(db, ATTENDANCE_COLLECTION),
      where("facultyCode", "==", facultyCode),
      where("date", ">=", Timestamp.fromDate(startOfDay)),
      where("date", "<=", Timestamp.fromDate(endOfDay))
    )

    const querySnapshot = await getDocs(q)
    const records: AttendanceRecord[] = []
    querySnapshot.forEach((doc) => {
      records.push({ id: doc.id, ...doc.data() } as AttendanceRecord)
    })

    return records
  } catch (error) {
    console.error("Error getting attendance by date:", error)
    return []
  }
}

/**
 * Check if attendance is already marked for a class on a date
 */
export const checkAttendanceExists = async (facultyCode: string, subjectCode: string, date: Date) => {
  try {
    const records = await getAttendanceByDate(facultyCode, date)
    return records.some((r) => r.subjectCode === subjectCode)
  } catch (error) {
    console.error("Error checking attendance existence:", error)
    return false
  }
}

/**
 * Export attendance report (returns data for CSV/PDF generation)
 */
export const exportAttendanceReport = async (
  facultyCode: string,
  subjectCode: string,
  startDate: Date,
  endDate: Date
) => {
  try {
    const records = await getAttendanceByClass(facultyCode, subjectCode, startDate, endDate)

    // Transform data for export
    const report = records.map((record) => ({
      date: record.date.toDate().toLocaleDateString(),
      subject: record.subjectName,
      faculty: record.facultyName,
      totalStudents: record.totalStudents,
      present: record.totalPresent,
      absent: record.totalAbsent,
      late: record.totalLate,
      attendanceRate: `${Math.round((record.totalPresent / record.totalStudents) * 100)}%`,
      notes: record.notes || "",
    }))

    return report
  } catch (error) {
    console.error("Error exporting attendance report:", error)
    return []
  }
}
