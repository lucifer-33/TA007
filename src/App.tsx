"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "motion/react"
import { AuthProvider, useAuth } from "./context/AuthContext"
import { LoginScreen } from "./components/LoginScreen"
import { StudentDashboard } from "./components/StudentDashboard"
import { StaffDashboard } from "./components/StaffDashboard"
import { AdminDashboard } from "./components/AdminDashboard"
import { StudySpaceFinder } from "./components/StudySpaceFinder"
import { Complaints } from "./components/Complaints"
import { FloatingAIAssistant } from "./components/FloatingAIAssistant"
import { LogOut, LayoutDashboard, Building2, MessageSquare, ChevronDown } from "lucide-react"
import { studentDatabase } from "./data/mockDatabase"

type ViewType = "dashboard" | "spaces" | "complaints"

function AppContent() {
  const { isLoggedIn, user, logout } = useAuth()
  const [currentView, setCurrentView] = useState<ViewType>("dashboard")
  const [showUserMenu, setShowUserMenu] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)

  const handleLogout = () => {
    logout()
    setCurrentView("dashboard")
  }

  const navItems =
    user?.role === "admin"
      ? [{ id: "dashboard" as ViewType, label: "Dashboard", icon: LayoutDashboard }]
      : user?.role === "staff"
        ? [
          { id: "dashboard" as ViewType, label: "Dashboard", icon: LayoutDashboard },
          { id: "spaces" as ViewType, label: "Campus Spaces", icon: Building2 },
        ]
        : [
          { id: "dashboard" as ViewType, label: "Dashboard", icon: LayoutDashboard },
          { id: "spaces" as ViewType, label: "Study Spaces", icon: Building2 },
          { id: "complaints" as ViewType, label: "Complaints", icon: MessageSquare },
        ]

  if (!isLoggedIn || !user) {
    return <LoginScreen />
  }

  const renderDashboard = () => {
    if (currentView !== "dashboard") {
      if (currentView === "spaces") {
        // Cast staff to faculty for StudySpaceFinder compatibility
        const spaceFinderRole = user.role === "staff" ? "faculty" : user.role
        return <StudySpaceFinder userRole={spaceFinderRole as "student" | "faculty" | "admin" | null} />
      } else if (currentView === "complaints") {
        const studentData = studentDatabase.find((s) => s.id === user.collegeId)
        return (
          <Complaints
            studentId={user.collegeId}
            studentName={studentData?.name || user.name || "Student"}
            department={studentData?.branch || "General"}
          />
        )
      }
    }

    switch (user.role) {
      case "admin":
        return <AdminDashboard />
      case "staff":
        return <StaffDashboard />
      case "student":
      default:
        return <StudentDashboard />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-500 to-blue-500">
      {/* Navigation Header */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-cream/80 border-b border-amber-200/60 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <motion.div whileHover={{ scale: 1.02 }} className="flex items-center gap-3">
              <img src="/logo-new.png" alt="Campus Chaos" className="w-12 h-12 object-contain rounded-lg" />
              <div>
                <h1 className="text-xl font-bold text-[#1a2744]">Campus Chaos Coordinator</h1>
                <p className="text-xs text-[#1a2744]/70 font-medium">The Campus Brain</p>
              </div>
            </motion.div>

            {/* Navigation Items + User Menu */}
            <div className="flex items-center gap-4">
              {/* Navigation */}
              <div className="flex items-center gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = currentView === item.id
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => setCurrentView(item.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`relative px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${isActive ? "text-white shadow-lg" : "text-[#1a2744] hover:bg-amber-100/60"
                        }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="navBackground"
                          className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl -z-10"
                        />
                      )}
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-semibold">{item.label}</span>
                    </motion.button>
                  )
                })}
              </div>

              <div className="relative" ref={userMenuRef}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 transition-all text-[#1a2744]"
                >
                  <div>
                    <p className="text-sm font-bold">{user?.name || user?.collegeId}</p>
                    <p className="text-xs text-[#1a2744]/70 capitalize">{user?.role}</p>
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </motion.button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-gray-200">
                      <p className="font-bold text-[#1a2744]">{user?.name}</p>
                      <p className="text-xs text-gray-600">{user?.email}</p>
                      <p className="text-xs text-gray-500 mt-1">ID: {user?.collegeId}</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-3 text-left flex items-center gap-2 hover:bg-red-50 text-red-600 font-semibold transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="pt-28 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderDashboard()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating AI Assistant - Available on all pages */}
      {user?.role === "student" && (
        <FloatingAIAssistant
          studentId={user.collegeId}
          userName={studentDatabase.find((s) => s.id === user.collegeId)?.name || user.name}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
