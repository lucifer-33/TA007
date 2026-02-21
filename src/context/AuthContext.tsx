"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { studentDatabase, staffDatabase } from "../data/mockDatabase"

export type UserRole = "student" | "staff" | "admin"

interface User {
  id: string
  collegeId: string
  role: UserRole
  name: string
  email?: string
  phone?: string
}

interface AuthContextType {
  isLoggedIn: boolean
  user: User | null
  login: (collegeId: string, role: UserRole) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const VALID_STUDENTS = [
  "BT240002DS",
  "BT240003DS",
  "BT240004DS",
  "BT240005DS",
  "BT240006DS",
  "BT240007DS",
  "BT240008DS",
  "BT240009DS",
  "BT240010DS",
  "BT240011DS",
  "BT240012DS",
  "BT240013DS",
  "BT240014DS",
  "BT240015DS",
  "BT240016DS",
  "BT240017DS",
  "BT240018DS",
  "BT240019DS",
  "BT240020DS",
  "BT240021DS",
  "BT240022DS",
  "BT240023DS",
  "BT240024DS",
  "BT240025DS",
  "BT240026DS",
  "BT240027DS",
  "BT240028DS",
  "BT240029DS",
  "BT240030DS",
  "BT240031DS",
  "BT240032DS",
  "BT240033DS",
  "BT240034DS",
  "BT240035DS",
  "BT240036DS",
  "BT240037DS",
  "BT240038DS",
  "BT240039DS",
  "BT240040DS",
  "BT240041DS",
  "BT240042DS",
  "BT240043DS",
  "BT240044DS",
  "BT240045DS",
  "BT240046DS",
  "BT240047DS",
  "BT240048DS",
  "BT240049DS",
  "BT240050DS",
  "BT240051DS",
  "BT240052DS",
  "BT240053DS",
  "BT240054DS",
  "BT240055DS",
  "BT240056DS",
  "BT240057DS",
  "BT240058DS",
  "BT240060DS",
  "BT240061DS",
  "BT240062DS",
]

const VALID_STAFF = [
  "AAV",
  "APN",
  "CAK",
  "CPP",
  "CSB",
  "CT",
  "GT",
  "HAK",
  "JBM",
  "KKM",
  "MMB",
  "MMW",
  "NAP",
  "NB",
  "NDN",
  "NP",
  "NSB",
  "RBS",
  "RKP",
  "RS",
  "SA",
  "SB",
  "SJ",
  "SVW",
  "USS",
  "VGV",
]

const VALID_ADMINS = ["admin001", "admin002"]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)

  const login = (collegeId: string, role: UserRole) => {
    const loggedInUser = loginUser(collegeId, role)
    if (loggedInUser) {
      setUser(loggedInUser)
      setIsLoggedIn(true)
      setAuthError(null)
    } else {
      setAuthError(`Invalid credentials for ${role} role`)
      setIsLoggedIn(false)
      setUser(null)
    }
  }

  const logout = () => {
    setUser(null)
    setIsLoggedIn(false)
    setAuthError(null)
  }

  return <AuthContext.Provider value={{ isLoggedIn, user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

const loginUser = (collegeId: string, role: UserRole): User | null => {
  if (role === "student") {
    const student = studentDatabase.find((s) => s.id.toUpperCase() === collegeId.toUpperCase())
    if (student) {
      return {
        id: student.id,
        collegeId: student.id,
        role: "student",
        name: student.name,
        email: student.email,
        phone: student.phone,
      }
    }
  } else if (role === "staff") {
    const staff = staffDatabase.find((s) => s.id.toUpperCase() === collegeId.toUpperCase())
    if (staff) {
      return {
        id: staff.id,
        collegeId: staff.id,
        role: "staff",
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
      }
    }
  } else if (role === "admin") {
    if (collegeId === "admin001" || collegeId === "admin002") {
      return {
        id: collegeId,
        collegeId,
        role: "admin",
        name: collegeId === "admin001" ? "Dr. Admin One" : "Dr. Admin Two",
        email: `${collegeId}@college.edu`,
      }
    }
  }
  return null
}
