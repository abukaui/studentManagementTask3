/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from 'react'
import type { Course, StudentProfile } from '../types'
import { dropStudent, enrollStudent, getAllCourses, getStudentProfileByUserId } from '../services/api'
import { useAuth } from '../context/useAuth'

const CoursesPage = () => {
  const auth = useAuth()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [allCourses, setAllCourses] = useState<Course[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const courses = await getAllCourses()
        setAllCourses(courses)

        if (auth.currentUser) {
          const profile = await getStudentProfileByUserId(auth.currentUser.id)
          setProfile(profile)
        }
      } catch (error: any) {
        setMessage(error.message || 'Failed to load courses')
      } finally {
        setLoading(false)
      }
    }

    void loadData()
  }, [auth.currentUser])

  const enrolledCourses = useMemo(() => {
    if (!profile) return []
    return profile.enrolledCourseIds
      .map((id) => allCourses.find((course) => course.id === id))
      .filter((course): course is Course => Boolean(course))
  }, [profile, allCourses])

  const availableCourses = useMemo(() => {
    return allCourses.filter((course) => !profile?.enrolledCourseIds.includes(course.id))
  }, [allCourses, profile])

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
      setMessage(error.message || 'Unable to enroll')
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
      setMessage(error.message || 'Unable to drop course')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Loading courses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`rounded-3xl p-4 ${message.includes('success') || message.includes('successful') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {message}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-950">My Courses ({enrolledCourses.length})</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {enrolledCourses.length === 0 ? (
            <div className="rounded-3xl bg-slate-50 p-6 col-span-2">
              <p className="text-slate-600">You haven't enrolled in any courses yet.</p>
            </div>
          ) : (
            enrolledCourses.map((course) => (
              <div key={course.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-950">{course.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{course.code}</p>
                    <p className="mt-2 text-sm text-slate-600">{course.description}</p>
                    <p className="mt-2 text-sm">
                      <span className="font-semibold text-slate-950">Instructor:</span> {course.instructor}
                    </p>
                    <p className="mt-1 text-sm">
                      <span className="font-semibold text-slate-950">Credits:</span> {course.credits}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDrop(course.id)}
                    className="ml-4 rounded-2xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
                  >
                    Drop
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-950">Available Courses</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {availableCourses.length === 0 ? (
            <div className="rounded-3xl bg-slate-50 p-6 col-span-2">
              <p className="text-slate-600">No available courses at the moment.</p>
            </div>
          ) : (
            availableCourses.map((course) => (
              <div key={course.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-950">{course.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{course.code}</p>
                    <p className="mt-2 text-sm text-slate-600">{course.description}</p>
                    <p className="mt-2 text-sm">
                      <span className="font-semibold text-slate-950">Instructor:</span> {course.instructor}
                    </p>
                    <p className="mt-1 text-sm">
                      <span className="font-semibold text-slate-950">Credits:</span> {course.credits}
                    </p>
                    <p className="mt-1 text-sm">
                      <span className="font-semibold text-slate-950">Enrollment:</span> {course.enrolledStudentIds?.length || 0}/{course.capacity}
                    </p>
                  </div>
                  <button
                    onClick={() => handleEnroll(course.id)}
                    disabled={(course.enrolledStudentIds?.length || 0) >= course.capacity}
                    className="ml-4 rounded-2xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {(course.enrolledStudentIds?.length || 0) >= course.capacity ? 'Full' : 'Enroll'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export default CoursesPage
