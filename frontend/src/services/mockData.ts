import type {
  AppData,
  AuthUser,
  Course,
  RegisterStudentPayload,
  StudentProfile,
} from '../types'

const LOCAL_STORAGE_KEY = 'sms_app_data'

const defaultData: AppData = {
  users: [
    {
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@school.local',
      password: 'admin123',
      role: 'admin',
    },
    {
      id: 'student-1',
      name: 'Jane Doe',
      email: 'jane.doe@student.local',
      password: 'student123',
      role: 'student',
      studentId: 'S1001',
    },
    {
      id: 'student-2',
      name: 'Samuel Carter',
      email: 'samuel.carter@student.local',
      password: 'student123',
      role: 'student',
      studentId: 'S1002',
    },
  ],
  students: [
    {
      id: 'profile-1',
      userId: 'student-1',
      studentId: 'S1001',
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane.doe@student.local',
      phone: '+1 (555) 123-4567',
      address: '123 Maple Street, Springfield',
      enrolledCourseIds: ['course-1', 'course-3'],
      grades: [
        { courseId: 'course-1', letter: 'A', credit: 3, status: 'Passed' },
        { courseId: 'course-3', letter: 'B+', credit: 4, status: 'In Progress' },
      ],
    },
    {
      id: 'profile-2',
      userId: 'student-2',
      studentId: 'S1002',
      firstName: 'Samuel',
      lastName: 'Carter',
      email: 'samuel.carter@student.local',
      phone: '+1 (555) 987-6543',
      address: '47 Cedar Avenue, Lakeside',
      enrolledCourseIds: ['course-2'],
      grades: [{ courseId: 'course-2', letter: 'A-', credit: 3, status: 'Passed' }],
    },
  ],
  courses: [
    {
      id: 'course-1',
      code: 'MATH101',
      title: 'Foundations of Mathematics',
      description: 'A practical introduction to algebra, functions, and problem solving.',
      instructor: 'Dr. Elena Martinez',
      credits: 3,
      capacity: 35,
      enrolledStudentIds: ['student-1'],
    },
    {
      id: 'course-2',
      code: 'HIST201',
      title: 'World History and Culture',
      description: 'Explore global civilizations and historical movements with case-based discussion.',
      instructor: 'Prof. Daniel Green',
      credits: 3,
      capacity: 28,
      enrolledStudentIds: ['student-2'],
    },
    {
      id: 'course-3',
      code: 'SCI301',
      title: 'Applied Science',
      description: 'Hands-on science applications, lab work, and practical technical skills.',
      instructor: 'Ms. Rosa Alvarez',
      credits: 4,
      capacity: 20,
      enrolledStudentIds: ['student-1'],
    },
  ],
}

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

const loadData = (): AppData => {
  if (typeof window === 'undefined') {
    return defaultData
  }

  const raw = localStorage.getItem(LOCAL_STORAGE_KEY)

  if (!raw) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultData))
    return defaultData
  }

  try {
    const parsed = JSON.parse(raw) as AppData
    if (!parsed || !parsed.users || !parsed.courses || !parsed.students) {
      throw new Error('Invalid storage payload')
    }
    return parsed
  } catch {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultData))
    return defaultData
  }
}

const saveData = (data: AppData) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data))
}

export const initializeMockData = () => {
  loadData()
}

export const getAllCourses = () => loadData().courses

export const getCourseById = (courseId: string) => loadData().courses.find((course) => course.id === courseId) ?? null

export const getAllStudents = () => loadData().students

export const getStudentProfileByUserId = (userId: string) => loadData().students.find((student) => student.userId === userId) ?? null

export const getStudentProfileByStudentId = (studentId: string) => loadData().students.find((student) => student.studentId === studentId) ?? null

export const findUserByCredentials = (credential: string, password: string) =>
  loadData().users.find(
    (user) =>
      (user.email.toLowerCase() === credential.toLowerCase() || user.studentId?.toLowerCase() === credential.toLowerCase()) &&
      user.password === password,
  ) ?? null

export const findUserByEmail = (email: string) =>
  loadData().users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null

export const registerStudentUser = (payload: RegisterStudentPayload) => {
  const data = loadData()
  const existing = data.users.find((user) => user.email.toLowerCase() === payload.email.toLowerCase())

  if (existing) {
    return { success: false, message: 'A user with that email already exists.' }
  }

  if (data.students.some((student) => student.studentId === payload.studentId)) {
    return { success: false, message: 'Student ID is already in use.' }
  }

  const newUser: AuthUser = {
    id: createId(),
    name: `${payload.firstName} ${payload.lastName}`,
    email: payload.email.toLowerCase(),
    password: payload.password,
    role: 'student',
    studentId: payload.studentId,
  }

  const newStudent: StudentProfile = {
    id: createId(),
    userId: newUser.id,
    studentId: payload.studentId,
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: newUser.email,
    phone: payload.phone ?? '',
    address: payload.address ?? '',
    enrolledCourseIds: [],
    grades: [],
  }

  data.users.push(newUser)
  data.students.push(newStudent)
  saveData(data)

  return { success: true, message: 'Registration successful.', user: newUser }
}

