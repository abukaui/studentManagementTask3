/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import type { StudentProfile } from '../types'
import { getAllStudents } from '../services/api'

const StudentManagementPage = () => {
  const [students, setStudents] = useState<StudentProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setLoading(true)
        const data = await getAllStudents()
        setStudents(data)
      } catch (error: any) {
        setMessage(error.message || 'Failed to load students')
      } finally {
        setLoading(false)
      }
    }

    void loadStudents()
  }, [])

  const filteredStudents = students.filter(
    (student) =>
      student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Loading students...</p>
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
              placeholder="Search by name, student ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <button className="rounded-2xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
            Add Student
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-950">Student Directory ({filteredStudents.length})</h2>
        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Student ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Phone</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Courses</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-600">
                      No students found
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-3 text-sm font-semibold text-slate-950">{student.studentId}</td>
                      <td className="px-6 py-3 text-sm text-slate-950">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-600">{student.email}</td>
                      <td className="px-6 py-3 text-sm text-slate-600">{student.phone || '—'}</td>
                      <td className="px-6 py-3 text-sm text-slate-950">
                        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                          {student.enrolledCourseIds.length}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm">
                        <button className="text-indigo-500 hover:text-indigo-700 font-semibold">View</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}

export default StudentManagementPage
