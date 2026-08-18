/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from 'react'
import type { Course, StudentProfile } from '../types'
import {
  createCourse,
  deleteCourse,
  deleteStudent,
  getAllCourses,
  getAllStudents,
  getMetrics,
  registerStudent,
  updateCourse,
  updateStudentProfile,
} from '../services/api'

const AdminPortal = () => {
  const [students, setStudents] = useState<StudentProfile[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [metrics, setMetrics] = useState({ totalStudents: 0, totalCourses: 0, activeEnrollments: 0, pendingApprovals: 0 })
  const [studentSearch, setStudentSearch] = useState('')
  const [courseEditId, setCourseEditId] = useState<string | null>(null)
  const [courseUpdate, setCourseUpdate] = useState({ instructor: '', capacity: '' })
  const [newCourse, setNewCourse] = useState({ code: '', title: '', description: '', instructor: '', credits: '3', capacity: '20' })
  const [newStudent, setNewStudent] = useState({ firstName: '', lastName: '', email: '', studentId: '', password: '' })
  const [message, setMessage] = useState('')
  const [studentEditId, setStudentEditId] = useState<string | null>(null)
  const [studentEditValues, setStudentEditValues] = useState({ firstName: '', lastName: '', email: '', phone: '', address: '' })

  const fetchData = async () => {
    try {
      const [studentsData, coursesData, metricsData] = await Promise.all([
        getAllStudents(),
        getAllCourses(),
        getMetrics(),
      ])
      setStudents(studentsData)
      setCourses(coursesData)
      setMetrics(metricsData)
    } catch (error: any) {
      setMessage(error.message || 'Unable to load admin data.')
    }
  }

  useEffect(() => {
    void fetchData()
  }, [])

  const filteredStudents = useMemo(() => {
    if (!studentSearch) return students
    return students.filter((student) =>
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(studentSearch.toLowerCase()) ||
      student.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
      student.studentId.toLowerCase().includes(studentSearch.toLowerCase()),
    )
  }, [students, studentSearch])

  const handleCourseSave = async (courseId: string) => {
    const capacity = Number(courseUpdate.capacity)
    if (!courseUpdate.instructor || !capacity) {
      setMessage('Please set a valid instructor and capacity.')
      return
    }

    try {
      await updateCourse(courseId, { instructor: courseUpdate.instructor, capacity })
      setCourseEditId(null)
      setCourseUpdate({ instructor: '', capacity: '' })
      await fetchData()
      setMessage('Course saved successfully.')
    } catch (error: any) {
      setMessage(error.message || 'Unable to save course.')
    }
  }

  const handleAddCourse = async () => {
    const credits = Number(newCourse.credits)
    const capacity = Number(newCourse.capacity)
    if (!newCourse.code || !newCourse.title || !newCourse.description || !newCourse.instructor || !credits || !capacity) {
      setMessage('Please fill out all course fields.')
      return
    }

    try {
      await createCourse({
        code: newCourse.code,
        title: newCourse.title,
        description: newCourse.description,
        instructor: newCourse.instructor,
        credits,
        capacity,
        enrolledStudentIds: [],
      })
      setNewCourse({ code: '', title: '', description: '', instructor: '', credits: '3', capacity: '20' })
      await fetchData()
      setMessage('Course added successfully.')
    } catch (error: any) {
      setMessage(error.message || 'Unable to add course.')
    }
  }

  const handleAddStudent = async () => {
    if (!newStudent.firstName || !newStudent.lastName || !newStudent.email || !newStudent.studentId || !newStudent.password) {
      setMessage('Please fill out all student fields.')
      return
    }

    try {
      const result = await registerStudent({
        firstName: newStudent.firstName,
        lastName: newStudent.lastName,
        email: newStudent.email,
        password: newStudent.password,
        studentId: newStudent.studentId,
      })

      if (!result.success) {
        setMessage(result.message)
        return
      }

      setNewStudent({ firstName: '', lastName: '', email: '', studentId: '', password: '' })
      await fetchData()
      setMessage('Student account created successfully.')
    } catch (error: any) {
      setMessage(error.message || 'Unable to add student.')
    }
  }

  const handleDeleteStudent = async (id: string) => {
    try {
      await deleteStudent(id)
      await fetchData()
      setMessage('Student removed.')
    } catch (error: any) {
      setMessage(error.message || 'Unable to delete student.')
    }
  }

  const handleDeleteCourse = async (id: string) => {
    try {
      await deleteCourse(id)
      await fetchData()
      setMessage('Course removed.')
    } catch (error: any) {
      setMessage(error.message || 'Unable to delete course.')
    }
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Students</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{metrics.totalStudents}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Courses</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{metrics.totalCourses}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Active enrollments</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{metrics.activeEnrollments}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Pending approvals</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{metrics.pendingApprovals}</p>
        </div>
      </section>

      {message ? (
        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200">{message}</div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Student Management</h2>
            <input
              type="text"
              placeholder="Search students"
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
              className="w-full max-w-xs rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td className="px-4 py-3">
                      {studentEditId === student.id ? (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            value={studentEditValues.firstName}
                            onChange={(e) => setStudentEditValues((p) => ({ ...p, firstName: e.target.value }))}
                            className="rounded-4xl border border-slate-200 bg-slate-50 px-2 py-1 text-sm"
                          />
                          <input
                            value={studentEditValues.lastName}
                            onChange={(e) => setStudentEditValues((p) => ({ ...p, lastName: e.target.value }))}
                            className="rounded-4xl border border-slate-200 bg-slate-50 px-2 py-1 text-sm"
                          />
                        </div>
                      ) : (
                        <>{student.firstName} {student.lastName}</>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {studentEditId === student.id ? (
                        <input
                          value={studentEditValues.email}
                          onChange={(e) => setStudentEditValues((p) => ({ ...p, email: e.target.value }))}
                          className="w-full rounded-4xl border border-slate-200 bg-slate-50 px-2 py-1 text-sm"
                        />
                      ) : (
                        student.email
                      )}
                    </td>
                    <td className="px-4 py-3">{student.studentId}</td>
                    <td className="px-4 py-3">
                      {studentEditId === student.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await updateStudentProfile(student.userId, {
                                  firstName: studentEditValues.firstName,
                                  lastName: studentEditValues.lastName,
                                  email: studentEditValues.email,
                                  phone: studentEditValues.phone,
                                  address: studentEditValues.address,
                                })
                                setStudentEditId(null)
                                await fetchData()
                                setMessage('Student updated.')
                              } catch (err: any) {
                                setMessage(err.message || 'Unable to update student.')
                              }
                            }}
                            className="rounded-2xl bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setStudentEditId(null)}
                            className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setStudentEditId(student.id)
                              setStudentEditValues({ firstName: student.firstName, lastName: student.lastName, email: student.email, phone: student.phone, address: student.address })
                            }}
                            className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(student.id)}
                            className="rounded-2xl bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-semibold text-slate-950">Add New Student</h2>
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                placeholder="First name"
                value={newStudent.firstName}
                onChange={(event) => setNewStudent((prev) => ({ ...prev, firstName: event.target.value }))}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <input
                placeholder="Last name"
                value={newStudent.lastName}
                onChange={(event) => setNewStudent((prev) => ({ ...prev, lastName: event.target.value }))}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <input
              placeholder="Email"
              value={newStudent.email}
              onChange={(event) => setNewStudent((prev) => ({ ...prev, email: event.target.value }))}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 w-full"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                placeholder="Student ID"
                value={newStudent.studentId}
                onChange={(event) => setNewStudent((prev) => ({ ...prev, studentId: event.target.value }))}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <input
                placeholder="Password"
                type="password"
                value={newStudent.password}
                onChange={(event) => setNewStudent((prev) => ({ ...prev, password: event.target.value }))}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <button
              type="button"
              onClick={handleAddStudent}
              className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Create student
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-950">Course Management</h2>
          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={() => setCourseEditId(null)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Instructor</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {courses.map((course) => (
                <tr key={course.id}>
                  <td className="px-4 py-3">{course.code}</td>
                  <td className="px-4 py-3">{course.title}</td>
                  <td className="px-4 py-3">
                    {courseEditId === course.id ? (
                      <input
                        value={courseUpdate.instructor}
                        onChange={(event) => setCourseUpdate((prev) => ({ ...prev, instructor: event.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                      />
                    ) : (
                      course.instructor
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {courseEditId === course.id ? (
                      <input
                        type="number"
                        value={courseUpdate.capacity}
                        onChange={(event) => setCourseUpdate((prev) => ({ ...prev, capacity: event.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                      />
                    ) : (
                      course.capacity
                    )}
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    {courseEditId === course.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCourseSave(course.id)}
                          className="rounded-2xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setCourseEditId(null)}
                          className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setCourseEditId(course.id)
                            setCourseUpdate({ instructor: course.instructor, capacity: String(course.capacity) })
                          }}
                          className="rounded-2xl border border-indigo-600 bg-white px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(course.id)}
                          className="rounded-2xl bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="text-lg font-semibold text-slate-950">Add New Course</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              placeholder="Code"
              value={newCourse.code}
              onChange={(event) => setNewCourse((prev) => ({ ...prev, code: event.target.value }))}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              placeholder="Title"
              value={newCourse.title}
              onChange={(event) => setNewCourse((prev) => ({ ...prev, title: event.target.value }))}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Description"
            value={newCourse.description}
            onChange={(event) => setNewCourse((prev) => ({ ...prev, description: event.target.value }))}
            className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              placeholder="Instructor"
              value={newCourse.instructor}
              onChange={(event) => setNewCourse((prev) => ({ ...prev, instructor: event.target.value }))}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              placeholder="Credits"
              type="number"
              min={1}
              value={newCourse.credits}
              onChange={(event) => setNewCourse((prev) => ({ ...prev, credits: event.target.value }))}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <input
            placeholder="Capacity"
            type="number"
            min={1}
            value={newCourse.capacity}
            onChange={(event) => setNewCourse((prev) => ({ ...prev, capacity: event.target.value }))}
            className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={handleAddCourse}
            className="mt-4 w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Add course
          </button>
        </div>
      </section>
    </div>
  )
}

export default AdminPortal
