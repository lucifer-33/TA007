"use client"

import { motion } from "framer-motion"
import { Calendar, Upload, Users, FileText, Clock, AlertCircle, Book, Eye, CheckSquare } from "lucide-react"
import { useState } from "react"
import { AttendanceMarker } from "./AttendanceMarker"
import { AttendanceHistory } from "./AttendanceHistory"
import { Timestamp } from "firebase/firestore"

export function StaffDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "attendance" | "requests" | "schedule" | "notes" | "complaints">("overview")
  const [markingAttendance, setMarkingAttendance] = useState(false)
  const [selectedClass, setSelectedClass] = useState<any>(null)

  // Mock staff data - replace with actual auth data
  const staffData = {
    facultyCode: "AAV",
    facultyName: "Dr. Anjali Arora Vaidya",
  }

  // Today's Classes / Schedule
  const todayClasses = [
    {
      time: "10:00 AM",
      subject: "Data Structures & Algorithms",
      class: "SE-A",
      room: "Lab 301",
      students: 45,
      duration: "2hrs",
    },
    {
      time: "01:00 PM",
      subject: "Advanced Algorithms",
      class: "TE-B",
      room: "CR 205",
      students: 52,
      duration: "1.5hrs",
    },
    {
      time: "03:30 PM",
      subject: "Competitive Programming",
      class: "BE-A",
      room: "Lab 402",
      students: 38,
      duration: "2hrs",
    },
  ]

  // Incoming Requests from Students/Admin
  const incomingRequests = [
    {
      id: 1,
      type: "Classroom Request",
      from: "Student Council",
      subject: "Lab for Workshop - AI Basics",
      date: "Jan 18",
      time: "2:00 PM",
      duration: "3 hours",
      status: "pending",
      description: "Request for Lab 301 for student workshop",
    },
    {
      id: 2,
      type: "Guest Lecture",
      from: "Admin",
      subject: "Seminar Hall Booking",
      date: "Jan 19",
      time: "10:00 AM",
      duration: "2 hours",
      status: "pending",
      description: "Seminar Hall A for industry expert talk",
    },
  ]

  // Student Complaints
  const studentComplaints = [
    {
      id: 1,
      studentName: "Rahul Verma",
      class: "SE-A",
      issue: "Assignment deadline too short",
      date: "2h ago",
      status: "open",
      priority: "medium",
    },
    {
      id: 2,
      studentName: "Priya Singh",
      class: "TE-B",
      issue: "Need clarification on course concepts",
      date: "4h ago",
      status: "open",
      priority: "low",
    },
  ]

  // Uploaded Notes
  const uploadedNotes = [
    {
      id: 1,
      title: "Assignment 3 - Binary Trees",
      subject: "DSA",
      uploadedDate: "Jan 15",
      downloads: 42,
      size: "2.3 MB",
    },
    {
      id: 2,
      title: "ML Lab Manual v2.1",
      subject: "Machine Learning",
      uploadedDate: "Jan 14",
      downloads: 35,
      size: "3.5 MB",
    },
  ]

  // Staff Reports/Complaints to Admin
  const staffComplaints = [
    {
      id: 1,
      subject: "Lab Equipment Malfunction",
      description: "Projector in Lab 301 not working",
      date: "Jan 16",
      status: "submitted",
    },
    {
      id: 2,
      subject: "WiFi Issues in Building C",
      description: "Connectivity problems affecting classes",
      date: "Jan 15",
      status: "resolved",
    },
  ]

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-4xl font-bold text-[#1a2744] mb-2">Staff / Faculty Dashboard</h2>
        <p className="text-[#1a2744]/70 text-lg">Manage your classes, notes, and student interactions</p>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-2 mb-8 bg-white/50 backdrop-blur-sm p-2 rounded-2xl flex-wrap"
      >
        {[
          { id: "overview", label: "Overview", icon: Calendar },
          { id: "attendance", label: "Attendance", icon: CheckSquare },
          { id: "requests", label: "Requests", icon: Clock },
          { id: "schedule", label: "Schedule", icon: Calendar },
          { id: "notes", label: "My Notes", icon: Book },
          { id: "complaints", label: "Complaints", icon: AlertCircle },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all ${activeTab === tab.id
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg"
                : "text-[#1a2744] hover:bg-white/50"
                }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </motion.button>
          )
        })}
      </motion.div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: "Today's Classes", value: "3", icon: Calendar, color: "from-blue-500 to-cyan-500" },
              { label: "Pending Requests", value: "2", icon: Clock, color: "from-orange-500 to-amber-500" },
              { label: "Student Complaints", value: "5", icon: Users, color: "from-red-500 to-pink-500" },
              { label: "Notes Uploaded", value: "8", icon: Book, color: "from-green-500 to-emerald-500" },
            ].map((stat, idx) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -8 }}
                  className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${stat.color} p-6 shadow-2xl`}
                >
                  <div className="w-12 h-12 rounded-full bg-white/30 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-white/80 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* Attendance Tab */}
      {activeTab === "attendance" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {markingAttendance && selectedClass ? (
            <AttendanceMarker
              classInfo={{
                id: selectedClass.id || "class-001",
                subjectCode: selectedClass.subjectCode || "DS",
                subjectName: selectedClass.subject,
                facultyCode: staffData.facultyCode,
                facultyName: staffData.facultyName,
                semester: 3,
                department: "CSE",
                date: new Date(),
              }}
              onClose={() => {
                setMarkingAttendance(false)
                setSelectedClass(null)
              }}
            />
          ) : (
            <>
              {/* Today's Classes - Quick Mark */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Today's Classes</h3>
                <p className="text-[#1a2744]/70 mb-6">Mark attendance for your scheduled classes</p>
                <div className="space-y-4">
                  {todayClasses.map((cls, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-6 rounded-2xl border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-[#1a2744] mb-2">{cls.subject}</h4>
                          <div className="flex gap-6 text-sm text-[#1a2744]/70">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              {cls.time}
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              {cls.students} students
                            </div>
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              {cls.room}
                            </div>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setSelectedClass({ ...cls, subjectCode: "DS" })
                            setMarkingAttendance(true)
                          }}
                          className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold flex items-center gap-2"
                        >
                          <CheckSquare className="w-4 h-4" />
                          Mark Attendance
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Attendance History */}
              <AttendanceHistory facultyCode={staffData.facultyCode} facultyName={staffData.facultyName} />
            </>
          )}
        </motion.div>
      )}

      {/* Requests Tab */}
      {activeTab === "requests" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl"
        >
          <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Incoming Requests</h3>
          <p className="text-[#1a2744]/70">Accept or reject requests for your classes and resources</p>
        </motion.div>
      )}

      {/* Schedule Tab */}
      {activeTab === "schedule" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl"
        >
          <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Your Schedule</h3>
          <p className="text-[#1a2744]/70">View your upcoming lectures and classroom locations</p>
        </motion.div>
      )}

      {/* Notes Tab */}
      {activeTab === "notes" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-[#1a2744]">My Academic Notes</h3>
                <p className="text-[#1a2744]/70 text-sm mt-1">You can only edit and manage your own notes</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload New Note
              </motion.button>
            </div>

            <div className="space-y-4">
              {uploadedNotes.map((note, idx) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-6 rounded-2xl border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-6 h-6 text-blue-600" />
                        <div>
                          <h4 className="text-lg font-bold text-[#1a2744]">{note.title}</h4>
                          <p className="text-sm text-[#1a2744]/70">{note.subject}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm text-[#1a2744]/70">
                    <div>
                      <p className="font-semibold text-[#1a2744]">Upload Date</p>
                      <p>{note.uploadedDate}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#1a2744]">Downloads</p>
                      <p>{note.downloads}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#1a2744]">File Size</p>
                      <p>{note.size}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#1a2744]">Actions</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 px-4 py-2 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors"
                    >
                      <Eye className="w-4 h-4 inline mr-2" />
                      View
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 px-4 py-2 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors"
                    >
                      Edit
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
                    >
                      Delete
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Complaints Tab */}
      {activeTab === "complaints" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl"
        >
          <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Student Complaints</h3>
          <p className="text-[#1a2744]/70">View and respond to complaints from your students</p>
        </motion.div>
      )}
    </div>
  )
}
