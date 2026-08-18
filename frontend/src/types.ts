export type UserRole = 'student' | 'admin'

export interface AuthUser {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  studentId?: string
}

export interface Grade {
  courseId: string
  letter: string
  credit: number
  status: 'Passed' | 'In Progress' | 'Failed'
}

export interface Course {
  id: string
  code: string
  title: string
  description: string
  instructor: string
  credits: number
  capacity: number
  enrolledStudentIds: string[]
}

export interface StudentProfile {
  id: string
  userId: string
  studentId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  profilePic?: string
  enrolledCourseIds: string[]
  grades: Grade[]
}

export interface AppData {
  users: AuthUser[]
  students: StudentProfile[]
  courses: Course[]
}

export interface RegisterStudentPayload {
  firstName: string
  lastName: string
  email: string
  password: string
  studentId: string
  phone?: string
  address?: string
}

export interface AuthContextType {
  currentUser: AuthUser | null
  currentStudentProfile: StudentProfile | null
  isAuthenticated: boolean
  userRole: UserRole | null
  login: (credential: string, password: string) => Promise<{ success: boolean; message: string; user?: AuthUser }>
  logout: () => void
  registerStudent: (payload: RegisterStudentPayload) => Promise<{ success: boolean; message: string; user?: AuthUser }>
  updateProfile: (
    profileUpdates: Partial<Omit<StudentProfile, 'id' | 'userId' | 'studentId' | 'grades' | 'enrolledCourseIds'>>
  ) => Promise<{ success: boolean; message: string }>
}
