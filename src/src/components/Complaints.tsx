"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    MessageSquare,
    Send,
    AlertCircle,
    CheckCircle2,
    Clock,
    Eye,
    EyeOff,
    Paperclip,
    X,
    Filter,
} from "lucide-react"
import { submitComplaint } from "../services/realtimeService"
import { useComplaints } from "../hooks/useRealtimeData"
import type { Complaint } from "../types/firebase"
import { Timestamp } from "firebase/firestore"

interface ComplaintsProps {
    studentId: string
    studentName: string
    department: string
}

export function Complaints({ studentId, studentName, department }: ComplaintsProps) {
    const [activeTab, setActiveTab] = useState<"submit" | "history">("submit")
    const [category, setCategory] = useState<Complaint["category"]>("academic")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [isAnonymous, setIsAnonymous] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitSuccess, setSubmitSuccess] = useState(false)

    // Get user's complaints
    const { data: allComplaints, loading } = useComplaints()
    const myComplaints = allComplaints.filter(
        (c) => !c.isAnonymous && c.studentId === studentId
    )

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            await submitComplaint({
                submittedBy: isAnonymous ? "anonymous" : studentId,
                studentName: isAnonymous ? null : studentName,
                studentId: isAnonymous ? null : studentId,
                department,
                category,
                title,
                description,
                isAnonymous,
                status: "open",
                priority: "medium",
            })

            setSubmitSuccess(true)
            setTitle("")
            setDescription("")

            setTimeout(() => {
                setSubmitSuccess(false)
                setActiveTab("history")
            }, 2000)
        } catch (error) {
            console.error("Error submitting complaint:", error)
            alert("Failed to submit complaint. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "open":
                return "from-red-500 to-orange-500"
            case "in-progress":
                return "from-yellow-500 to-amber-500"
            case "resolved":
                return "from-green-500 to-teal-500"
            default:
                return "from-gray-500 to-gray-600"
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "open":
                return <AlertCircle className="w-4 h-4" />
            case "in-progress":
                return <Clock className="w-4 h-4" />
            case "resolved":
                return <CheckCircle2 className="w-4 h-4" />
            default:
                return <MessageSquare className="w-4 h-4" />
        }
    }

    return (
        <div>
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <h2 className="text-4xl font-bold text-[#1a2744] mb-2">Complaints & Feedback</h2>
                <p className="text-[#1a2744]/70 text-lg">Report issues or submit feedback anonymously</p>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-3 mb-6">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab("submit")}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === "submit"
                            ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg"
                            : "bg-white/80 text-[#1a2744] border-2 border-orange-200"
                        }`}
                >
                    <MessageSquare className="w-4 h-4 inline-block mr-2" />
                    Submit Complaint
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab("history")}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === "history"
                            ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg"
                            : "bg-white/80 text-[#1a2744] border-2 border-orange-200"
                        }`}
                >
                    <Clock className="w-4 h-4 inline-block mr-2" />
                    My Complaints ({myComplaints.length})
                </motion.button>
            </div>

            <AnimatePresence mode="wait">
                {/* Submit Tab */}
                {activeTab === "submit" && (
                    <motion.div
                        key="submit"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl"
                    >
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Category Selection */}
                            <div>
                                <label className="block text-[#1a2744] font-semibold mb-3">Category</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {(["academic", "facility", "administrative", "other"] as const).map((cat) => (
                                        <motion.button
                                            key={cat}
                                            type="button"
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setCategory(cat)}
                                            className={`px-4 py-3 rounded-xl font-semibold capitalize transition-all ${category === cat
                                                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg"
                                                    : "bg-white border-2 border-orange-200 text-[#1a2744]"
                                                }`}
                                        >
                                            {cat}
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            {/* Title */}
                            <div>
                                <label className="block text-[#1a2744] font-semibold mb-2">Title</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Brief title for your complaint"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-500 outline-none"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-[#1a2744] font-semibold mb-2">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Describe your complaint in detail..."
                                    required
                                    rows={6}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-500 outline-none resize-none"
                                />
                            </div>

                            {/* Anonymous Toggle */}
                            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200">
                                <div className="flex items-center gap-3">
                                    {isAnonymous ? (
                                        <EyeOff className="w-5 h-5 text-purple-600" />
                                    ) : (
                                        <Eye className="w-5 h-5 text-purple-600" />
                                    )}
                                    <div>
                                        <p className="font-semibold text-[#1a2744]">Submit Anonymously</p>
                                        <p className="text-sm text-[#1a2744]/70">
                                            Your identity will not be shared
                                        </p>
                                    </div>
                                </div>
                                <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setIsAnonymous(!isAnonymous)}
                                    className={`w-14 h-8 rounded-full transition-all ${isAnonymous ? "bg-purple-500" : "bg-gray-300"
                                        }`}
                                >
                                    <motion.div
                                        animate={{ x: isAnonymous ? 24 : 0 }}
                                        className="w-6 h-6 bg-white rounded-full shadow-lg ml-1"
                                    />
                                </motion.button>
                            </div>

                            {/* Submit Button */}
                            <motion.button
                                type="submit"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                disabled={isSubmitting}
                                className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 ${submitSuccess
                                        ? "bg-gradient-to-r from-green-500 to-teal-500"
                                        : "bg-gradient-to-r from-orange-500 to-amber-500"
                                    } disabled:opacity-50`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                                            <Send className="w-5 h-5" />
                                        </motion.div>
                                        Submitting...
                                    </>
                                ) : submitSuccess ? (
                                    <>
                                        <CheckCircle2 className="w-5 h-5" />
                                        Submitted Successfully!
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        Submit Complaint
                                    </>
                                )}
                            </motion.button>
                        </form>
                    </motion.div>
                )}

                {/* History Tab */}
                {activeTab === "history" && (
                    <motion.div
                        key="history"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                    >
                        {loading ? (
                            <div className="text-center py-12">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 1 }}
                                    className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"
                                />
                                <p className="text-[#1a2744]/70 mt-4">Loading complaints...</p>
                            </div>
                        ) : myComplaints.length === 0 ? (
                            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 text-center shadow-2xl">
                                <MessageSquare className="w-16 h-16 text-orange-300 mx-auto mb-4" />
                                <h3 className="text-2xl font-bold text-[#1a2744] mb-2">No Complaints Yet</h3>
                                <p className="text-[#1a2744]/70">Submit your first complaint to see it here</p>
                            </div>
                        ) : (
                            myComplaints.map((complaint, idx) => (
                                <motion.div
                                    key={complaint.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span
                                                    className={`px-3 py-1 rounded-full bg-gradient-to-r ${getStatusColor(
                                                        complaint.status
                                                    )} text-white text-xs font-bold flex items-center gap-1`}
                                                >
                                                    {getStatusIcon(complaint.status)}
                                                    {complaint.status.toUpperCase()}
                                                </span>
                                                <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold capitalize">
                                                    {complaint.category}
                                                </span>
                                            </div>
                                            <h3 className="text-xl font-bold text-[#1a2744] mb-2">{complaint.title}</h3>
                                            <p className="text-[#1a2744]/70 mb-3">{complaint.description}</p>
                                            <p className="text-sm text-[#1a2744]/50">
                                                Submitted: {complaint.submittedAt.toDate().toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    {complaint.response && (
                                        <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-green-50 to-teal-50 border-2 border-green-200">
                                            <p className="text-sm font-semibold text-green-700 mb-1">Admin Response:</p>
                                            <p className="text-sm text-gray-700">{complaint.response}</p>
                                        </div>
                                    )}
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
