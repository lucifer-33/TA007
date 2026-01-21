import { motion } from "framer-motion"
import {
  AlertCircle,
  CheckCircle,
  FileText,
  Users,
  Activity,
  Clock,
  TrendingUp,
  BarChart3,
  BookOpen,
  MessageSquare,
} from "lucide-react"
import { useState } from "react"
import { useComplaints, useBonafideRequests, useNotes, useUsers } from "../hooks/useRealtimeData"
import { updateComplaint, processBonafideRequest, deleteNote, uploadNote } from "../services/realtimeService"
import type { Complaint } from "../types/firebase"

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "requests" | "notes" | "analysis" | "complaints" | "bonafide" | "users">("overview")
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [newNote, setNewNote] = useState({ title: "", subject: "" })
  const [isUploading, setIsUploading] = useState(false) // Fake loading state

  // Fetch real-time data
  const { data: allComplaints, loading: complaintsLoading } = useComplaints()
  const { data: allBonafide, loading: bonafideLoading } = useBonafideRequests()
  const { students, staff, loading: usersLoading } = useUsers()
  const [userType, setUserType] = useState<"students" | "staff">("students")

  const [updatingComplaintId, setUpdatingComplaintId] = useState<string | null>(null)
  const [responseText, setResponseText] = useState<Record<string, string>>({})

  // Pending Requests Data
  const pendingRequests = [
    {
      id: 1,
      room: "Main Auditorium",
      requestedBy: "Prof. Kumar",
      department: "Computer Science",
      purpose: "Annual Tech Fest Inauguration",
      date: "Jan 18",
      time: "10:00 AM",
      duration: "3 hours",
      status: "pending" as const,
      priority: "high" as const,
      attendees: 500,
    },
    {
      id: 2,
      room: "Lab 501",
      requestedBy: "Dr. Patel",
      department: "Information Technology",
      purpose: "IoT Workshop for Students",
      date: "Jan 19",
      time: "02:00 PM",
      duration: "2 hours",
      status: "pending" as const,
      priority: "normal" as const,
      attendees: 40,
    },
    {
      id: 3,
      room: "Conference Room A",
      requestedBy: "Prof. Singh",
      department: "Electronics",
      purpose: "Department Faculty Meeting",
      date: "Jan 17",
      time: "11:00 AM",
      duration: "1 hour",
      status: "pending" as const,
      priority: "low" as const,
      attendees: 15,
    },
  ]

  // Fetch real-time notes
  const { data: allNotes, loading: notesLoading } = useNotes()

  const uploadedNotes = allNotes.map(note => ({
    id: note.id,
    title: note.title,
    subject: note.subjectName || note.subjectCode, // Handle both properties
    uploadedBy: note.uploadedByName || "Faculty",
    uploadedDate: note.uploadedAt ? new Date(note.uploadedAt.toDate()).toLocaleDateString() : "Recent",
    downloads: note.downloads || 0,
    size: note.fileSize ? `${(note.fileSize / 1024 / 1024).toFixed(1)} MB` : "N/A",
    status: note.approvalStatus === "approved" ? "active" : "pending"
  }))

  // System Analysis Data
  const systemStats = [
    { label: "Total Users", value: "2,847", change: "+12%", icon: Users, color: "from-blue-500 to-cyan-500" },
    { label: "Active Sessions", value: "342", change: "+8%", icon: Activity, color: "from-green-500 to-emerald-500" },
    { label: "Pending Requests", value: "23", change: "-5%", icon: Clock, color: "from-orange-500 to-amber-500" },
    { label: "Complaints", value: allComplaints.length.toString(), change: `${allComplaints.filter(c => c.status === 'open').length} open`, icon: MessageSquare, color: "from-purple-500 to-pink-500" },
  ]

  const departmentAnalysis = [
    { dept: "Computer Science", requests: 45, notes: 34, complaints: 12, usage: "85%" },
    { dept: "Electronics", requests: 32, notes: 28, complaints: 8, usage: "72%" },
    { dept: "Mechanical", requests: 28, notes: 22, complaints: 15, usage: "68%" },
    { dept: "Civil", requests: 18, notes: 16, complaints: 6, usage: "55%" },
  ]

  const handleProcessBonafide = async (id: string, status: "approved" | "rejected") => {
    try {
      if (confirm(`Are you sure you want to ${status} this request?`)) {
        await processBonafideRequest(id, "ADMIN001", status, status === "approved" ? "generated_cert_url.pdf" : undefined)
        alert(`Request ${status} successfully`)
      }
    } catch (error) {
      console.error("Error processing request:", error)
      alert("Failed to process request")
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    try {
      if (confirm("Are you sure you want to delete this note?")) {
        await deleteNote(noteId)
        alert("Note deleted successfully")
      }
    } catch (error) {
      console.error("Error deleting note:", error)
      alert("Failed to delete note")
    }
  }

  const handleUploadNote = async () => {
    if (!newNote.title || !newNote.subject) return alert("Please fill in title and subject")

    setIsUploading(true)
    try {
      await uploadNote({
        title: newNote.title,
        subjectName: newNote.subject, // Correct property
        subjectCode: "GEN-001", // Dummy code
        uploadedByName: "Administrator",
        uploadedBy: "ADMIN001",
        department: "Computer Science",
        semester: 6,
        fileUrl: "#", // Mock URL
        fileType: "pdf",
        fileSize: 0,
        description: "Uploaded via Admin Dashboard",
        approvalStatus: "approved" // Admin uploads are auto-approved
      })
      setNewNote({ title: "", subject: "" })
      setShowUploadModal(false)
      alert("Note added successfully! (File storage skipped)")
    } catch (e) {
      console.error(e)
      alert("Error adding note")
    } finally {
      setIsUploading(false)
    }
  }

  const renderBonafideRequests = () => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h2 className="text-2xl font-bold text-[#1a2744]">Bonafide Certificate Requests</h2>

      <div className="grid gap-4">
        {allBonafide.map((request) => (
          <motion.div
            key={request.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-white rounded-xl shadow-lg border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          >
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-bold text-[#1a2744]">{request.studentName}</h3>
                <span className={`px-3 py-1 text-xs font-bold rounded-full ${request.status === "approved" ? "bg-green-100 text-green-700" :
                  request.status === "rejected" ? "bg-red-100 text-red-700" :
                    "bg-yellow-100 text-yellow-700"
                  }`}>
                  {request.status.toUpperCase()}
                </span>
              </div>
              <p className="text-[#1a2744]/70 text-sm mt-1">{request.rollNumber} • {request.department} (Sem {request.semester})</p>
              <div className="mt-2 text-sm">
                <span className="font-semibold text-gray-900">Purpose: </span>
                <span className="text-gray-600">{request.purpose}</span>
                {request.purposeDetails && <span className="text-gray-500 italic"> - {request.purposeDetails}</span>}
              </div>
              <p className="text-xs text-gray-400 mt-2">Requested: {request.requestedAt?.toDate().toLocaleString()}</p>
            </div>

            {request.status === "pending" && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleProcessBonafide(request.id!, "approved")}
                  className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-bold hover:bg-green-200 transition-colors flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" /> Approve
                </button>
                <button
                  onClick={() => handleProcessBonafide(request.id!, "rejected")}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-bold hover:bg-red-200 transition-colors flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4" /> Reject
                </button>
              </div>
            )}
          </motion.div>
        ))}
        {allBonafide.length === 0 && (
          <div className="text-center py-12 text-gray-500">No bonafide requests found.</div>
        )}
      </div>
    </motion.div>
  )

  const renderComplaints = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Manage Student Complaints</h3>
        {complaintsLoading ? (
          <div className="text-center py-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"
            />
            <p className="text-[#1a2744]/70 mt-4">Loading complaints...</p>
          </div>
        ) : allComplaints.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-orange-300 mx-auto mb-4" />
            <h4 className="text-xl font-bold text-[#1a2744] mb-2">No Complaints Yet</h4>
            <p className="text-[#1a2744]/70">Student complaints will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {allComplaints.map((complaint, idx) => (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-6 rounded-2xl border-2 border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-bold text-[#1a2744]">{complaint.title}</h4>
                      <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold capitalize">
                        {complaint.category}
                      </span>
                    </div>
                    <p className="text-sm text-[#1a2744]/70 mb-2">
                      By {complaint.isAnonymous ? "Anonymous" : `${complaint.studentName} (${complaint.department})`}
                    </p>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-white font-semibold text-sm ${complaint.status === 'open'
                      ? 'bg-red-500'
                      : complaint.status === 'in-progress'
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                      }`}
                  >
                    {complaint.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-[#1a2744] mb-4">{complaint.description}</p>

                <div className="text-sm text-[#1a2744]/70 mb-4">
                  Submitted: {complaint.submittedAt.toDate().toLocaleDateString()} at{' '}
                  {complaint.submittedAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>

                {complaint.response && (
                  <div className="mb-4 p-4 rounded-xl bg-green-50 border-2 border-green-200">
                    <p className="text-sm font-semibold text-green-700 mb-1">Admin Response:</p>
                    <p className="text-sm text-gray-700">{complaint.response}</p>
                  </div>
                )}

                <div className="flex gap-3 items-start">
                  <div className="flex gap-2">
                    {complaint.status !== 'in-progress' && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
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
                        className="px-4 py-2 rounded-xl bg-yellow-500 text-white font-semibold hover:bg-yellow-600 transition-colors disabled:opacity-50"
                      >
                        {updatingComplaintId === complaint.id ? 'Updating...' : 'Mark In Progress'}
                      </motion.button>
                    )}
                    {complaint.status !== 'resolved' && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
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
                        className="px-4 py-2 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition-colors disabled:opacity-50"
                      >
                        <CheckCircle className="w-4 h-4 inline mr-2" />
                        {updatingComplaintId === complaint.id ? 'Updating...' : 'Resolve'}
                      </motion.button>
                    )}
                  </div>

                  {!complaint.response && (
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        placeholder="Add response..."
                        value={responseText[complaint.id!] || ''}
                        onChange={(e) => setResponseText({ ...responseText, [complaint.id!]: e.target.value })}
                        className="flex-1 px-4 py-2 rounded-xl border-2 border-orange-200 focus:border-orange-500 outline-none"
                      />
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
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
                        className="px-4 py-2 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors disabled:opacity-50"
                      >
                        Add Response
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )

  return (
    <div className="min-h-screen bg-[#F5F7FA] p-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-4xl font-bold text-[#1a2744] mb-2">Admin Control Center</h2>
        <p className="text-[#1a2744]/70 text-lg">Complete system oversight, management & analytics</p>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-2 mb-8 bg-white/50 backdrop-blur-sm p-2 rounded-2xl w-fit"
      >
        {[
          { id: "overview", label: "Overview", icon: BarChart3 },
          { id: "requests", label: "Pending Requests", icon: Clock },
          { id: "notes", label: "Uploaded Notes", icon: BookOpen },
          { id: "complaints", label: "Complaints", icon: MessageSquare },
          { id: "bonafide", label: "Bonafide Requests", icon: FileText },
          { id: "users", label: "Manage Users", icon: Users },
          { id: "analysis", label: "Analytics", icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all ${activeTab === tab.id
                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg"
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
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {systemStats.map((stat, idx) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${stat.color} p-6 shadow-2xl group`}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                  <div className="w-14 h-14 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center mb-4 relative z-10">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <p className="text-white/80 text-sm font-medium mb-1 relative z-10">{stat.label}</p>
                  <p className="text-3xl font-bold text-white mb-2 relative z-10">{stat.value}</p>
                  <p className="text-white/60 text-xs relative z-10">{stat.change} from last month</p>
                </motion.div>
              )
            })}
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl"
          >
            <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: Clock, label: "Review Requests", count: "3 pending" },
                { icon: FileText, label: "View Notes", count: "2 awaiting" },
                { icon: AlertCircle, label: "View Issues", count: "5 active" },
                { icon: Users, label: "Manage Users", count: "2,847 users" },
              ].map((action, idx) => {
                const Icon = action.icon
                return (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-4 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 hover:shadow-lg transition-all text-left"
                  >
                    <Icon className="w-6 h-6 text-amber-600 mb-2" />
                    <p className="font-semibold text-[#1a2744]">{action.label}</p>
                    <p className="text-sm text-[#1a2744]/60">{action.count}</p>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Pending Requests Tab */}
      {activeTab === "requests" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-[#1a2744] mb-6">View & Manage Pending Requests</h3>
            <div className="space-y-4">
              {pendingRequests.map((request, idx) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-6 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-bold text-[#1a2744]">{request.room}</h4>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${request.priority === "high"
                            ? "bg-red-200 text-red-700"
                            : request.priority === "normal"
                              ? "bg-yellow-200 text-yellow-700"
                              : "bg-green-200 text-green-700"
                            }`}
                        >
                          {request.priority.toUpperCase()} PRIORITY
                        </span>
                      </div>
                      <p className="text-sm text-[#1a2744]/70">
                        By {request.requestedBy} ({request.department})
                      </p>
                    </div>
                    <span className="px-4 py-2 rounded-full bg-orange-500 text-white font-semibold text-sm">
                      PENDING
                    </span>
                  </div>

                  <p className="text-[#1a2744] font-medium mb-3">{request.purpose}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm text-[#1a2744]/70">
                    <div>
                      <p className="font-semibold text-[#1a2744]">Date & Time</p>
                      <p>
                        {request.date} at {request.time}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#1a2744]">Duration</p>
                      <p>{request.duration}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#1a2744]">Expected Attendees</p>
                      <p>{request.attendees}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#1a2744]">Status</p>
                      <p>Awaiting Approval</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 px-4 py-2 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4 inline mr-2" />
                      Approve
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
                    >
                      <AlertCircle className="w-4 h-4 inline mr-2" />
                      Reject
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Uploaded Notes Tab */}
      {activeTab === "notes" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-[#1a2744]">View Uploaded Notes</h3>
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-[#1a2744] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#2a3c61]"
              >
                <FileText className="w-4 h-4" /> Upload New Note
              </button>
            </div>

            {/* Upload Modal */}
            {showUploadModal && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-2xl w-96 space-y-4">
                  <h3 className="text-xl font-bold">Upload Note (Metadata Only)</h3>
                  <p className="text-sm text-gray-500">Storage credits empty? No problem. This saves the note details so students can see it, but without a file.</p>
                  <input
                    className="w-full p-2 border rounded-lg"
                    placeholder="Note Title"
                    value={newNote.title}
                    onChange={e => setNewNote({ ...newNote, title: e.target.value })}
                  />
                  <input
                    className="w-full p-2 border rounded-lg"
                    placeholder="Subject"
                    value={newNote.subject}
                    onChange={e => setNewNote({ ...newNote, subject: e.target.value })}
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setShowUploadModal(false)} className="px-4 py-2 text-gray-500">Cancel</button>
                    <button
                      onClick={handleUploadNote}
                      disabled={isUploading}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg"
                    >
                      {isUploading ? "Saving..." : "Save Note"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {uploadedNotes.map((note, idx) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-6 rounded-2xl border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-6 h-6 text-purple-600" />
                        <div>
                          <h4 className="text-lg font-bold text-[#1a2744]">{note.title}</h4>
                          <p className="text-sm text-[#1a2744]/70">{note.subject}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-4 py-2 rounded-full bg-green-500 text-white font-semibold text-sm">ACTIVE</span>
                      <button
                        onClick={() => handleDeleteNote(note.id!)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-[#1a2744]/70">
                    <div>
                      <p className="font-semibold text-[#1a2744]">Uploaded By</p>
                      <p>{note.uploadedBy}</p>
                    </div>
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
                  </div>
                </motion.div>
              ))}
              {uploadedNotes.length === 0 && <p className="text-center text-gray-500">No notes found.</p>}
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === "complaints" && renderComplaints()}
      {activeTab === "bonafide" && renderBonafideRequests()}

      {/* Manage Users Tab */}
      {activeTab === "users" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-[#1a2744]">User Database</h3>
              <div className="flex bg-gray-100/50 p-1 rounded-xl">
                <button
                  onClick={() => setUserType("students")}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${userType === "students" ? "bg-white shadow text-blue-600" : "text-gray-500 hover:text-gray-700"}`}
                >
                  Students
                </button>
                <button
                  onClick={() => setUserType("staff")}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${userType === "staff" ? "bg-white shadow text-blue-600" : "text-gray-500 hover:text-gray-700"}`}
                >
                  Faculty & Staff
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-100 text-left text-sm text-gray-500">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Department</th>
                    {userType === "students" ? (
                      <>
                        <th className="px-4 py-3">Semester</th>
                        <th className="px-4 py-3">Attendance</th>
                      </>
                    ) : (
                      <th className="px-4 py-3">Role</th>
                    )}
                    <th className="px-4 py-3">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(userType === "students" ? students : staff).map((user: any) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-sm font-medium text-gray-600">{user.id}</td>
                      <td className="px-4 py-3 font-semibold text-[#1a2744]">{user.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{user.branch || user.department}</td>
                      {userType === "students" ? (
                        <>
                          <td className="px-4 py-3 text-sm text-gray-600">Sem {user.semester}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${user.attendance && user.attendance >= 75 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                              {user.attendance || "N/A"}%
                            </span>
                          </td>
                        </>
                      ) : (
                        <td className="px-4 py-3 text-sm text-gray-600">{user.role || "Faculty"}</td>
                      )}
                      <td className="px-4 py-3 text-sm text-blue-600 hover:underline">{user.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Analytics Tab */}
      {activeTab === "analysis" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Comprehensive System Analysis</h3>

            {/* Department Analysis Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-amber-200">
                    <th className="px-4 py-3 text-left font-bold text-[#1a2744]">Department</th>
                    <th className="px-4 py-3 text-center font-bold text-[#1a2744]">Requests</th>
                    <th className="px-4 py-3 text-center font-bold text-[#1a2744]">Notes Uploaded</th>
                    <th className="px-4 py-3 text-center font-bold text-[#1a2744]">Complaints</th>
                    <th className="px-4 py-3 text-center font-bold text-[#1a2744]">Platform Usage</th>
                  </tr>
                </thead>
                <tbody>
                  {departmentAnalysis.map((dept, idx) => (
                    <motion.tr
                      key={idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      className="border-b border-amber-100 hover:bg-amber-50 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-[#1a2744]">{dept.dept}</td>
                      <td className="px-4 py-3 text-center text-[#1a2744]">
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold">
                          {dept.requests}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-[#1a2744]">
                        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 font-semibold">
                          {dept.notes}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-[#1a2744]">
                        <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 font-semibold">
                          {dept.complaints}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-24 h-2 rounded-full bg-amber-200 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                              style={{ width: dept.usage }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold text-[#1a2744]">{dept.usage}</span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
