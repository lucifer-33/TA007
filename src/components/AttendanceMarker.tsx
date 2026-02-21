"use client"

import { motion, AnimatePresence } from "motion/react"
import { useState, useEffect } from "react"
import { Check, X, Clock, Search, Save, Download, Calendar, Users, TrendingUp } from "lucide-react"
import { Timestamp } from "firebase/firestore"
import {
    markAttendance,
    updateAttendanceRecord,
    checkAttendanceExists,
    type StudentAttendance,
    type AttendanceRecord,
} from "../services/attendanceService"
import { studentDatabase } from "../data/mockDatabase"

interface AttendanceMarkerProps {
    classInfo: {
        id: string
        subjectCode: string
        subjectName: string
        facultyCode: string
        facultyName: string
        semester: number
        department: string
        date: Date
    }
    onClose?: () => void
    existingRecord?: AttendanceRecord
}

export function AttendanceMarker({ classInfo, onClose, existingRecord }: AttendanceMarkerProps) {
    const [students, setStudents] = useState<StudentAttendance[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    const [notes, setNotes] = useState(existingRecord?.notes || "")
    const [isSaving, setIsSaving] = useState(false)
    const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
    const [alreadyMarked, setAlreadyMarked] = useState(false)

    useEffect(() => {
        // Initialize students list
        const initStudents = async () => {
            // Check if attendance already marked
            const exists = await checkAttendanceExists(classInfo.facultyCode, classInfo.subjectCode, classInfo.date)
            setAlreadyMarked(exists && !existingRecord)

            // Filter students by semester and department
            const enrolledStudents = studentDatabase
                .filter((s) => s.semester === classInfo.semester && s.branch === classInfo.department)
                .map((s) => {
                    // Check if student is in existing record
                    const existingStudent = existingRecord?.students.find((es) => es.studentId === s.id)
                    return {
                        studentId: s.id,
                        studentName: s.name,
                        status: existingStudent?.status || ("absent" as const),
                        markedAt: existingStudent?.markedAt || Timestamp.now(),
                        remarks: existingStudent?.remarks || "",
                    }
                })

            setStudents(enrolledStudents)
        }

        initStudents()
    }, [classInfo, existingRecord])

    const filteredStudents = students.filter(
        (s) => s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || s.studentId.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const toggleStatus = (studentId: string, status: "present" | "absent" | "late") => {
        setStudents((prev) =>
            prev.map((s) =>
                s.studentId === studentId
                    ? { ...s, status, markedAt: Timestamp.now() }
                    : s
            )
        )
        setSaveStatus("idle")
    }

    const markAllPresent = () => {
        setStudents((prev) =>
            prev.map((s) => ({ ...s, status: "present" as const, markedAt: Timestamp.now() }))
        )
        setSaveStatus("idle")
    }

    const markAllAbsent = () => {
        setStudents((prev) =>
            prev.map((s) => ({ ...s, status: "absent" as const, markedAt: Timestamp.now() }))
        )
        setSaveStatus("idle")
    }

    const saveAttendance = async () => {
        try {
            setIsSaving(true)
            setSaveStatus("saving")

            const attendanceData: Omit<AttendanceRecord, "id" | "createdAt" | "updatedAt"> = {
                classId: classInfo.id,
                subjectCode: classInfo.subjectCode,
                subjectName: classInfo.subjectName,
                facultyCode: classInfo.facultyCode,
                facultyName: classInfo.facultyName,
                semester: classInfo.semester,
                department: classInfo.department,
                date: Timestamp.fromDate(classInfo.date),
                students,
                totalStudents: students.length,
                totalPresent: students.filter((s) => s.status === "present").length,
                totalAbsent: students.filter((s) => s.status === "absent").length,
                totalLate: students.filter((s) => s.status === "late").length,
                markedAt: Timestamp.now(),
                notes,
            }

            if (existingRecord?.id) {
                await updateAttendanceRecord(existingRecord.id, attendanceData)
            } else {
                await markAttendance(attendanceData)
            }

            setSaveStatus("saved")
            setTimeout(() => {
                if (onClose) onClose()
            }, 1500)
        } catch (error) {
            console.error("Error saving attendance:", error)
            setSaveStatus("error")
        } finally {
            setIsSaving(false)
        }
    }

    const stats = {
        total: students.length,
        present: students.filter((s) => s.status === "present").length,
        absent: students.filter((s) => s.status === "absent").length,
        late: students.filter((s) => s.status === "late").length,
        marked: students.length, // All students are always marked with a status (present/absent/late)
    }

    const progressPercentage = 100 // Progress is always 100% since all students have a default status

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-blue-50 p-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-7xl mx-auto"
            >
                {/* Header */}
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-4xl font-bold text-[#1a2744] mb-2">
                                {existingRecord ? "Edit Attendance" : "Mark Attendance"}
                            </h2>
                            <p className="text-[#1a2744]/70 text-lg">
                                {classInfo.subjectName} - Semester {classInfo.semester}
                            </p>
                            <p className="text-[#1a2744]/60 text-sm mt-1">
                                {classInfo.date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                            </p>
                        </div>
                        {onClose && (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={onClose}
                                className="px-6 py-3 rounded-xl bg-gray-200 text-[#1a2744] font-semibold hover:bg-gray-300 transition-colors"
                            >
                                Close
                            </motion.button>
                        )}
                    </div>

                    {alreadyMarked && (
                        <div className="bg-yellow-100 border-2 border-yellow-400 rounded-2xl p-4 mb-4">
                            <p className="text-yellow-800 font-semibold">⚠️ Attendance already marked for this class today!</p>
                        </div>
                    )}

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-4 text-white">
                            <Users className="w-6 h-6 mb-2" />
                            <p className="text-sm opacity-90">Total</p>
                            <p className="text-3xl font-bold">{stats.total}</p>
                        </div>
                        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-4 text-white">
                            <Check className="w-6 h-6 mb-2" />
                            <p className="text-sm opacity-90">Present</p>
                            <p className="text-3xl font-bold">{stats.present}</p>
                        </div>
                        <div className="bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl p-4 text-white">
                            <X className="w-6 h-6 mb-2" />
                            <p className="text-sm opacity-90">Absent</p>
                            <p className="text-3xl font-bold">{stats.absent}</p>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-4 text-white">
                            <Clock className="w-6 h-6 mb-2" />
                            <p className="text-sm opacity-90">Late</p>
                            <p className="text-3xl font-bold">{stats.late}</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-4 text-white">
                            <TrendingUp className="w-6 h-6 mb-2" />
                            <p className="text-sm opacity-90">Rate</p>
                            <p className="text-3xl font-bold">{stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-semibold text-[#1a2744]">Marking Progress</p>
                            <p className="text-sm text-[#1a2744]/70">{stats.marked} / {stats.total} marked</p>
                        </div>
                        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercentage}%` }}
                                className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                            />
                        </div>
                    </div>

                    {/* Bulk Actions */}
                    <div className="flex gap-3 flex-wrap">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={markAllPresent}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold flex items-center gap-2"
                        >
                            <Check className="w-4 h-4" />
                            Mark All Present
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={markAllAbsent}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold flex items-center gap-2"
                        >
                            <X className="w-4 h-4" />
                            Mark All Absent
                        </motion.button>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-2xl mb-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#1a2744]/50" />
                        <input
                            type="text"
                            placeholder="Search students by name or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/50 border-2 border-[#1a2744]/20 focus:border-orange-500 outline-none text-[#1a2744] placeholder:text-[#1a2744]/50"
                        />
                    </div>
                </div>

                {/* Students List */}
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl mb-6">
                    <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Student Roster</h3>
                    <div className="space-y-3 max-h-[500px] overflow-y-auto">
                        <AnimatePresence>
                            {filteredStudents.map((student, idx) => (
                                <motion.div
                                    key={student.studentId}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: idx * 0.02 }}
                                    className={`p-4 rounded-2xl border-2 transition-all ${student.status === "present"
                                        ? "border-green-400 bg-green-50"
                                        : student.status === "late"
                                            ? "border-yellow-400 bg-yellow-50"
                                            : "border-gray-300 bg-white"
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <p className="font-bold text-[#1a2744]">{student.studentName}</p>
                                            <p className="text-sm text-[#1a2744]/70">{student.studentId}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <motion.button
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => toggleStatus(student.studentId, "present")}
                                                className={`px-4 py-2 rounded-xl font-semibold transition-colors ${student.status === "present"
                                                    ? "bg-green-500 text-white"
                                                    : "bg-white border-2 border-green-500 text-green-500 hover:bg-green-50"
                                                    }`}
                                            >
                                                <Check className="w-4 h-4" />
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => toggleStatus(student.studentId, "late")}
                                                className={`px-4 py-2 rounded-xl font-semibold transition-colors ${student.status === "late"
                                                    ? "bg-yellow-500 text-white"
                                                    : "bg-white border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-50"
                                                    }`}
                                            >
                                                <Clock className="w-4 h-4" />
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => toggleStatus(student.studentId, "absent")}
                                                className={`px-4 py-2 rounded-xl font-semibold transition-colors ${student.status === "absent"
                                                    ? "bg-red-500 text-white"
                                                    : "bg-white border-2 border-red-500 text-red-500 hover:bg-red-50"
                                                    }`}
                                            >
                                                <X className="w-4 h-4" />
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Notes Section */}
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl mb-6">
                    <h3 className="text-2xl font-bold text-[#1a2744] mb-4">Class Notes (Optional)</h3>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add any notes about today's class..."
                        className="w-full p-4 rounded-2xl bg-white/50 border-2 border-[#1a2744]/20 focus:border-orange-500 outline-none text-[#1a2744] placeholder:text-[#1a2744]/50 min-h-[100px]"
                    />
                </div>

                {/* Save Button */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={saveAttendance}
                    disabled={isSaving}
                    className={`w-full py-6 rounded-3xl font-bold text-xl flex items-center justify-center gap-3 shadow-2xl transition-all ${saveStatus === "saved"
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                        : saveStatus === "error"
                            ? "bg-gradient-to-r from-red-500 to-pink-500 text-white"
                            : "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
                        }`}
                >
                    {saveStatus === "saving" ? (
                        <>
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                                <Save className="w-6 h-6" />
                            </motion.div>
                            Saving Attendance...
                        </>
                    ) : saveStatus === "saved" ? (
                        <>
                            <Check className="w-6 h-6" />
                            Attendance Saved Successfully!
                        </>
                    ) : saveStatus === "error" ? (
                        <>
                            <X className="w-6 h-6" />
                            Error Saving Attendance
                        </>
                    ) : (
                        <>
                            <Save className="w-6 h-6" />
                            {existingRecord ? "Update Attendance" : "Save Attendance"}
                        </>
                    )}
                </motion.button>
            </motion.div>
        </div>
    )
}
