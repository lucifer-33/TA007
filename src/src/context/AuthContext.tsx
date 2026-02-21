"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import * as authService from "../services/authService"
import type { Session } from '@supabase/supabase-js'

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
  session: Session | null
  login: (collegeId: string, password: string, role: UserRole) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    checkSession()

    // Subscribe to auth state changes
    const { data: { subscription } } = authService.onAuthStateChange((event: any, session: Session | null) => {
      console.log('Auth state changed:', event, session)
      if (session) {
        setSession(session)
        setIsLoggedIn(true)
        // Note: User profile is set during login
      } else {
        setSession(null)
        setIsLoggedIn(false)
        setUser(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const checkSession = async () => {
    try {
      const currentSession = await authService.getSession()
      if (currentSession) {
        setSession(currentSession)
        setIsLoggedIn(true)
        // Try to restore user from session metadata
        const userMeta = currentSession.user.user_metadata
        if (userMeta) {
          setUser({
            id: currentSession.user.id,
            collegeId: userMeta.college_id || '',
            role: userMeta.role || 'student',
            name: userMeta.name || '',
            email: currentSession.user.email,
          })
        }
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

      if (result.success && result.user && result.session) {
        const userData: User = {
          id: result.user.id,
          collegeId,
          role,
          name: result.user.profile?.name || collegeId,
          email: result.user.email,
          phone: result.user.profile?.phone,
          profile: result.user.profile,
        }

        setUser(userData)
        setSession(result.session)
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
