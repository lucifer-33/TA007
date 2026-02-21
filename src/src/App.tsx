"use client"

import React, { useState, useRef, Suspense } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AuthProvider, useAuth } from "./context/AuthContext"
import { LoginScreen } from "./components/LoginScreen"
import { ErrorBoundary } from "./components/ErrorBoundary"
import { StudySpaceFinder } from "./components/StudySpaceFinder"
import { Complaints } from "./components/Complaints"
import { FloatingAIAssistant } from "./components/FloatingAIAssistant"
import { ThreeDBackground } from "./components/ThreeDBackground"
import { LogOut, LayoutDashboard, Building2, MessageSquare, ChevronDown, Menu, X } from "lucide-react"
import { studentDatabase } from "./data/mockDatabase"

// Lazy load dashboards to isolate crashes and reduce initial bundle size
const StudentDashboard = React.lazy(() => import("./components/StudentDashboard").then(module => ({ default: module.StudentDashboard })))
const StaffDashboard = React.lazy(() => import("./components/StaffDashboard").then(module => ({ default: module.StaffDashboard })))
const AdminDashboard = React.lazy(() => import("./components/AdminDashboard").then(module => ({ default: module.AdminDashboard })))

type ViewType = "dashboard" | "spaces" | "complaints"

function AppContent() {
  const { isLoggedIn, user, logout, loading } = useAuth()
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        <span className="ml-3 text-gray-600">Initializing App...</span>
      </div>
    )
  }

  if (!isLoggedIn || !user) {
    return <LoginScreen />
  }

  const LoadingFallback = () => (
    <div className="flex flex-col items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-4"></div>
      <p className="text-gray-600 font-medium">Loading Dashboard...</p>
    </div>
  )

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

    return (
      <Suspense fallback={<LoadingFallback />}>
        {user.role === 'admin' && (
          <ErrorBoundary key="admin" fallback={<div className="p-8 text-center text-red-600">Failed to load Admin Dashboard. Please reload.</div>}>
            <AdminDashboard />
          </ErrorBoundary>
        )}
        {user.role === 'staff' && (
          <ErrorBoundary key="staff" fallback={<div className="p-8 text-center text-red-600">Failed to load Staff Dashboard. Please reload.</div>}>
            <StaffDashboard />
          </ErrorBoundary>
        )}
        {/* Default to Student if role is student or unknown (fallback safety) */}
        {(user.role === 'student' || (user.role !== 'admin' && user.role !== 'staff')) && (
          <ErrorBoundary key="student" fallback={<div className="p-8 text-center text-red-600">Failed to load Student Dashboard. Please reload.</div>}>
            <StudentDashboard />
          </ErrorBoundary>
        )}
      </Suspense>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #fb923c, #f59e0b, #3b82f6)',
      position: 'relative',
      perspective: '1000px'
    }}>
      {/* 3D Background Layer */}
      <ThreeDBackground />

      {/* Navigation Header */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: 'rgba(254, 249, 243, 0.8)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(253, 230, 138, 0.6)',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '4rem' }}>
            {/* Logo */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              onClick={() => setCurrentView("dashboard")}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
            >
              <img src="/logo-new.png" alt="Campus Chaos" style={{ width: '3rem', height: '3rem', objectFit: 'contain', borderRadius: '0.5rem' }} />
              <div>
                <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1a2744', margin: 0 }}>Campus Chaos Coordinator</h1>
                <p style={{ fontSize: '0.75rem', color: '#1a2744', opacity: 0.7, fontWeight: 500, margin: 0 }}>The Campus Brain</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* Navigation Items */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = currentView === item.id
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => setCurrentView(item.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      style={{
                        position: 'relative',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: isActive ? 'linear-gradient(to right, #f59e0b, #dc2626)' : 'transparent',
                        color: isActive ? 'white' : '#1a2744',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        transition: 'all 0.2s'
                      }}
                    >
                      <Icon style={{ width: '1rem', height: '1rem' }} />
                      <span>{item.label}</span>
                    </motion.button>
                  )
                })}
              </div>

              {/* User Menu */}
              <div style={{ position: 'relative' }} ref={userMenuRef}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '0.5rem',
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: '#1a2744',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: 'bold', margin: 0 }}>{user?.name || user?.collegeId}</p>
                    <p style={{ fontSize: '0.75rem', color: '#1a2744', opacity: 0.7, margin: 0, textTransform: 'capitalize' }}>{user?.role}</p>
                  </div>
                  <ChevronDown style={{ width: '1rem', height: '1rem' }} />
                </motion.button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '100%',
                      marginTop: '0.5rem',
                      width: '12rem',
                      background: 'white',
                      borderRadius: '0.75rem',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                      zIndex: 50,
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ padding: '1rem', borderBottom: '1px solid #e5e7eb' }}>
                      <p style={{ fontWeight: 'bold', color: '#1a2744', margin: 0 }}>{user?.name}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>{user?.email}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem', margin: 0 }}>ID: {user?.collegeId}</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: '#fef2f2',
                        color: '#dc2626',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <LogOut style={{ width: '1rem', height: '1rem' }} />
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
      <div style={{ paddingTop: '5rem', paddingBottom: '2rem', paddingLeft: '1rem', paddingRight: '1rem', maxWidth: '1280px', margin: '0 auto' }}>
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
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  )
}
