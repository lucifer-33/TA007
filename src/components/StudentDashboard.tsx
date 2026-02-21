"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import {
  Calendar,
  Clock,
  Bell,
  Users,
  TrendingUp,
  MapPin,
  MessageSquare,
  FileText,
  CreditCard,
  BookOpen,
  AlertCircle,
  Send,
  CheckCircle,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import { useAuth } from "../context/AuthContext"
import { studentDatabase, notesDatabase, examResultsDatabase, feeDatabase, timetableDatabase, staffDatabase } from "../data/mockDatabase"
import { EventCalendar } from "./EventCalendar"
import { useEvents, useStudentEnrollments, useBonafideRequests, useStudentFees, useNotes } from "../hooks/useRealtimeData"
import { enrollInEvent, cancelEventEnrollment, submitBonafideRequest, recordPayment } from "../services/realtimeService"

type TabType = "overview" | "complaints" | "bonafide" | "fees" | "academics" | "events" | "notes" | "calendar"

export function StudentDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>("overview")
  const [complaintMessage, setComplaintMessage] = useState("")
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [complaints, setComplaints] = useState<
    Array<{ id: string; message: string; date: string; anonymous: boolean; status: string }>
  >([])
  const [bonafideSubmitted, setBonafideSubmitted] = useState(false)
  const [eventFilter, setEventFilter] = useState("all")
  const [enrollingEventId, setEnrollingEventId] = useState<string | null>(null)

  // Modal states
  const [showAttendanceModal, setShowAttendanceModal] = useState(false)
  const [showNoticesModal, setShowNoticesModal] = useState(false)
  const [processingPayment, setProcessingPayment] = useState(false)
  const [feeRefreshKey, setFeeRefreshKey] = useState(0)


  const studentData = studentDatabase.find((s) => s.id === user?.collegeId)

  // Fetch real-time events and enrollments (with fallbacks)
  const { data: allEvents = [], loading: eventsLoading } = useEvents()
  const { data: myEnrollments = [], loading: enrollmentsLoading } = useStudentEnrollments(user?.collegeId || "")
  const { data: studentFees = [], loading: feesLoading } = useStudentFees(user?.collegeId || "", feeRefreshKey)
  const { data: academicNotes = [], loading: notesLoading } = useNotes({ department: studentData?.branch, semester: studentData?.semester })

  // Compute today's classes from timetable database
  const todayClasses = useMemo(() => {
    // For demo purposes, we will treat Saturday/Sunday as Monday to show data
    // In production, use: new Date().toLocaleDateString('en-US', { weekday: 'long' })
    const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })
    const isWeekend = dayName === 'Saturday' || dayName === 'Sunday'
    const today = isWeekend ? 'Monday' : dayName

    const currentHour = new Date().getHours()

    return timetableDatabase
      .filter(entry => entry.day === today && entry.facultyId) // Basic filtering
      .map(entry => {
        // Explicitly cast entry to any to bypass strict type checking for now
        const e = entry as any;
        const endHour = parseInt(e.endTime.split(':')[0])
        const faculty = staffDatabase.find(s => s.id === e.facultyId)
        return {
          time: `${e.startTime} - ${e.endTime}`,
          subject: e.subject,
          room: e.room || "TBA",
          faculty: faculty ? faculty.name : "Unknown Faculty",
          status: currentHour >= endHour ? 'completed' : 'upcoming'
        }
      })
  }, [studentData])

  // Use notesDatabase as notices for now, or fall back to some defaults if empty
  const notices = notesDatabase.length > 0
    ? notesDatabase.slice(0, 3).map(note => ({
      title: note.title,
      time: note.uploadDate, // In a real app this would be relative time
      priority: "normal",
      category: "Academic"
    }))
    : [
      { title: "Exam Schedule Released", time: "2h ago", priority: "high", category: "Academic" },
      { title: "Library Maintenance", time: "1d ago", priority: "normal", category: "Facility" },
    ]

  const upcomingEvents = [
    { name: "GDG Tech Talk", date: "Jan 18", time: "10:00 AM", attendees: 120, venue: "Auditorium", enrolled: false },
    {
      name: "Placement Drive - TCS",
      date: "Jan 20",
      time: "09:00 AM",
      attendees: 85,
      venue: "Seminar Hall",
      enrolled: true,
    },
  ]

  const handleComplaintSubmit = () => {
    if (complaintMessage.trim()) {
      const newComplaint = {
        id: `complaint_${Date.now()}`,
        message: complaintMessage,
        date: new Date().toLocaleDateString(),
        anonymous: isAnonymous,
        status: "pending",
      }
      setComplaints([...complaints, newComplaint])
      setComplaintMessage("")
      setIsAnonymous(false)
    }
  }

  // NOTE: Renamed inner handleBonafideSubmit to handleBonafideFormSubmit to avoid clash with outer prop if any (though there are no props here)
  // Actually, there are two handleBonafideSubmit functions in the original code. 
  // One was simple state toggle (lines 85-88), the other was async (lines 358-376).
  // I will keep the async one (renamed/unified) and remove the simple one if it conflicts.
  // The simple one was used nowhere in the recent view? 
  // Wait, line 85 was "const handleBonafideSubmit = () => ...".
  // Line 358 was "const handleBonafideSubmit = async ...".
  // I will only keep the async one which is used in the form.

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as any } },
  }

  // Render Overview Tab
  const renderOverview = () => (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1a2744] mb-2">Welcome, {studentData?.name?.split(' ')[0] || studentData?.name}</h2>
            <p className="text-sm sm:text-base lg:text-lg text-[#1a2744]/70">Here's your campus overview for today</p>
          </div>

          <div className="bg-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl shadow-sm border border-gray-100 flex items-center gap-2">
            <div className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${(!eventsLoading && !enrollmentsLoading) ? "bg-green-500" : "bg-yellow-500 animate-pulse"}`}></div>
            <span className="text-xs sm:text-sm font-medium text-gray-600">
              {(!eventsLoading && !enrollmentsLoading) ? "System Online" : "Connecting..."}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid - Responsive */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Attendance Card */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -8, scale: 1.02 }}
          onClick={() => setShowAttendanceModal(true)}
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-white to-amber-50 p-4 sm:p-6 shadow-2xl group border-2 border-amber-100 cursor-pointer touch-target"
        >
          <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-amber-100/50 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-3 sm:mb-4 relative z-10">
            <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-xs sm:text-sm font-medium mb-1 relative z-10">Attendance Rate</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#1a2744] mb-2 sm:mb-3 relative z-10">
            {studentData?.attendance ? `${studentData.attendance}%` : '0%'}
          </p>
          <div className="mt-3 sm:mt-4 h-2 sm:h-2.5 bg-amber-100 rounded-full overflow-hidden relative z-10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${studentData?.attendance || 0}%` }}
              transition={{ delay: 0.5, duration: 1.5, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full shadow-lg"
            />
          </div>
          <p className="text-[#1a2744]/50 text-xs mt-2 relative z-10">Target: 75% minimum</p>
        </motion.div>

        {/* Today's Classes */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -8, scale: 1.02 }}
          onClick={() => setActiveTab("calendar")}
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-white to-orange-50 p-4 sm:p-6 shadow-2xl group border-2 border-orange-100 cursor-pointer touch-target"
        >
          <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-orange-100/50 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-3 sm:mb-4 relative z-10">
            <Calendar className="w-6 h-6 sm:w-7 sm:h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-xs sm:text-sm font-medium mb-1 relative z-10">Today's Classes</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#1a2744] mb-1 relative z-10">3</p>
          <div className="flex items-center gap-2 mt-2 relative z-10">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[#1a2744]/60 text-xs">1 completed</span>
          </div>
        </motion.div>

        {/* Unread Notices */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -8, scale: 1.02 }}
          onClick={() => setShowNoticesModal(true)}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-blue-50 p-6 shadow-2xl group border-2 border-blue-100 cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-4 relative z-10">
            <Bell className="w-7 h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-sm font-medium mb-1 relative z-10">Notices</p>
          <p className="text-4xl font-bold text-[#1a2744] mb-1 relative z-10">5</p>
          <p className="text-[#1a2744]/60 text-xs relative z-10">2 unread</p>
        </motion.div>

        {/* Enrolled Events */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -8, scale: 1.02 }}
          onClick={() => setActiveTab("events")}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-purple-50 p-6 shadow-2xl group border-2 border-purple-100 cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-4 relative z-10">
            <Users className="w-7 h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-sm font-medium mb-1 relative z-10">Enrolled Events</p>
          <p className="text-4xl font-bold text-[#1a2744] mb-1 relative z-10">
            {studentData?.events?.length || 0}
          </p>
          <p className="text-[#1a2744]/60 text-xs relative z-10">
            {myEnrollments.length > 0 ? `${myEnrollments.length} upcoming` : 'No upcoming events'}
          </p>
        </motion.div>
      </motion.div>

      {/* Today's Schedule & Notices Section */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Today's Schedule */}
        <motion.div variants={itemVariants} className="rounded-2xl bg-white p-6 shadow-lg border-2 border-amber-100">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-amber-600" />
            <h3 className="text-xl font-bold text-[#1a2744]">Today's Schedule</h3>
          </div>
          <div className="space-y-3">
            {todayClasses.map((cls, idx) => (
              <motion.div
                key={idx}
                whileHover={{ x: 4 }}
                className="p-3 rounded-lg bg-amber-50 border-l-4 border-amber-500"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-[#1a2744]">{cls.subject}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${cls.status === "completed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}
                  >
                    {cls.status === "completed" ? "Completed" : "Upcoming"}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-[#1a2744]/70">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {cls.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {cls.room}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Notices */}
        <motion.div variants={itemVariants} className="rounded-2xl bg-white p-6 shadow-lg border-2 border-blue-100">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-blue-600" />
            <h3 className="text-xl font-bold text-[#1a2744]">Latest Notices</h3>
          </div>
          <div className="space-y-3">
            {notices.map((notice, idx) => (
              <motion.div
                key={idx}
                whileHover={{ x: 4 }}
                className={`p-3 rounded-lg border-l-4 ${notice.priority === "high"
                  ? "bg-red-50 border-red-500"
                  : notice.priority === "normal"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-green-50 border-green-500"
                  }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-[#1a2744] text-sm">{notice.title}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${notice.priority === "high"
                      ? "bg-red-100 text-red-700"
                      : notice.priority === "normal"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                      }`}
                  >
                    {notice.category}
                  </span>
                </div>
                <p className="text-xs text-[#1a2744]/60">{notice.time}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Attendance Modal */}
      <Dialog open={showAttendanceModal} onOpenChange={setShowAttendanceModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Attendance Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {[
              { subject: "Data Structures", attended: 28, total: 30, percentage: 93 },
              { subject: "Machine Learning", attended: 24, total: 28, percentage: 85 },
              { subject: "Web Development", attended: 26, total: 30, percentage: 86 },
              { subject: "Database Management", attended: 25, total: 30, percentage: 83 },
            ].map((subject) => (
              <div key={subject.subject} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[#1a2744]">{subject.subject}</span>
                  <span className={`font-bold ${subject.percentage >= 75 ? "text-green-600" : "text-red-500"}`}>
                    {subject.percentage}%
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${subject.percentage >= 75 ? "bg-green-500" : "bg-red-500"}`}
                    style={{ width: `${subject.percentage}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 text-right">
                  {subject.attended}/{subject.total} classes
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Notices Modal */}
      <Dialog open={showNoticesModal} onOpenChange={setShowNoticesModal}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>All Notices</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {[
              ...notices,
              { title: "Semester Exam Schedule", time: "2d ago", priority: "high", category: "Academic" },
              { title: "Canteen Menu Update", time: "3d ago", priority: "low", category: "Facility" },
            ].map((notice, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border-l-4 ${notice.priority === "high"
                  ? "bg-red-50 border-red-500"
                  : notice.priority === "normal"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-green-50 border-green-500"
                  }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-[#1a2744] text-sm">{notice.title}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${notice.priority === "high"
                      ? "bg-red-100 text-red-700"
                      : notice.priority === "normal"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                      }`}
                  >
                    {notice.category}
                  </span>
                </div>
                <p className="text-xs text-[#1a2744]/60">{notice.time}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )

  // Render Complaints Tab
  const renderComplaints = () => (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-3xl font-bold text-[#1a2744] mb-2">Complaints & Feedback</h2>
        <p className="text-[#1a2744]/70">Submit your complaints or feedback to the administration</p>
      </motion.div>

      {/* Complaint Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-br from-white to-red-50 p-6 shadow-lg border-2 border-red-100"
      >
        <h3 className="text-xl font-bold text-[#1a2744] mb-4">Submit a Complaint</h3>
        <textarea
          value={complaintMessage}
          onChange={(e) => setComplaintMessage(e.target.value)}
          placeholder="Describe your complaint or feedback..."
          className="w-full p-4 rounded-lg border-2 border-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
          rows={4}
        />

        <div className="flex items-center gap-4 mb-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded accent-red-500"
            />
            <span className="text-[#1a2744] font-medium">Submit Anonymously</span>
          </label>
          {isAnonymous && (
            <span className="text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Your identity will not be disclosed
            </span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleComplaintSubmit}
          disabled={!complaintMessage.trim()}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-red-500 to-red-600 text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
        >
          <Send className="w-4 h-4" /> Submit Complaint
        </motion.button>
      </motion.div>

      {/* Submitted Complaints */}
      {complaints.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <h3 className="text-lg font-bold text-[#1a2744]">Your Complaints ({complaints.length})</h3>
          {complaints.map((complaint) => (
            <motion.div
              key={complaint.id}
              whileHover={{ x: 4 }}
              className="p-4 rounded-lg bg-white border-2 border-red-100"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-[#1a2744]">{complaint.anonymous ? "Anonymous" : "You"}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${complaint.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}
                >
                  {complaint.status === "pending" ? "Pending" : "Resolved"}
                </span>
              </div>
              <p className="text-[#1a2744]/70 mb-2">{complaint.message}</p>
              <p className="text-xs text-[#1a2744]/50">{complaint.date}</p>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )

  // Fetch real-time bonafide requests
  const { data: bonafideRequests, loading: bonafideLoading } = useBonafideRequests(user?.collegeId)

  // Get the most recent request
  const currentBonafide = bonafideRequests.length > 0 ? bonafideRequests[0] : null

  const handleBonafideFormSubmit = async (purpose: string, details: string) => {
    if (!user?.collegeId || !studentData) return

    try {
      await submitBonafideRequest({
        studentId: user.collegeId,
        studentName: studentData.name,
        department: studentData.branch,
        semester: studentData.semester,
        rollNumber: studentData.id,
        purpose: purpose as any,
        purposeDetails: details,
      })
      alert("Bonafide request submitted successfully!")
    } catch (error) {
      console.error("Error submitting bonafide request:", error)
      alert(`Failed to submit request: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  // Render Bonafide Tab
  const renderBonafide = () => (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-3xl font-bold text-[#1a2744] mb-2">Bonafide Certificate</h2>
        <p className="text-[#1a2744]/70">Apply for your bonafide certificate from the college</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-br from-white to-green-50 p-8 shadow-lg border-2 border-green-100"
      >
        <div className="space-y-4 mb-6">
          <div className="p-4 rounded-lg bg-green-50 border-l-4 border-green-500">
            <p className="font-semibold text-[#1a2744]">{studentData?.name}</p>
            <p className="text-sm text-[#1a2744]/70">{studentData?.id}</p>
          </div>

          <div className="p-4 rounded-lg bg-amber-50 border-l-4 border-amber-500">
            <p className="text-sm text-[#1a2744]/70">
              Branch: <span className="font-semibold text-[#1a2744]">{studentData?.branch}</span>
            </p>
            <p className="text-sm text-[#1a2744]/70">
              Semester: <span className="font-semibold text-[#1a2744]">{studentData?.semester}</span>
            </p>
          </div>
        </div>

        {currentBonafide ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-6 rounded-lg border-2 flex flex-col items-center gap-3 text-center ${currentBonafide.status === "approved"
              ? "bg-green-100 border-green-500"
              : currentBonafide.status === "rejected"
                ? "bg-red-100 border-red-500"
                : "bg-yellow-100 border-yellow-500"
              }`}
          >
            {currentBonafide.status === "approved" ? (
              <CheckCircle className="w-8 h-8 text-green-600" />
            ) : currentBonafide.status === "rejected" ? (
              <AlertCircle className="w-8 h-8 text-red-600" />
            ) : (
              <Clock className="w-8 h-8 text-yellow-600" />
            )}

            <div>
              <h3 className={`font-bold text-lg ${currentBonafide.status === "approved" ? "text-green-700" :
                currentBonafide.status === "rejected" ? "text-red-700" : "text-yellow-700"
                }`}>
                {currentBonafide.status === "approved" ? "Application Approved!" :
                  currentBonafide.status === "rejected" ? "Application Rejected" : "Application Pending"}
              </h3>
              <p className="text-sm opacity-80 mt-1">
                Submitted on {currentBonafide.requestedAt?.toDate().toLocaleDateString()}
              </p>
              {currentBonafide.remarks && (
                <p className="text-sm mt-2 font-medium">Remarks: {currentBonafide.remarks}</p>
              )}
            </div>

            {currentBonafide.status === "approved" && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-4 px-6 py-2 bg-green-600 text-white rounded-full font-bold shadow-lg flex items-center gap-2"
                onClick={() => alert("Certificate download would start here")}
              >
                <FileText className="w-4 h-4" /> Download Certificate
              </motion.button>
            )}
          </motion.div>
        ) : (
          <div className="space-y-4">
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              handleBonafideFormSubmit(
                formData.get("purpose") as string,
                formData.get("details") as string
              )
            }} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#1a2744] mb-1">Purpose</label>
                <select name="purpose" required className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none">
                  <option value="bank-loan">Bank Loan</option>
                  <option value="scholarship">Scholarship</option>
                  <option value="visa">Visa Application</option>
                  <option value="internship">Internship</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1a2744] mb-1">Details (Optional)</label>
                <textarea name="details" className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none" rows={3} placeholder="Additional details..." />
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={bonafideLoading}
                className="w-full py-3 rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {bonafideLoading ? "Submitting..." : <><FileText className="w-4 h-4" /> Apply for Bonafide Certificate</>}
              </motion.button>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  )

  // Render Fees Tab
  const renderFees = () => {
    // Basic implementation: take the first active fee record or the most recent one
    const rawFee = studentFees.length > 0 ? studentFees[0] : null

    // Add calculated fields
    const currentFee = rawFee ? {
      ...rawFee,
      remainingAmount: rawFee.totalFee - rawFee.paidAmount,
      dueDate: rawFee.dueDate?.toDate ? rawFee.dueDate : { toDate: () => new Date(rawFee.dueDate) }
    } : null

    const handlePayNow = async () => {
      if (!currentFee) return
      if (!confirm(`Proceed to pay ₹${currentFee.remainingAmount}?`)) return

      setProcessingPayment(true)
      try {
        await recordPayment({
          feeId: currentFee.id!,
          amount: currentFee.remainingAmount,
          method: "online",
          transactionId: `TXN-${Date.now()}`,
          receiptNumber: `REC-${Date.now()}`,
          processedBy: "SYSTEM",
          studentId: user?.collegeId || "unknown"
        })
        alert("Payment Successful! Receipt sent to email.")
        // Trigger fee data refresh
        setFeeRefreshKey(prev => prev + 1)
      } catch (error) {
        console.error("Payment failed:", error)
        alert("Payment failed. Please try again.")
      } finally {
        setProcessingPayment(false)
      }
    }


    return (
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h2 className="text-3xl font-bold text-[#1a2744] mb-2">Fee Management</h2>
          <p className="text-[#1a2744]/70">Check your fee payment status</p>
        </motion.div>

        {feesLoading ? (
          <div className="text-center py-10">Loading fee details...</div>
        ) : !currentFee ? (
          <div className="text-center py-10">No fee records found for current semester.</div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-gradient-to-br from-white to-purple-50 p-8 shadow-lg border-2 border-purple-100"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="p-4 rounded-lg bg-purple-50 border-l-4 border-purple-500">
                <p className="text-sm text-[#1a2744]/70 mb-1">Total Fee</p>
                <p className="text-3xl font-bold text-[#1a2744]">₹{currentFee.totalFee.toLocaleString()}</p>
              </div>

              <div className="p-4 rounded-lg bg-green-50 border-l-4 border-green-500">
                <p className="text-sm text-[#1a2744]/70 mb-1">Amount Paid</p>
                <p className="text-3xl font-bold text-green-600">₹{currentFee.paidAmount.toLocaleString()}</p>
              </div>

              <div className="p-4 rounded-lg bg-red-50 border-l-4 border-red-500">
                <p className="text-sm text-[#1a2744]/70 mb-1">Remaining</p>
                <p className="text-3xl font-bold text-red-600">
                  ₹{currentFee.remainingAmount.toLocaleString()}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-blue-50 border-l-4 border-blue-500">
                <p className="text-sm text-[#1a2744]/70 mb-1">Due Date</p>
                <p className="text-lg font-bold text-[#1a2744]">{currentFee.dueDate.toDate().toLocaleDateString()}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#1a2744] font-semibold">Payment Progress</span>
                <span className="text-sm text-[#1a2744]/70">
                  {((currentFee.paidAmount / currentFee.totalFee) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(currentFee.paidAmount / currentFee.totalFee) * 100}%` }}
                  transition={{ delay: 0.3, duration: 1 }}
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-600 rounded-full"
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center justify-between mt-6">
              <div
                className={`flex-1 p-4 rounded-lg flex items-center gap-2 w-full ${currentFee.status === "paid" ? "bg-green-100 border-2 border-green-500" : "bg-yellow-100 border-2 border-yellow-500"}`}
              >
                {currentFee.status === "paid" ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                )}
                <span className={`font-bold ${currentFee.status === "paid" ? "text-green-600" : "text-yellow-600"}`}>
                  {currentFee.status === "paid" ? "All fees paid" : "Payment pending"}
                </span>
              </div>

              {currentFee.remainingAmount > 0 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePayNow}
                  disabled={processingPayment}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg disabled:opacity-70 flex items-center gap-2"
                >
                  <CreditCard className="w-5 h-5" />
                  {processingPayment ? "Processing..." : "Pay Remaining Now"}
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    )
  }

  // Render Academics Tab
  const renderAcademics = () => {
    const studentResults = examResultsDatabase.filter((r) => r.studentId === user?.collegeId)

    return (
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h2 className="text-3xl font-bold text-[#1a2744] mb-2">Academic Information</h2>
          <p className="text-[#1a2744]/70">View your exam results and academic notes</p>
        </motion.div>

        {/* Exam Results */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <h3 className="text-xl font-bold text-[#1a2744] flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Exam Results
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studentResults.map((result) => (
              <motion.div
                key={result.id}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-white to-blue-50 border-2 border-blue-100 shadow-lg"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold text-[#1a2744] text-lg">{result.course}</span>
                  <span
                    className={`px-3 py-1 rounded-full font-bold text-sm ${result.grade === "A+"
                      ? "bg-green-100 text-green-700"
                      : result.grade === "A"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-yellow-100 text-yellow-700"
                      }`}
                  >
                    {result.grade}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-[#1a2744]/70 text-sm">
                    Marks:{" "}
                    <span className="font-bold text-[#1a2744]">
                      {result.marks}/{result.outOf}
                    </span>
                  </p>
                  <p className="text-[#1a2744]/70 text-sm">
                    Percentage:{" "}
                    <span className="font-bold text-[#1a2744]">
                      {((result.marks / result.outOf) * 100).toFixed(1)}%
                    </span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    )
  }

  // Render Events Tab
  const renderEvents = () => {
    // Get enrolled event IDs (with fallback)
    const enrolledEventIds = new Set((myEnrollments || []).map((e: any) => e.eventId || e.event_id))

    // Filter events based on user selection
    const filteredEvents = allEvents.filter(event => {
      const isEnrolled = enrolledEventIds.has(event.id!)
      if (eventFilter === "enrolled") return isEnrolled
      if (eventFilter === "available") return !isEnrolled
      return true // "all"
    })

    const handleEnroll = async (eventId: string) => {
      if (!user?.collegeId || !studentData) return

      setEnrollingEventId(eventId)
      try {
        await enrollInEvent({
          eventId,
          studentId: user.collegeId,
          studentName: studentData.name,
          department: studentData.branch,
          semester: studentData.semester,
          email: user.email || `${user.collegeId}@college.edu`,
          // status: "enrolled", // Removed as per type definition
        })
      } catch (error) {
        console.error("Error enrolling in event:", error)
        alert("Failed to enroll. Please try again.")
      } finally {
        setEnrollingEventId(null)
      }
    }

    return (
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h2 className="text-3xl font-bold text-[#1a2744] mb-2">Events & Enrollments</h2>
          <p className="text-[#1a2744]/70">View and enroll in upcoming campus events</p>
        </motion.div>

        {/* Filter */}
        <div className="flex gap-2 flex-wrap">
          {["all", "enrolled", "available"].map((filter) => (
            <motion.button
              key={filter}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setEventFilter(filter)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${eventFilter === filter
                ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg"
                : "bg-white text-[#1a2744] border-2 border-amber-200"
                }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </motion.button>
          ))}
        </div>

        {/* Loading State */}
        {(eventsLoading || enrollmentsLoading) ? (
          <div className="text-center py-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto"
            />
            <p className="text-[#1a2744]/70 mt-4">Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border-2 border-purple-100">
            <Users className="w-16 h-16 text-purple-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-[#1a2744] mb-2">No Events Found</h3>
            <p className="text-[#1a2744]/70">
              {eventFilter === "enrolled" ? "You haven't enrolled in any events yet" :
                eventFilter === "available" ? "No available events at the moment" :
                  "No events scheduled"}
            </p>
          </div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {filteredEvents.map((event, idx) => {
              const isEnrolled = enrolledEventIds.has(event.id!)
              // Safely convert date: handle Firestore Timestamps, Date objects, and string dates
              const eventDate = event.date && typeof event.date.toDate === 'function'
                ? event.date.toDate()
                : event.date instanceof Date
                  ? event.date
                  : new Date(event.date)

              return (
                <motion.div
                  key={event.id || idx}
                  variants={itemVariants}
                  whileHover={{ y: -8 }}
                  className="p-6 rounded-2xl bg-gradient-to-br from-white to-purple-50 border-2 border-purple-100 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-[#1a2744] text-lg">{event.title}</h4>
                    {isEnrolled && <CheckCircle className="w-5 h-5 text-green-500" />}
                  </div>

                  <p className="text-sm text-[#1a2744]/70 mb-4">{event.description}</p>

                  <div className="space-y-2 text-sm text-[#1a2744]/70 mb-4">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {eventDate.toLocaleDateString()} at {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> {event.venue || (event as any).location || 'TBA'}
                    </p>
                    {event.capacity && (
                    <p className="flex items-center gap-2">
                      <Users className="w-4 h-4" /> {event.registered || 0}/{event.capacity} enrolled
                    </p>
                    )}
                    <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold capitalize">
                      {event.type}
                    </span>
                  </div>

                  {!isEnrolled && (!event.capacity || (event.registered || 0) < event.capacity) ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleEnroll(event.id!)}
                      disabled={enrollingEventId === event.id}
                      className="w-full py-2 rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold transition-all disabled:opacity-50"
                    >
                      {enrollingEventId === event.id ? "Enrolling..." : "Enroll Now"}
                    </motion.button>
                  ) : isEnrolled ? (
                    <div className="w-full py-2 rounded-lg bg-green-100 border-2 border-green-500 text-green-700 font-semibold text-center flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Enrolled
                    </div>
                  ) : (
                    <div className="w-full py-2 rounded-lg bg-gray-100 border-2 border-gray-300 text-gray-600 font-semibold text-center">
                      Event Full
                    </div>
                  )}
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>
    )
  }

  // Render Notes Tab
  const renderNotes = () => (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-3xl font-bold text-[#1a2744] mb-2">Academic Notes</h2>
        <p className="text-[#1a2744]/70">Access study materials uploaded by faculty</p>
      </motion.div>

      {notesLoading ? (
        <div className="text-center py-10">Loading notes...</div>
      ) : academicNotes.length === 0 ? (
        <div className="text-center py-10 text-gray-500">No notes available for {studentData?.branch} Sem {studentData?.semester} yet.</div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {academicNotes.map((note) => (
            <motion.div
              key={note.id}
              variants={itemVariants}
              className="p-6 rounded-2xl bg-white shadow-lg border border-gray-100 hover:shadow-xl transition-all"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-green-100 rounded-xl">
                  <FileText className="w-8 h-8 text-green-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-[#1a2744]">{note.title}</h4>
                  <p className="text-sm text-[#1a2744]/70">By {note.uploadedByName || note.uploadedBy}</p>
                  <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block mt-1">{note.subjectCode}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-[#1a2744]/70 mb-4">
                <span>{note.views} views</span>
                <span>{note.downloads} downloads</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => note.fileUrl && window.open(note.fileUrl, '_blank')}
                className="w-full py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold transition-all flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" /> Download PDF
              </motion.button>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )

  return (
    <div className="space-y-8">
      {/* Tabs Navigation */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: "overview" as TabType, label: "Overview", icon: null },
          { id: "academics" as TabType, label: "Academics", icon: BookOpen },
          { id: "notes" as TabType, label: "Notes", icon: FileText },
          { id: "calendar" as TabType, label: "Calendar", icon: Calendar },
          { id: "complaints" as TabType, label: "Complaints", icon: MessageSquare },
          { id: "bonafide" as TabType, label: "Bonafide", icon: FileText },
          { id: "fees" as TabType, label: "Fees", icon: CreditCard },
          { id: "events" as TabType, label: "Events", icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-2 ${activeTab === tab.id
                ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg"
                : "bg-white text-[#1a2744] border-2 border-amber-200 hover:border-amber-400"
                }`}
            >
              {Icon && <Icon className="w-4 h-4" />}
              {tab.label}
            </motion.button>
          )
        })}
      </div>

      {/* Tab Content */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {activeTab === "overview" && renderOverview()}
        {activeTab === "complaints" && renderComplaints()}
        {activeTab === "bonafide" && renderBonafide()}
        {activeTab === "fees" && renderFees()}
        {activeTab === "academics" && renderAcademics()}
        {activeTab === "events" && renderEvents()}
        {activeTab === "notes" && renderNotes()}
        {activeTab === "calendar" && <EventCalendar />}
      </motion.div>
    </div>
  )
}
