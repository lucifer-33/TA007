"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import { Calendar, Download, Edit, Eye, TrendingUp, Filter, ChevronLeft, ChevronRight } from "lucide-react"
import { getStaffAttendanceHistory, exportAttendanceReport, type AttendanceRecord } from "../services/attendanceService"

interface AttendanceHistoryProps {
    facultyCode: string
    facultyName: string
}

export function AttendanceHistory({ facultyCode, facultyName }: AttendanceHistoryProps) {
    const [records, setRecords] = useState<AttendanceRecord[]>([])
    const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([])
    const [selectedSubject, setSelectedSubject] = useState<string>("all")
    const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth())
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
    const [loading, setLoading] = useState(true)
    const [viewMode, setViewMode] = useState<"list" | "calendar">("list")

    useEffect(() => {
        loadAttendanceHistory()
    }, [facultyCode])

    useEffect(() => {
        filterRecords()
    }, [records, selectedSubject, selectedMonth, selectedYear])

    const loadAttendanceHistory = async () => {
        setLoading(true)
        try {
            const data = await getStaffAttendanceHistory(facultyCode, 100)
            setRecords(data)
        } catch (error) {
            console.error("Error loading attendance history:", error)
        } finally {
            setLoading(false)
        }
    }

    const filterRecords = () => {
        let filtered = records

        // Filter by subject
        if (selectedSubject !== "all") {
            filtered = filtered.filter((r) => r.subjectCode === selectedSubject)
        }

        // Filter by month and year
        filtered = filtered.filter((r) => {
            const d = r.date;
            const date = d instanceof Date ? d : (d as any).toDate ? (d as any).toDate() : new Date(d);
            return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear
        })

        setFilteredRecords(filtered)
    }

    const subjects = Array.from(new Set(records.map((r) => r.subjectCode)))

    const handleExport = async () => {
        const startDate = new Date(selectedYear, selectedMonth, 1)
        const endDate = new Date(selectedYear, selectedMonth + 1, 0)

        const subjectCode = selectedSubject === "all" ? records[0]?.subjectCode || "" : selectedSubject
        const reportData = await exportAttendanceReport(facultyCode, subjectCode, startDate, endDate)

        // Convert to CSV
        const csv = [
            ["Date", "Subject", "Faculty", "Total Students", "Present", "Absent", "Late", "Attendance Rate", "Notes"],
            ...reportData.map((row) => [
                row.date,
                row.subject,
                row.faculty,
                row.totalStudents,
                row.present,
                row.absent,
                row.late,
                row.attendanceRate,
                row.notes,
            ]),
        ]
            .map((row) => row.join(","))
            .join("\n")

        // Download CSV
        const blob = new Blob([csv], { type: "text/csv" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `attendance_${selectedMonth + 1}_${selectedYear}.csv`
        a.click()
    }

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

    const previousMonth = () => {
        if (selectedMonth === 0) {
            setSelectedMonth(11)
            setSelectedYear(selectedYear - 1)
        } else {
            setSelectedMonth(selectedMonth - 1)
        }
    }

    const nextMonth = () => {
        if (selectedMonth === 11) {
            setSelectedMonth(0)
            setSelectedYear(selectedYear + 1)
        } else {
            setSelectedMonth(selectedMonth + 1)
        }
    }

    const calculateStats = () => {
        const totalClasses = filteredRecords.length
        const totalStudents = filteredRecords.reduce((sum, r) => sum + r.totalStudents, 0)
        const totalPresent = filteredRecords.reduce((sum, r) => sum + r.totalPresent, 0)
        const totalAbsent = filteredRecords.reduce((sum, r) => sum + r.totalAbsent, 0)
        const avgAttendance = totalStudents > 0 ? Math.round((totalPresent / totalStudents) * 100) : 0

        return { totalClasses, totalStudents, totalPresent, totalAbsent, avgAttendance }
    }

    const stats = calculateStats()

    return (
        <div className="space-y-6">
            {/* Header with Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl"
            >
                <h2 className="text-3xl font-bold text-[#1a2744] mb-6">Attendance History</h2>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-4 text-white">
                        <Calendar className="w-6 h-6 mb-2" />
                        <p className="text-sm opacity-90">Classes</p>
                        <p className="text-3xl font-bold">{stats.totalClasses}</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-4 text-white">
                        <TrendingUp className="w-6 h-6 mb-2" />
                        <p className="text-sm opacity-90">Avg Attendance</p>
                        <p className="text-3xl font-bold">{stats.avgAttendance}%</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-4 text-white">
                        <Eye className="w-6 h-6 mb-2" />
                        <p className="text-sm opacity-90">Total Present</p>
                        <p className="text-3xl font-bold">{stats.totalPresent}</p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl p-4 text-white">
                        <Filter className="w-6 h-6 mb-2" />
                        <p className="text-sm opacity-90">Total Absent</p>
                        <p className="text-3xl font-bold">{stats.totalAbsent}</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Subject Filter */}
                    <div>
                        <label className="block text-sm font-semibold text-[#1a2744] mb-2">Subject</label>
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-white/50 border-2 border-[#1a2744]/20 focus:border-orange-500 outline-none text-[#1a2744]"
                        >
                            <option value="all">All Subjects</option>
                            {subjects.map((subject) => (
                                <option key={subject} value={subject}>
                                    {subject}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Month/Year Navigation */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-[#1a2744] mb-2">Period</label>
                        <div className="flex items-center gap-2">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={previousMonth}
                                className="px-4 py-3 rounded-xl bg-white/50 border-2 border-[#1a2744]/20 hover:bg-white transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5 text-[#1a2744]" />
                            </motion.button>
                            <div className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-center font-bold">
                                {monthNames[selectedMonth]} {selectedYear}
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={nextMonth}
                                className="px-4 py-3 rounded-xl bg-white/50 border-2 border-[#1a2744]/20 hover:bg-white transition-colors"
                            >
                                <ChevronRight className="w-5 h-5 text-[#1a2744]" />
                            </motion.button>
                        </div>
                    </div>
                </div>

                {/* Export Button */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleExport}
                    className="mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold flex items-center gap-2"
                >
                    <Download className="w-4 h-4" />
                    Export as CSV
                </motion.button>
            </motion.div>

            {/* Records List */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl"
            >
                <h3 className="text-2xl font-bold text-[#1a2744] mb-6">
                    {filteredRecords.length} Record{filteredRecords.length !== 1 ? "s" : ""} Found
                </h3>

                {loading ? (
                    <div className="text-center py-12">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"
                        />
                        <p className="text-[#1a2744]/70">Loading attendance records...</p>
                    </div>
                ) : filteredRecords.length === 0 ? (
                    <div className="text-center py-12">
                        <Calendar className="w-16 h-16 text-[#1a2744]/30 mx-auto mb-4" />
                        <p className="text-[#1a2744]/70">No attendance records found for this period</p>
                    </div>
                ) : (
                    <div className="space-y-4 max-h-[600px] overflow-y-auto">
                        {filteredRecords.map((record, idx) => (
                            <motion.div
                                key={record.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="p-6 rounded-2xl border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 hover:shadow-lg transition-all"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h4 className="text-xl font-bold text-[#1a2744] mb-1">{record.subjectName}</h4>
                                        <p className="text-sm text-[#1a2744]/70">
                                            {(() => {
                                                const d = record.date;
                                                const dateObj = d instanceof Date ? d : (d as any).toDate ? (d as any).toDate() : new Date(d);
                                                return dateObj.toLocaleDateString("en-US", {
                                                    weekday: "long",
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                });
                                            })()}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-green-600">
                                            {Math.round((record.totalPresent / record.totalStudents) * 100)}%
                                        </p>
                                        <p className="text-sm text-[#1a2744]/70">Attendance</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
                                    <div>
                                        <p className="font-semibold text-[#1a2744]">Total</p>
                                        <p className="text-[#1a2744]/70">{record.totalStudents}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-green-600">Present</p>
                                        <p className="text-[#1a2744]/70">{record.totalPresent}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-red-600">Absent</p>
                                        <p className="text-[#1a2744]/70">{record.totalAbsent}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-yellow-600">Late</p>
                                        <p className="text-[#1a2744]/70">{record.totalLate}</p>
                                    </div>
                                </div>

                                {record.notes && (
                                    <div className="mb-4 p-3 rounded-xl bg-white/70">
                                        <p className="text-sm text-[#1a2744]/70">
                                            <span className="font-semibold text-[#1a2744]">Notes:</span> {record.notes}
                                        </p>
                                    </div>
                                )}

                                <div className="flex gap-2">
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="flex-1 px-4 py-2 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Eye className="w-4 h-4" />
                                        View Details
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="flex-1 px-4 py-2 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Edit className="w-4 h-4" />
                                        Edit
                                    </motion.button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    )
}
