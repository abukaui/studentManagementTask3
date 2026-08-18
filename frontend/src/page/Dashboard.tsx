/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from 'react'
import type { Course, StudentProfile } from '../types'
import { dropStudent, enrollStudent, getAllCourses, getStudentProfileByUserId } from '../services/api'
import { useAuth } from '../context/useAuth'

const gradePoint = (letter: string) => {
  switch (letter) {
    case 'A': return 4.0
    case 'A-': return 3.7
    case 'B+': return 3.3
    case 'B': return 3.0
    case 'B-': return 2.7
    case 'C+': return 2.3
    case 'C': return 2.0
    case 'D': return 1.0
    case 'F': return 0.0
    default: return 0.0
  }
}

const Dashboard = () => {
  const auth = useAuth()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [allCourses, setAllCourses] = useState<Course[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const courses = await getAllCourses()
        setAllCourses(courses)
      } catch (error: any) {
        setMessage(error.message || 'Unable to load courses.')
      }
    }

    void loadCourses()
  }, [])

  useEffect(() => {
    const loadProfile = async () => {
      if (!auth.currentUser) {
        setProfile(null)
        return
      }

      try {
        const loaded = await getStudentProfileByUserId(auth.currentUser.id)
        setProfile(loaded)
        if (loaded) {
          setPhone(loaded.phone)
          setAddress(loaded.address)
        }
      } catch (error: any) {
        setMessage(error.message || 'Unable to load profile.')
      }
    }

    void loadProfile()
  }, [auth.currentUser, auth.currentStudentProfile])

  const enrolledCourses = useMemo(() => {
    if (!profile) return []
    return profile.enrolledCourseIds
      .map((id) => allCourses.find((course) => course.id === id))
      .filter((course): course is Course => Boolean(course))
  }, [profile, allCourses])

  const availableCourses = useMemo(() => {
    return allCourses.filter((course) => !profile?.enrolledCourseIds.includes(course.id))
  }, [allCourses, profile])

  const gpa = useMemo(() => {
    if (!profile || profile.grades.length === 0) return 0
    const total = profile.grades.reduce((acc, grade) => acc + gradePoint(grade.letter) * grade.credit, 0)
    const credits = profile.grades.reduce((acc, grade) => acc + grade.credit, 0)
    return credits ? total / credits : 0
  }, [profile])

  const handleEnroll = async (courseId: string) => {
    if (!auth.currentUser) return

    try {
      const result = await enrollStudent(auth.currentUser.id, courseId)
      setMessage(result.message)
      if (result.success) {
        const updated = await getStudentProfileByUserId(auth.currentUser.id)
        setProfile(updated)
        setAllCourses(await getAllCourses())
      }
    } catch (error: any) {
      setMessage(error.message || 'Unable to enroll.')
    }
  }

  const handleDrop = async (courseId: string) => {
    if (!auth.currentUser) return

    try {
      const result = await dropStudent(auth.currentUser.id, courseId)
      setMessage(result.message)
      if (result.success) {
        const updated = await getStudentProfileByUserId(auth.currentUser.id)
        setProfile(updated)
        setAllCourses(await getAllCourses())
      }
    } catch (error: any) {
      setMessage(error.message || 'Unable to drop course.')
    }
  }

  const handleProfileSave = async () => {
    if (!auth.currentUser) return

    try {
      const result = await auth.updateProfile({ phone, address })
      setMessage(result.message)
      if (result.success) {
        const updatedProfile = await getStudentProfileByUserId(auth.currentUser.id)
        setProfile(updatedProfile)
      }
    } catch (error: any) {
      setMessage(error.message || 'Unable to update profile.')
    }
  }

  if (!profile) {
    return <p>Loading your dashboard...</p>
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-950">Welcome back, {profile.firstName}</h2>
          <p className="mt-2 text-sm text-slate-600">Your student dashboard gives quick access to courses, grades, and profile updates.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Student ID</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{profile.studentId}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">GPA</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{gpa.toFixed(2)}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Enrolled</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{enrolledCourses.length}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Completed Courses</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{profile.grades.filter((grade) => grade.status === 'Passed').length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-lg font-semibold text-slate-950">My Profile</h3>
          <div className="mt-4 space-y-4 text-sm text-slate-700">
            <div>
              <p className="font-medium text-slate-900">{profile.firstName} {profile.lastName}</p>
              <p>{profile.email}</p>
            </div>
            <div>
              <p className="font-medium text-slate-900">Phone</p>
              <p>{profile.phone || 'Not set'}</p>
            </div>
            <div>
              <p className="font-medium text-slate-900">Address</p>
              <p>{profile.address || 'Not set'}</p>
            </div>
          </div>
        </div>
      </section>

      {message ? (
        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200">{message}</div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-950">Available Courses</h3>
            <p className="text-sm text-slate-500">{availableCourses.length} courses</p>
          </div>
          <div className="mt-6 space-y-4">
            {availableCourses.map((course) => (
              <div key={course.id} className="rounded-3xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">{course.title}</p>
                    <p className="text-sm text-slate-500">{course.code} • {course.credits} credits</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleEnroll(course.id)}
                    className="rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Enroll
                  </button>
                </div>
                <p className="mt-3 text-sm text-slate-600">{course.description}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">Instructor: {course.instructor}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-lg font-semibold text-slate-950">Profile Settings</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-700">Phone</label>
              <input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="mt-2 block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-slate-700">Address</label>
              <input
                id="address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className="mt-2 block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <button
              type="button"
              onClick={handleProfileSave}
              className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              Save profile
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold text-slate-950">Current Enrollments</h3>
        {enrolledCourses.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">You are not enrolled in any courses yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {enrolledCourses.map((course) => (
              <div key={course.id} className="flex flex-col gap-3 rounded-3xl border border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{course.title}</p>
                  <p className="text-sm text-slate-500">{course.code} • {course.credits} credits</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDrop(course.id)}
                  className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Drop course
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold text-slate-950">Grades & Transcript</h3>
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {profile.grades.map((grade) => {
                const course = allCourses.find((item) => item.id === grade.courseId)
                return (
                  <tr key={grade.courseId}>
                    <td className="px-4 py-3">{course?.title ?? grade.courseId}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{grade.letter}</td>
                    <td className="px-4 py-3">{grade.credit}</td>
                    <td className="px-4 py-3 text-slate-600">{grade.status}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
