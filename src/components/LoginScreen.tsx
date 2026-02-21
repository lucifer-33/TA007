"use client"

import type React from "react"
import { useState, useMemo, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { GraduationCap, Users, Shield, ArrowRight, AlertCircle, Loader2, CheckCircle2 } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { studentDatabase, staffDatabase } from "../data/mockDatabase"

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
    (e: React.FormEvent) => {
      e.preventDefault()
      setError("")
      setIsLoading(true)

      if (!collegeId.trim()) {
        setError("Please enter your ID")
        setIsLoading(false)
        return
      }

      if (!userName && selectedRole !== "admin") {
        setError("Invalid ID for selected role")
        setIsLoading(false)
        return
      }

      if (password !== "12345") {
        setError("Invalid password")
        setIsLoading(false)
        return
      }

      // Optimistic UI - immediate login without delay
      requestAnimationFrame(() => {
        login(collegeId.toUpperCase(), selectedRole)
        setIsLoading(false)
      })
    },
    [collegeId, password, selectedRole, userName, login]
  )

  // Optimized role change handler
  const handleRoleChange = useCallback((role: UserRole) => {
    setSelectedRole(role)
    setError("")
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-500 to-blue-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        {/* Main Card */}
        <div className="backdrop-blur-3xl bg-white/20 border border-white/30 rounded-3xl p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 100 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto mb-4 shadow-lg"
            >
              <span className="text-white font-bold text-3xl">C³</span>
            </motion.div>
            <h1 className="text-3xl font-bold text-white mb-2">Campus Chaos Coordinator</h1>
            <p className="text-white/80">The Campus Brain</p>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {roles.map((role) => {
              const Icon = role.icon
              const isSelected = selectedRole === role.id
              return (
                <motion.button
                  key={role.id}
                  onClick={() => handleRoleChange(role.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative p-4 rounded-2xl transition-all ${isSelected ? "bg-white/30 shadow-xl" : "bg-white/10 hover:bg-white/15"
                    }`}
                >
                  <motion.div
                    initial={false}
                    animate={isSelected ? { opacity: 0.3 } : { opacity: 0 }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white to-transparent"
                  />
                  <div className="relative z-10">
                    <Icon className="w-8 h-8 mx-auto mb-2 text-white" />
                    <h3 className="font-bold text-sm text-white">{role.label}</h3>
                    <p className="text-xs text-white/70">{role.desc}</p>
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ID Input with Name Display */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
              <label className="block text-white/90 font-semibold mb-2">
                {selectedRole === "student" ? "BT ID" : selectedRole === "staff" ? "Faculty Code" : "Admin ID"}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={collegeId}
                  onChange={(e) => setCollegeId(e.target.value.toUpperCase())}
                  placeholder={selectedRole === "student" ? "BT240002DS" : selectedRole === "staff" ? "AAV" : "admin001"}
                  className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                  autoComplete="off"
                />
                {/* Name Badge - Shows dynamically as user types */}
                <AnimatePresence>
                  {userName && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="absolute -top-3 left-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {userName}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Password Input */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
              <label className="block text-white/90 font-semibold mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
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
                  className="flex items-center gap-2 p-3 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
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
              className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  Login <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Demo Credentials */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 p-4 rounded-xl bg-white/10 border border-white/20"
          >
            <p className="text-white/80 text-xs font-semibold mb-2">Demo Credentials:</p>
            <div className="space-y-1 text-xs text-white/70">
              <p>
                <span className="font-semibold">Student:</span> BT240002DS (Aarav Sharma)
              </p>
              <p>
                <span className="font-semibold">Staff:</span> AAV (Dr. Anjali Arora Vaidya)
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
