/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import type { Course } from '../types'
import { getAllCourses } from '../services/api'

const CourseCatalogPage = () => {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setLoading(true)
        const data = await getAllCourses()
        setCourses(data)
      } catch (error: any) {
        setMessage(error.message || 'Failed to load courses')
      } finally {
        setLoading(false)
      }
    }

    void loadCourses()
  }, [])

  const filteredCourses = courses.filter(
    (course) =>
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
        <div className={`rounded-3xl p-4 ${message.includes('success') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {message}
        </div>
      )}

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by course title, code, or instructor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <button className="rounded-2xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
            Add Course
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-950">Course Catalog ({filteredCourses.length})</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredCourses.length === 0 ? (
            <div className="rounded-3xl bg-slate-50 p-6 col-span-2">
              <p className="text-slate-600">No courses found</p>
            </div>
          ) : (
            filteredCourses.map((course) => (
              <div key={course.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">{course.code}</p>
                    <h3 className="mt-2 text-lg font-semibold text-slate-950">{course.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{course.description}</p>
                    <div className="mt-4 grid gap-2 text-sm">
                      <p>
                        <span className="font-semibold text-slate-950">Instructor:</span> {course.instructor}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-950">Credits:</span> {course.credits}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-950">Enrollment:</span> {course.enrolledStudentIds?.length || 0}/{course.capacity}
                      </p>
                      <div className="mt-2 bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-indigo-500"
                          style={{
                            width: `${((course.enrolledStudentIds?.length || 0) / course.capacity) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="flex-1 rounded-2xl bg-indigo-100 px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-200">
                    Edit
                  </button>
                  <button className="flex-1 rounded-2xl bg-red-100 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200">
                    Delete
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

export default CourseCatalogPage
