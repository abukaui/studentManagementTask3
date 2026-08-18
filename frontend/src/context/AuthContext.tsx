import React, { createContext, useMemo, useState, useCallback } from 'react'
import type { AuthContextType, AuthUser, RegisterStudentPayload, StudentProfile } from '../types'
import {
  login as apiLogin,
  registerStudent as apiRegisterStudent,
  updateStudentProfile as apiUpdateStudentProfile,
} from '../services/api'

const CURRENT_USER_KEY = 'sms_current_user'

const getInitialAuthState = (): { user: AuthUser | null; profile: StudentProfile | null } => {
  const raw = localStorage.getItem(CURRENT_USER_KEY)

  if (!raw) {
    return { user: null, profile: null }
  }

  try {
    const parsed = JSON.parse(raw) as { user: AuthUser; profile: StudentProfile | null }
    return {
      user: parsed.user,
      profile: parsed.profile,
    }
  } catch {
    localStorage.removeItem(CURRENT_USER_KEY)
    return { user: null, profile: null }
  }
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const initialAuth = getInitialAuthState()
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(initialAuth.user)
  const [currentStudentProfile, setCurrentStudentProfile] = useState<StudentProfile | null>(initialAuth.profile)

  const getErrorMessage = (error: unknown, fallback = 'An error occurred') => {
    if (error instanceof Error) return error.message
    try {
      return String(error)
    } catch {
      return fallback
    }
  }

  const login = useCallback(async (credential: string, password: string) => {
    try {
      const result = await apiLogin(credential, password)
      if (!result.success || !result.user) {
        return { success: false, message: result.message }
      }

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ user: result.user, profile: result.profile ?? null }))
      setCurrentUser(result.user)
      setCurrentStudentProfile(result.profile ?? null)

      return { success: true, message: result.message, user: result.user }
    } catch (error: unknown) {
      return { success: false, message: getErrorMessage(error, 'Login failed.') }
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(CURRENT_USER_KEY)
    setCurrentUser(null)
    setCurrentStudentProfile(null)
  }, [])

  const registerStudent = useCallback(async (payload: RegisterStudentPayload) => {
    try {
      const result = await apiRegisterStudent(payload)
      if (!result.success || !result.user) {
        return { success: false, message: result.message }
      }

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ user: result.user, profile: result.profile ?? null }))
      setCurrentUser(result.user)
      setCurrentStudentProfile(result.profile ?? null)

      return { success: true, message: result.message, user: result.user }
    } catch (error: unknown) {
      return { success: false, message: getErrorMessage(error, 'Registration failed.') }
    }
  }, [])

  const updateProfile = useCallback(
    async (
    profileUpdates: Partial<Omit<StudentProfile, 'id' | 'userId' | 'studentId' | 'grades' | 'enrolledCourseIds'>>,
    ) => {
      if (!currentUser) {
        return { success: false, message: 'You must be logged in to update profile.' }
      }

      try {
        const updated = await apiUpdateStudentProfile(currentUser.id, profileUpdates)
        if (!updated) {
          return { success: false, message: 'Unable to save profile changes.' }
        }

        const storageValue = localStorage.getItem(CURRENT_USER_KEY)
        if (storageValue) {
          try {
            const parsed = JSON.parse(storageValue)
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ ...parsed, profile: updated }))
          } catch {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ user: currentUser, profile: updated }))
          }
        }

        setCurrentStudentProfile(updated)
        return { success: true, message: 'Profile updated successfully.' }
      } catch (error: unknown) {
        return { success: false, message: getErrorMessage(error, 'Unable to save profile changes.') }
      }
    },
    [currentUser],
  )

  const value = useMemo(
    () => ({
      currentUser,
      currentStudentProfile,
      isAuthenticated: Boolean(currentUser),
      userRole: currentUser?.role ?? null,
      login,
      logout,
      registerStudent,
      updateProfile,
    }),
    [currentUser, currentStudentProfile, login, logout, registerStudent, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
