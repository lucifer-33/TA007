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
import { LogOut, LayoutDashboard, Building2, MessageSquare, ChevronDown, Menu, X } from "lucide-react"
import { studentDatabase } from "./data/mockDatabase"

type ViewType = "dashboard" | "spaces" | "complaints"

function AppContent() {
  const { isLoggedIn, user, logout } = useAuth()
  const [currentView, setCurrentView] = useState<ViewType>("dashboard")
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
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
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo - Responsive */}
            <motion.div whileHover={{ scale: 1.02 }} className="flex items-center gap-2 sm:gap-3">
              <img src="/logo-new.png" alt="Campus Chaos" className="w-10 h-10 sm:w-12 sm:h-12 object-contain rounded-lg" />
              <div className="hidden sm:block">
                <h1 className="text-base sm:text-xl font-bold text-[#1a2744]">Campus Chaos Coordinator</h1>
                <p className="text-xs text-[#1a2744]/70 font-medium">The Campus Brain</p>
              </div>
              <div className="sm:hidden">
                <h1 className="text-sm font-bold text-[#1a2744]">C³</h1>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-3 lg:gap-4">
              {/* Navigation Items */}
              <div className="flex items-center gap-1.5 lg:gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = currentView === item.id
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => setCurrentView(item.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`relative px-3 lg:px-4 py-2 lg:py-2.5 rounded-lg lg:rounded-xl transition-all flex items-center gap-1.5 lg:gap-2 ${isActive ? "text-white shadow-lg" : "text-[#1a2744] hover:bg-amber-100/60"
                        }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="navBackground"
                          className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-600 rounded-lg lg:rounded-xl -z-10"
                        />
                      )}
                      <Icon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                      <span className="text-xs lg:text-sm font-semibold">{item.label}</span>
                    </motion.button>
                  )
                })}
              </div>

              {/* User Menu */}
              <div className="relative" ref={userMenuRef}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 lg:px-4 py-2 lg:py-2.5 rounded-lg lg:rounded-xl bg-white/20 hover:bg-white/30 transition-all text-[#1a2744]"
                >
                  <div>
                    <p className="text-xs lg:text-sm font-bold">{user?.name || user?.collegeId}</p>
                    <p className="text-xs text-[#1a2744]/70 capitalize">{user?.role}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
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

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-all text-[#1a2744]"
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </motion.button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          <AnimatePresence>
            {showMobileMenu && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden border-t border-amber-200/60 py-3"
              >
                {/* Mobile Navigation Items */}
                <div className="space-y-1 mb-3">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = currentView === item.id
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setCurrentView(item.id)
                          setShowMobileMenu(false)
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg" : "text-[#1a2744] hover:bg-amber-100/60"
                          }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-semibold">{item.label}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Mobile User Info & Logout */}
                <div className="pt-3 border-t border-amber-200/60">
                  <div className="px-3 py-2 mb-2">
                    <p className="text-sm font-bold text-[#1a2744]">{user?.name || user?.collegeId}</p>
                    <p className="text-xs text-[#1a2744]/70 capitalize">{user?.role}</p>
                    <p className="text-xs text-[#1a2744]/60 mt-1">ID: {user?.collegeId}</p>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout()
                      setShowMobileMenu(false)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-semibold transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="pt-20 sm:pt-28 pb-6 sm:pb-8 px-3 sm:px-4 lg:px-8 max-w-7xl mx-auto">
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
