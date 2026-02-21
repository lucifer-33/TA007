"use client"

import type React from "react"
import { useState, useMemo, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { GraduationCap, Users, Shield, ArrowRight, AlertCircle, Loader2, CheckCircle2 } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { studentDatabase, staffDatabase } from "../data/mockDatabase"
import { ThreeDBackground } from "./ThreeDBackground"

type UserRole = "student" | "staff" | "admin"

interface LoginScreenProps {
  onLogin?: (collegeId: string, role: UserRole) => void
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const { login } = useAuth()
  const [collegeId, setCollegeId] = useState("")
  const [password, setPassword] = useState("")
  const [selectedRole, setSelectedRole] = useState<UserRole>("student")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Real-time name lookup with memoization for performance
  const userName = useMemo(() => {
    const trimmedId = collegeId.trim().toUpperCase()
    if (!trimmedId) return null

    if (selectedRole === "student") {
      const student = studentDatabase.find((s) => s.id === trimmedId)
      return student ? student.name : null
    } else if (selectedRole === "staff") {
      const staff = staffDatabase.find((s) => s.id === trimmedId)
      return staff ? staff.name : null
    } else if (selectedRole === "admin") {
      // Admin lookup
      if (trimmedId === "ADMIN001") return "System Administrator"
      return null
    }
    return null
  }, [collegeId, selectedRole])

  const roles = [
    {
      id: "student" as UserRole,
      label: "Student",
      icon: GraduationCap,
      gradient: "from-amber-500 to-orange-600",
      desc: "Access classes & spaces",
    },
    {
      id: "staff" as UserRole,
      label: "Staff / Faculty",
      icon: Users,
      gradient: "from-orange-500 to-amber-600",
      desc: "Manage courses & uploads",
    },
    {
      id: "admin" as UserRole,
      label: "Admin",
      icon: Shield,
      gradient: "from-blue-500 to-teal-600",
      desc: "System oversight",
    },
  ]

  // Optimized submit handler
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setError("")
      setIsLoading(true)

      if (!collegeId.trim()) {
        setError("Please enter your ID")
        setIsLoading(false)
        return
      }

      if (!password.trim()) {
        setError("Please enter your password")
        setIsLoading(false)
        return
      }

      // Login with Supabase Auth
      try {
        const result = await login(collegeId.toUpperCase(), password, selectedRole)

        if (!result.success) {
          setError(result.error || "Login failed")
          setIsLoading(false)
        }
        // If successful, auth context will handle the state update
      } catch (err: any) {
        setError(err.message || "An error occurred during login")
        setIsLoading(false)
      }
    },
    [collegeId, password, selectedRole, login]
  )

  // Optimized role change handler
  const handleRoleChange = useCallback((role: UserRole) => {
    setSelectedRole(role)
    setError("")
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-500 to-blue-500 flex items-center justify-center p-3 sm:p-4 md:p-6" style={{ perspective: '1000px' }}>
      {/* 3D Background Layer */}
      <ThreeDBackground />

      <motion.div
        initial={{ opacity: 0, y: 20, rotateX: 10 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
        style={{
          position: 'relative',
          zIndex: 10,
          transformStyle: 'preserve-3d'
        }}
      >
        {/* Main Card */}
        <div
          className="backdrop-blur-3xl bg-white/20 border border-white/30 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl smooth-resize"
          style={{
            transform: 'translateZ(50px)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 50px rgba(251, 146, 60, 0.3)',
          }}
        >
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 100 }}
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg"
            >
              <span className="text-white font-bold text-2xl sm:text-3xl">C³</span>
            </motion.div>
            <h1 className="text-2xl sm:text-3xl md:text-3xl font-bold text-white mb-2">Campus Chaos Coordinator</h1>
            <p className="text-sm sm:text-base text-white/80">The Campus Brain</p>
          </div>

          {/* Role Selection - Responsive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mb-6 sm:mb-8">
            {roles.map((role) => {
              const Icon = role.icon
              const isSelected = selectedRole === role.id
              return (
                <motion.button
                  key={role.id}
                  onClick={() => handleRoleChange(role.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all touch-target ${isSelected ? "bg-white/30 shadow-xl" : "bg-white/10 hover:bg-white/15"
                    }`}
                >
                  <motion.div
                    initial={false}
                    animate={isSelected ? { opacity: 0.3 } : { opacity: 0 }}
                    className="absolute inset-0 rounded-xl sm:rounded-2xl bg-gradient-to-br from-white to-transparent"
                  />
                  <div className="relative z-10">
                    <Icon className="w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-1 sm:mb-2 text-white" />
                    <h3 className="font-bold text-xs sm:text-sm text-white">{role.label}</h3>
                    <p className="text-xs text-white/70 hidden sm:block">{role.desc}</p>
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            {/* ID Input with Name Display */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
              <label className="block text-white/90 font-semibold mb-2 text-sm sm:text-base">
                {selectedRole === "student" ? "BT ID" : selectedRole === "staff" ? "Faculty Code" : "Admin ID"}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={collegeId}
                  onChange={(e) => setCollegeId(e.target.value.toUpperCase())}
                  placeholder={selectedRole === "student" ? "BT240002DS" : selectedRole === "staff" ? "AAV" : "admin001"}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                  autoComplete="off"
                />
                {/* Name Badge - Shows dynamically as user types */}
                <AnimatePresence>
                  {userName && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="absolute -top-2 sm:-top-3 left-2 sm:left-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-lg flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      <span className="hidden sm:inline">{userName}</span>
                      <span className="sm:hidden">{userName.split(' ')[0]}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Password Input */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
              <label className="block text-white/90 font-semibold mb-2 text-sm sm:text-base">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
              />
              <p className="text-xs text-white/60 mt-1">(Demo Password: 12345)</p>
            </motion.div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm"
                >
                  <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
              type="submit"
              className="w-full mt-4 sm:mt-6 py-2.5 sm:py-3 text-sm sm:text-base rounded-lg sm:rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 touch-target"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  Login <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Demo Credentials */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-white/10 border border-white/20"
          >
            <p className="text-white/80 text-xs sm:text-xs font-semibold mb-2">Demo Credentials:</p>
            <div className="space-y-0.5 sm:space-y-1 text-xs text-white/70">
              <p>
                <span className="font-semibold">Student:</span> BT240002DS <span className="hidden sm:inline">(Aarav Sharma)</span>
              </p>
              <p>
                <span className="font-semibold">Staff:</span> AAV <span className="hidden sm:inline">(Dr. Anjali Arora Vaidya)</span>
              </p>
              <p>
                <span className="font-semibold">Admin:</span> admin001
              </p>
              <p>
                <span className="font-semibold">Password:</span> 12345
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
