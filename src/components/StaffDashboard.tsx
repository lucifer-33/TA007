"use client"

import { motion } from "framer-motion"
import { Calendar, Upload, Users, FileText, Clock, AlertCircle, Book, Eye, CheckSquare, CreditCard, Plus } from "lucide-react"
import { useState } from "react"
import { AttendanceMarker } from "./AttendanceMarker"
import { AttendanceHistory } from "./AttendanceHistory"
import { Timestamp } from "firebase/firestore"
import * as XLSX from "xlsx"
import { updateStudentFees } from "../services/realtimeService"

export function StaffDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "attendance" | "requests" | "schedule" | "notes" | "complaints" | "fees">("overview")
  const [markingAttendance, setMarkingAttendance] = useState(false)
  const [selectedClass, setSelectedClass] = useState<any>(null)

  // Fee Management State
  const [feeRecords, setFeeRecords] = useState<any[]>([])
  const [uploading, setUploading] = useState(false)
  const [showManualFeeModal, setShowManualFeeModal] = useState(false)
  const [manualFeeData, setManualFeeData] = useState({
    studentId: '',
    studentName: '',
    semester: 1,
    totalFee: 0,
    paidAmount: 0,
    dueDate: new Date().toISOString().split('T')[0]
  })

  // Manual Fee Entry Handler
  const handleManualFeeSubmit = async () => {
    if (!manualFeeData.studentId || manualFeeData.totalFee <= 0) {
      alert("Please enter valid Student ID and Total Fee")
      return
    }

    setUploading(true)
    try {
      const newRecord = {
        ...manualFeeData,
        status: manualFeeData.paidAmount >= manualFeeData.totalFee ? 'paid' : 'pending',
        dueDate: new Date(manualFeeData.dueDate).toISOString()
      }

      await updateStudentFees([newRecord])
      setFeeRecords(prev => [...prev, newRecord])
      setShowManualFeeModal(false)
      // Reset form
      setManualFeeData({
        studentId: '',
        studentName: '',
        semester: 1,
        totalFee: 0,
        paidAmount: 0,
        dueDate: new Date().toISOString().split('T')[0]
      })
      alert("Fee record added successfully!")
    } catch (e) {
      console.error(e)
      alert("Failed to add record")
    } finally {
      setUploading(false)
    }
  }

  // Excel Download Handler
  const handleDownloadExcel = () => {
    if (feeRecords.length === 0) {
      alert("No fee records to download")
      return
    }

    // Format data for Excel
    const excelData = feeRecords.map(record => ({
      'Student ID': record.studentId,
      'Student Name': record.studentName,
      'Semester': record.semester,
      'Total Fee': record.totalFee,
      'Paid Amount': record.paidAmount,
      'Balance': record.totalFee - record.paidAmount,
      'Status': record.status?.toUpperCase() || 'PENDING',
      'Due Date': record.dueDate ? new Date(record.dueDate).toLocaleDateString() : 'N/A'
    }))

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(excelData)

    // Auto-size columns
    const maxWidth = 20
    const columnWidths = Object.keys(excelData[0] || {}).map(() => ({ wch: maxWidth }))
    ws['!cols'] = columnWidths

    XLSX.utils.book_append_sheet(wb, ws, 'Fee Records')

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0]
    const filename = `Student_Fee_Report_${timestamp}.xlsx`

    // Trigger download
    XLSX.writeFile(wb, filename)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)

    const reader = new FileReader()
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result
        const wb = XLSX.read(bstr, { type: "binary" })
        const wsname = wb.SheetNames[0]
        const ws = wb.Sheets[wsname]
        const data = XLSX.utils.sheet_to_json(ws)

        // Transform data to match our schema
        const processedData = data.map((row: any) => ({
          studentId: row['Student ID'] || row['ID'],
          studentName: row['Name'] || row['Student Name'],
          semester: row['Semester'] || 1,
          totalFee: parseFloat(row['Total Fee'] || row['Amount'] || 0),
          paidAmount: parseFloat(row['Paid'] || row['Paid Amount'] || 0),
          dueDate: row['Due Date'] ? new Date(row['Due Date']).toISOString() : new Date().toISOString(),
          status: parseFloat(row['Paid'] || 0) >= parseFloat(row['Total Fee'] || 0) ? 'paid' : 'pending'
        }))

        // Verify and Filter valid records
        const validRecords = processedData.filter((r: any) => r.studentId && r.totalFee > 0)

        // Update System
        await updateStudentFees(validRecords)

        // Update Local View
        setFeeRecords(prev => [...prev, ...validRecords])
        alert(`Successfully imported ${validRecords.length} records!`)
      } catch (error) {
        console.error("Error processing file:", error)
        alert("Error processing Excel file. Please check the format.")
      } finally {
        setUploading(false)
      }
    }
    reader.readAsBinaryString(file)
  }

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
          { id: "fees", label: "Fees", icon: CreditCard },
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

      {/* Fees Tab */}
      {activeTab === "fees" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Fee Management Header & Stats */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-bold text-[#1a2744]">Student Fee Management</h3>
                <p className="text-[#1a2744]/70 mt-1">Manage student fee records and track payments</p>
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowManualFeeModal(true)}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Manual Record
                </motion.button>
                <div className="relative">
                  <input
                    type="file"
                    accept=".xlsx, .xls"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold flex items-center gap-2"
                  >
                    {uploading ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                      />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploading ? "Processing..." : "Bulk Upload Excel"}
                  </motion.button>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleDownloadExcel}
                  disabled={feeRecords.length === 0}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4 rotate-180" />
                  Download Report
                </motion.button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-100">
                <p className="text-blue-600 font-semibold mb-2">Total Expected Fees</p>
                <h4 className="text-3xl font-bold text-[#1a2744]">₹{feeRecords.reduce((sum, r) => sum + r.totalFee, 0).toLocaleString()}</h4>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border-2 border-green-100">
                <p className="text-green-600 font-semibold mb-2">Total Collected</p>
                <h4 className="text-3xl font-bold text-[#1a2744]">₹{feeRecords.reduce((sum, r) => sum + r.paidAmount, 0).toLocaleString()}</h4>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border-2 border-orange-100">
                <p className="text-orange-600 font-semibold mb-2">Pending Amount</p>
                <h4 className="text-3xl font-bold text-[#1a2744]">₹{feeRecords.reduce((sum, r) => sum + (r.totalFee - r.paidAmount), 0).toLocaleString()}</h4>
              </div>
            </div>

            {/* Fee Records Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-100">
                    <th className="text-left py-4 px-4 text-[#1a2744]/70 font-semibold">Student</th>
                    <th className="text-left py-4 px-4 text-[#1a2744]/70 font-semibold">Semester</th>
                    <th className="text-left py-4 px-4 text-[#1a2744]/70 font-semibold">Total Fee</th>
                    <th className="text-left py-4 px-4 text-[#1a2744]/70 font-semibold">Paid</th>
                    <th className="text-left py-4 px-4 text-[#1a2744]/70 font-semibold">Status</th>
                    <th className="text-left py-4 px-4 text-[#1a2744]/70 font-semibold">Due Date</th>
                    <th className="text-left py-4 px-4 text-[#1a2744]/70 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {feeRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-[#1a2744]/50">
                        No fee records found. Upload an Excel sheet to populate data.
                      </td>
                    </tr>
                  ) : (
                    feeRecords.map((record, idx) => (
                      <motion.tr
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <p className="font-bold text-[#1a2744]">{record.studentName}</p>
                          <p className="text-xs text-[#1a2744]/50">{record.studentId}</p>
                        </td>
                        <td className="py-4 px-4 text-[#1a2744]">{record.semester}</td>
                        <td className="py-4 px-4 font-mono text-[#1a2744]">₹{record.totalFee.toLocaleString()}</td>
                        <td className="py-4 px-4 font-mono text-green-600">₹{record.paidAmount.toLocaleString()}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${record.status === 'paid' ? 'bg-green-100 text-green-700' :
                            record.status === 'pending' ? 'bg-red-100 text-red-700' :
                              'bg-orange-100 text-orange-700'
                            }`}>
                            {record.status?.toUpperCase() || 'UNKNOWN'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-[#1a2744]/70 text-sm">
                          {new Date(record.dueDate).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4">
                          <button className="p-2 hover:bg-gray-100 rounded-lg text-blue-600">
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Manual Fee Entry Modal */}
      {showManualFeeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gray-100"
          >
            <h3 className="text-2xl font-bold text-[#1a2744] mb-6">Add Fee Record</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student ID</label>
                <input
                  type="text"
                  value={manualFeeData.studentId}
                  onChange={e => setManualFeeData({ ...manualFeeData, studentId: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. BT240001DS"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
                <input
                  type="text"
                  value={manualFeeData.studentName}
                  onChange={e => setManualFeeData({ ...manualFeeData, studentName: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Rahul Verma"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                  <input
                    type="number"
                    value={manualFeeData.semester}
                    onChange={e => setManualFeeData({ ...manualFeeData, semester: parseInt(e.target.value) })}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={manualFeeData.dueDate}
                    onChange={e => setManualFeeData({ ...manualFeeData, dueDate: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Fee (₹)</label>
                  <input
                    type="number"
                    value={manualFeeData.totalFee}
                    onChange={e => setManualFeeData({ ...manualFeeData, totalFee: parseFloat(e.target.value) })}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    value={manualFeeData.paidAmount}
                    onChange={e => setManualFeeData({ ...manualFeeData, paidAmount: parseFloat(e.target.value) })}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowManualFeeModal(false)}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleManualFeeSubmit}
                  disabled={uploading}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {uploading ? "Saving..." : "Save Record"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  )
}