export const updateStudentProfile = (
  userId: string,
  updates: Partial<Omit<StudentProfile, 'id' | 'userId' | 'studentId' | 'grades' | 'enrolledCourseIds'>>,
) => {
  const data = loadData()
  const student = data.students.find((item) => item.userId === userId)
  const user = data.users.find((item) => item.id === userId)

  if (!student || !user) {
    return null
  }

  Object.assign(student, updates)
  if (updates.email) {
    user.email = updates.email.toLowerCase()
    student.email = updates.email.toLowerCase()
  }

  saveData(data)
  return student
}

export const enrollStudent = (userId: string, courseId: string) => {
  const data = loadData()
  const student = data.students.find((item) => item.userId === userId)
  const course = data.courses.find((item) => item.id === courseId)

  if (!student || !course) {
    return { success: false, message: 'Student or course not found.' }
  }

  if (course.enrolledStudentIds.includes(userId)) {
    return { success: false, message: 'You are already enrolled in this course.' }
  }

  if (course.enrolledStudentIds.length >= course.capacity) {
    return { success: false, message: 'This course is full.' }
  }

  course.enrolledStudentIds.push(userId)
  student.enrolledCourseIds.push(courseId)
  saveData(data)

  return { success: true, message: 'Course enrollment successful.' }
}

export const dropStudent = (userId: string, courseId: string) => {
  const data = loadData()
  const student = data.students.find((item) => item.userId === userId)
  const course = data.courses.find((item) => item.id === courseId)

  if (!student || !course) {
    return { success: false, message: 'Student or course not found.' }
  }

  if (!course.enrolledStudentIds.includes(userId)) {
    return { success: false, message: 'You are not enrolled in this course.' }
  }

  course.enrolledStudentIds = course.enrolledStudentIds.filter((id) => id !== userId)
  student.enrolledCourseIds = student.enrolledCourseIds.filter((id) => id !== courseId)
  saveData(data)

  return { success: true, message: 'Course dropped successfully.' }
}

export const createCourse = (course: Omit<Course, 'id' | 'enrolledStudentIds'>) => {
  const data = loadData()
  const newCourse: Course = {
    ...course,
    id: createId(),
    enrolledStudentIds: [],
  }

  data.courses.push(newCourse)
  saveData(data)
  return newCourse
}

export const updateCourse = (courseId: string, updates: Partial<Omit<Course, 'id' | 'enrolledStudentIds'>>) => {
  const data = loadData()
  const course = data.courses.find((item) => item.id === courseId)
  if (!course) {
    return null
  }

  Object.assign(course, updates)
  saveData(data)
  return course
}

export const deleteCourse = (courseId: string) => {
  const data = loadData()
  data.courses = data.courses.filter((course) => course.id !== courseId)
  data.students.forEach((student) => {
    student.enrolledCourseIds = student.enrolledCourseIds.filter((item) => item !== courseId)
  })
  saveData(data)
  return true
}

export const createStudent = (studentProfile: Omit<StudentProfile, 'id' | 'userId' | 'enrolledCourseIds' | 'grades'> & { user: AuthUser }) => {
  const data = loadData()
  const user = studentProfile.user
  data.users.push(user)
  const newStudent: StudentProfile = {
    id: createId(),
    userId: user.id,
    studentId: studentProfile.studentId,
    firstName: studentProfile.firstName,
    lastName: studentProfile.lastName,
    email: studentProfile.email,
    phone: studentProfile.phone,
    address: studentProfile.address,
    profilePic: studentProfile.profilePic,
    enrolledCourseIds: [],
    grades: [],
  }
  data.students.push(newStudent)
  saveData(data)
  return newStudent
}

export const updateStudent = (studentId: string, updates: Partial<Omit<StudentProfile, 'id' | 'userId' | 'studentId' | 'grades' | 'enrolledCourseIds'>>) => {
  const data = loadData()
  const student = data.students.find((item) => item.id === studentId)
  if (!student) {
    return null
  }
  Object.assign(student, updates)
  saveData(data)
  return student
}

export const deleteStudent = (studentId: string) => {
  const data = loadData()
  const student = data.students.find((item) => item.id === studentId)
  if (!student) {
    return false
  }
  data.users = data.users.filter((user) => user.id !== student.userId)
  data.students = data.students.filter((item) => item.id !== studentId)
  saveData(data)
  return true
}

export const getMetrics = () => {
  const data = loadData()
  return {
    totalStudents: data.students.length,
    totalCourses: data.courses.length,
    activeEnrollments: data.students.reduce((sum, student) => sum + student.enrolledCourseIds.length, 0),
    pendingApprovals: 0,
  }
}
