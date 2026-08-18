import type { AuthUser, Course, RegisterStudentPayload, StudentProfile } from '../types'

const apiFetch = async (path: string, options: RequestInit = {}) => {
  const response = await fetch(`/api/${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || data.error || 'API request failed')
  }

  return data
}

export type LoginResponse = {
  success: boolean
  message: string
  user?: AuthUser
  profile?: StudentProfile | null
}

export const login = async (credential: string, password: string): Promise<LoginResponse> =>
  apiFetch('auth/login', {
    method: 'POST',
    body: JSON.stringify({ credential, password }),
  })

export const registerStudent = async (payload: RegisterStudentPayload): Promise<LoginResponse> =>
  apiFetch('auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const getAllCourses = async (): Promise<Course[]> => apiFetch('courses')

export const getCourseById = async (id: string): Promise<Course> => apiFetch(`courses/${id}`)

export const getMetrics = async (): Promise<{
  totalStudents: number
  totalCourses: number
  activeEnrollments: number
  pendingApprovals: number
}> => apiFetch('metrics')

export const getAllStudents = async (): Promise<StudentProfile[]> => apiFetch('students')

export const getStudentProfileByUserId = async (userId: string): Promise<StudentProfile> =>
  apiFetch(`students/user/${encodeURIComponent(userId)}`)

export const updateStudentProfile = async (
  userId: string,
  updates: Partial<Omit<StudentProfile, 'id' | 'userId' | 'studentId' | 'grades' | 'enrolledCourseIds'>>,
): Promise<StudentProfile> =>
  apiFetch(`students/user/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  })

export const deleteStudent = async (studentId: string): Promise<void> => {
  await apiFetch(`students/${encodeURIComponent(studentId)}`, {
    method: 'DELETE',
  })
}

export const addStudent = async (studentData: {
  firstName: string
  lastName: string
  email: string
  studentId: string
  phone?: string
  address?: string
}): Promise<StudentProfile> =>
  apiFetch('students', {
    method: 'POST',
    body: JSON.stringify(studentData),
  })

export const createCourse = async (course: Omit<Course, 'id' | 'enrolledCourseIds'>): Promise<Course> =>
  apiFetch('courses', {
    method: 'POST',
    body: JSON.stringify(course),
  })

export const updateCourse = async (
  courseId: string,
  updates: Partial<Omit<Course, 'id' | 'enrolledCourseIds'>>,
): Promise<Course> =>
  apiFetch(`courses/${encodeURIComponent(courseId)}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  })

export const deleteCourse = async (courseId: string): Promise<void> => {
  await apiFetch(`courses/${encodeURIComponent(courseId)}`, {
    method: 'DELETE',
  })
}

export const enrollStudent = async (userId: string, courseId: string) =>
  apiFetch('enrollments', {
    method: 'POST',
    body: JSON.stringify({ userId, courseId }),
  })

export const dropStudent = async (userId: string, courseId: string) =>
  apiFetch(`enrollments?userId=${encodeURIComponent(userId)}&courseId=${encodeURIComponent(courseId)}`, {
    method: 'DELETE',
  })

export const addFaculty = async (facultyData: {
  name: string
  email: string
  department: string
  phone: string
}): Promise<{ id: string; name: string; email: string; department: string; phone: string }> =>
  apiFetch('faculty', {
    method: 'POST',
    body: JSON.stringify(facultyData),
  })
