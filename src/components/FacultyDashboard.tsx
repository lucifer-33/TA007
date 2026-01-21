import { motion } from "framer-motion"
import { Calendar, Upload, Users, FileText, CheckCircle, Clock, MessageSquare } from "lucide-react"
import { useComplaints, useNotes } from "../hooks/useRealtimeData"
import type { Complaint } from "../types/firebase"
import { updateComplaint } from "../services/realtimeService"
import { useState } from "react"

export function FacultyDashboard() {
  const [updatingComplaintId, setUpdatingComplaintId] = useState<string | null>(null)
  const [responseText, setResponseText] = useState<{ [key: string]: string }>({})

  // Fetch real-time complaints (with fallback)
  const { data: allComplaints = [], loading: complaintsLoading } = useComplaints()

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

  // Fetch real-time notes
  const { data: allNotes, loading: notesLoading } = useNotes()

  // Use real notes for recent uploads (with fallback)
  const recentUploads = (allNotes || []).map((note: any) => ({
    id: note.id,
    title: note.title,
    subject: note.subject,
    uploadedTo: note.department || "All",
    time: note.uploadedAt ? (note.uploadedAt.toDate ? new Date(note.uploadedAt.toDate()).toLocaleTimeString() : new Date(note.uploadedAt).toLocaleTimeString()) : "Just now",
    downloads: 0 // Placeholder as we don't track downloads yet
  })).slice(0, 3)

  const spaceRequests = [
    {
      id: 1,
      room: "Seminar Hall A",
      requestedBy: "Prof. Achal Vighane",
      purpose: "Guest Lecture - AI Ethics",
      date: "Jan 18",
      time: "2:00 PM",
      status: "pending",
    },
    {
      id: 2,
      room: "Lab 402",
      requestedBy: "Dr. Mehta",
      purpose: "IoT Workshop",
      date: "Jan 19",
      time: "10:00 AM",
      status: "approved",
    },
  ]

  // Get recent complaints (last 5) - these are student queries/complaints
  const recentComplaints = allComplaints.slice(0, 5)

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-4xl font-bold text-[#1a2744] mb-2">Faculty Command Center</h2>
        <p className="text-[#1a2744]/70 text-lg">Manage your classes, materials, and student interactions</p>
      </motion.div>

      {/* Stats Grid - Updated to warm cream cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ y: -8, scale: 1.02 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-amber-50 p-6 shadow-2xl group border-2 border-amber-100"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-4 relative z-10">
            <Calendar className="w-7 h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-sm font-medium mb-1 relative z-10">Today's Classes</p>
          <p className="text-4xl font-bold text-[#1a2744] mb-1 relative z-10">3</p>
          <p className="text-[#1a2744]/50 text-xs relative z-10">135 total students</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -8, scale: 1.02 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-orange-50 p-6 shadow-2xl group border-2 border-orange-100"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-100/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-4 relative z-10">
            <Upload className="w-7 h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-sm font-medium mb-1 relative z-10">Uploads This Week</p>
          <p className="text-4xl font-bold text-[#1a2744] mb-1 relative z-10">12</p>
          <p className="text-[#1a2744]/50 text-xs relative z-10">245 total downloads</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ y: -8, scale: 1.02 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-amber-50 p-6 shadow-2xl group border-2 border-amber-100"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-4 relative z-10">
            <MessageSquare className="w-7 h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-sm font-medium mb-1 relative z-10">Student Queries</p>
          <p className="text-4xl font-bold text-[#1a2744] mb-1 relative z-10">{allComplaints.length}</p>
          <p className="text-[#1a2744]/50 text-xs relative z-10">{allComplaints.filter(c => c.status === 'open').length} open</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ y: -8, scale: 1.02 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-blue-50 p-6 shadow-2xl group border-2 border-blue-100"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
          <div className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center mb-4 relative z-10">
            <CheckCircle className="w-7 h-7 text-[#1a2744]" />
          </div>
          <p className="text-[#1a2744]/70 text-sm font-medium mb-1 relative z-10">Space Requests</p>
          <p className="text-4xl font-bold text-[#1a2744] mb-1 relative z-10">5</p>
          <p className="text-[#1a2744]/50 text-xs relative z-10">2 awaiting approval</p>
        </motion.div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Today's Schedule */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="backdrop-blur-xl bg-gradient-to-br from-white/90 to-amber-50/80 rounded-3xl border-2 border-amber-100 shadow-2xl p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#1a2744]">Today's Schedule</h3>
                <p className="text-sm text-[#1a2744]/60">Friday, January 16, 2026</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {todayClasses.map((cls, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ x: 8, scale: 1.02 }}
                className="p-5 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-white border-2 border-amber-200 shadow-md"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-[#1a2744] mb-1">{cls.subject}</h4>
                    <p className="text-sm text-[#1a2744]/60">
                      Class: {cls.class} • Room {cls.room}
                    </p>
                  </div>
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7 + index * 0.1, type: "spring" }}
                    className="px-4 py-1.5 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg"
                  >
                    {cls.time}
                  </motion.span>
                </div>
                <div className="flex items-center gap-4 text-sm text-[#1a2744]/60">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {cls.students} students
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {cls.duration}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            View Full Timetable
          </motion.button>
        </motion.div>

        {/* Recent Uploads */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="backdrop-blur-xl bg-gradient-to-br from-white/90 to-blue-50/80 rounded-3xl border-2 border-blue-100 shadow-2xl p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-600 flex items-center justify-center shadow-lg">
                <Upload className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-[#1a2744]">Recent Uploads</h3>
            </div>
          </div>

          <div className="space-y-4">
            {recentUploads.map((upload, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.03, x: 4 }}
                className="p-5 rounded-2xl bg-gradient-to-r from-blue-50 to-white border-2 border-blue-200 shadow-md"
              >
                <div className="flex items-start gap-3">
                  <FileText className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="font-bold text-[#1a2744] mb-1">{upload.title}</h4>
                    <p className="text-sm text-[#1a2744]/60 mb-2">
                      {upload.subject} • {upload.uploadedTo}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#1a2744]/50">{upload.time}</span>
                      <span className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">
                        {upload.downloads} downloads
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-5 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-teal-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Upload New Material
          </motion.button>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Space Requests */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="backdrop-blur-xl bg-gradient-to-br from-white/90 to-amber-50/80 rounded-3xl border-2 border-amber-100 shadow-2xl p-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center shadow-lg">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-[#1a2744]">Space Requests</h3>
              <p className="text-sm text-[#1a2744]/60">Manage room bookings</p>
            </div>
          </div>

          <div className="space-y-4">
            {spaceRequests.map((request, index) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className={`p-5 rounded-2xl border-2 ${request.status === "approved"
                  ? "bg-gradient-to-r from-green-50 to-teal-50 border-green-300"
                  : "bg-gradient-to-r from-orange-50 to-amber-50 border-orange-300"
                  }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-lg font-bold text-[#1a2744] mb-1">{request.room}</h4>
                    <p className="text-sm text-[#1a2744]/60">{request.requestedBy}</p>
                  </div>
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.9 + index * 0.1, type: "spring" }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${request.status === "approved" ? "bg-green-500 text-white" : "bg-orange-500 text-white"
                      }`}
                  >
                    {request.status === "approved" ? "✓ Approved" : "⏱ Pending"}
                  </motion.span>
                </div>
                <p className="text-sm text-[#1a2744]/80 mb-3 font-medium">{request.purpose}</p>
                <div className="flex items-center gap-4 text-xs text-[#1a2744]/60 mb-3">
                  <span>{request.date}</span>
                  <span>{request.time}</span>
                </div>
                {request.status === "pending" && (
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-teal-600 text-white text-sm font-semibold shadow-lg"
                    >
                      Approve
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 py-2.5 rounded-xl bg-gray-300 text-[#1a2744] text-sm font-semibold"
                    >
                      Decline
                    </motion.button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Student Queries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="backdrop-blur-xl bg-gradient-to-br from-white/90 to-orange-50/80 rounded-3xl border-2 border-orange-100 shadow-2xl p-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg">
              <MessageSquare className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-[#1a2744]">Student Queries</h3>
              <p className="text-sm text-[#1a2744]/60">Recent questions</p>
            </div>
          </div>

          <div className="space-y-4">
            {complaintsLoading ? (
              <div className="text-center py-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"
                />
                <p className="text-[#1a2744]/70 mt-3 text-sm">Loading complaints...</p>
              </div>
            ) : recentComplaints.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="w-12 h-12 text-orange-300 mx-auto mb-3" />
                <p className="text-[#1a2744]/70">No complaints yet</p>
              </div>
            ) : (
              recentComplaints.map((complaint, index) => (
                <motion.div
                  key={complaint.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  className={`p-5 rounded-2xl border-2 ${complaint.status === 'open'
                    ? "bg-gradient-to-r from-red-50 to-orange-50 border-red-300"
                    : "bg-gradient-to-r from-blue-50 to-white border-blue-200"
                    }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold text-[#1a2744] text-sm">
                      {complaint.isAnonymous ? "Anonymous" : complaint.studentName}
                    </h4>
                    <span
                      className={`px-2 py-1 rounded-lg text-xs font-bold ${complaint.status === "open"
                        ? "bg-red-500 text-white"
                        : complaint.status === "in-progress"
                          ? "bg-yellow-500 text-white"
                          : "bg-green-500 text-white"
                        }`}
                    >
                      {complaint.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[#1a2744]/80 mb-2 font-medium">{complaint.title}</p>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    {complaint.status === 'open' && (
                      <button
                        onClick={async () => {
                          setUpdatingComplaintId(complaint.id!)
                          try {
                            await updateComplaint(complaint.id!, { status: 'in-progress' })
                          } catch (error) {
                            console.error('Error updating complaint:', error)
                          } finally {
                            setUpdatingComplaintId(null)
                          }
                        }}
                        disabled={updatingComplaintId === complaint.id}
                        className="px-3 py-1.5 rounded-lg bg-yellow-500 text-white text-xs font-bold shadow-sm hover:shadow-md transition-all"
                      >
                        {updatingComplaintId === complaint.id ? '...' : 'In Progress'}
                      </button>
                    )}
                    {complaint.status !== 'resolved' && (
                      <button
                        onClick={async () => {
                          setUpdatingComplaintId(complaint.id!)
                          try {
                            await updateComplaint(complaint.id!, { status: 'resolved' })
                          } catch (error) {
                            console.error('Error updating complaint:', error)
                          } finally {
                            setUpdatingComplaintId(null)
                          }
                        }}
                        disabled={updatingComplaintId === complaint.id}
                        className="px-3 py-1.5 rounded-lg bg-green-500 text-white text-xs font-bold shadow-sm hover:shadow-md transition-all"
                      >
                        {updatingComplaintId === complaint.id ? '...' : 'Resolve'}
                      </button>
                    )}
                  </div>

                  {/* Response Section */}
                  {!complaint.response && (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        placeholder="Reply..."
                        value={responseText[complaint.id!] || ''}
                        onChange={(e) => setResponseText({ ...responseText, [complaint.id!]: e.target.value })}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-orange-500 outline-none"
                      />
                      <button
                        onClick={async () => {
                          if (!responseText[complaint.id!]?.trim()) return
                          setUpdatingComplaintId(complaint.id!)
                          try {
                            await updateComplaint(complaint.id!, {
                              response: responseText[complaint.id!],
                            })
                            setResponseText({ ...responseText, [complaint.id!]: '' })
                          } catch (error) {
                            console.error('Error adding response:', error)
                          } finally {
                            setUpdatingComplaintId(null)
                          }
                        }}
                        disabled={!responseText[complaint.id!]?.trim() || updatingComplaintId === complaint.id}
                        className="px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs font-bold shadow-sm hover:shadow-md transition-all"
                      >
                        Reply
                      </button>
                    </div>
                  )}

                  {complaint.response && (
                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-xs text-green-800"><span className="font-bold">Reply:</span> {complaint.response}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    <span className="text-xs text-[#1a2744]/50">
                      {complaint.submittedAt?.toDate().toLocaleDateString()}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-purple-100 text-purple-700 text-xs font-semibold capitalize">
                      {complaint.category}
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-5 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            View All Complaints ({allComplaints.length})
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}
