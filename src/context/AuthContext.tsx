"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import * as authService from "../services/authService"

export type UserRole = "student" | "staff" | "admin"

interface User {
  id: string
  collegeId: string
  role: UserRole
  name: string
  email?: string
  phone?: string
  profile?: any
}

interface AuthContextType {
  isLoggedIn: boolean
  user: User | null
  session: any
  login: (collegeId: string, password: string, role: UserRole) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    checkSession()

    // Subscribe to Firebase auth state changes
    const unsubscribe = authService.onAuthStateChange((event: string, sess: any) => {
      console.log('Auth state changed:', event)
      if (event === 'SIGNED_IN' && sess) {
        setSession(sess)
        setIsLoggedIn(true)
      } else if (event === 'SIGNED_OUT') {
        setSession(null)
        setIsLoggedIn(false)
        setUser(null)
      }
    })

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe()
      }
    }
  }, [])

  const checkSession = async () => {
    try {
      const currentSession = await authService.getSession()
      if (currentSession && currentSession.user) {
        setSession(currentSession)
        setIsLoggedIn(true)
        const u = currentSession.user
        setUser({
          id: u.uid || u.id || '',
          collegeId: u.collegeId || u.email || '',
          role: u.role || 'student',
          name: u.displayName || u.name || '',
          email: u.email,
        })
      }
    } catch (error) {
      console.error('Session check error:', error)
    } finally {
      setLoading(false)
    }
  }

  const login = async (collegeId: string, password: string, role: UserRole) => {
    try {
      setLoading(true)
      const result = await authService.login({ collegeId, password, role })

      if (result.success && result.user) {
        const userData: User = {
          id: result.user.uid || result.user.id || collegeId,
          collegeId: result.user.collegeId || collegeId,
          role,
          name: result.user.displayName || result.user.name || collegeId,
          email: result.user.email,
          phone: result.user.phone,
          profile: result.user.profile || result.user,
        }

        setUser(userData)
        setSession(result.session || { user: result.user })
        setIsLoggedIn(true)
        return { success: true }
      } else {
        return { success: false, error: result.error || 'Login failed' }
      }
    } catch (error: any) {
      console.error('Login error:', error)
      return { success: false, error: error.message || 'Login failed' }
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      setLoading(true)
      await authService.logout()
      setUser(null)
      setSession(null)
      setIsLoggedIn(false)
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, session, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
