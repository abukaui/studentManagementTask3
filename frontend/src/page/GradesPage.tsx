/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from 'react'
import type { StudentProfile } from '../types'
import { getStudentProfileByUserId } from '../services/api'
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

const GradesPage = () => {
  const auth = useAuth()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        if (auth.currentUser) {
          const loaded = await getStudentProfileByUserId(auth.currentUser.id)
          setProfile(loaded)
        }
      } catch (error: any) {
        console.error(error.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    void loadProfile()
  }, [auth.currentUser])

  const gpa = useMemo(() => {
    if (!profile || profile.grades.length === 0) return 0
    const total = profile.grades.reduce((acc, grade) => acc + gradePoint(grade.letter) * grade.credit, 0)
    const credits = profile.grades.reduce((acc, grade) => acc + grade.credit, 0)
    return credits ? total / credits : 0
  }, [profile])

  const passedCredits = useMemo(() => {
    if (!profile) return 0
    return profile.grades
      .filter((grade) => grade.status === 'Passed')
      .reduce((acc, grade) => acc + grade.credit, 0)
  }, [profile])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Loading grades...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Unable to load grades.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Cumulative GPA</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{gpa.toFixed(2)}</p>
          <p className="mt-2 text-xs text-slate-600">Overall academic performance</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Credits Earned</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{passedCredits}</p>
          <p className="mt-2 text-xs text-slate-600">Total passed credits</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Courses Taken</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{profile.grades.length}</p>
          <p className="mt-2 text-xs text-slate-600">Total courses</p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-950">Grade Transcript</h2>
        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Course ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Grade</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Credits</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Points</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {profile.grades.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-600">
                      No grades available yet
                    </td>
                  </tr>
                ) : (
                  profile.grades.map((grade, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-3 text-sm text-slate-950">{grade.courseId}</td>
                      <td className="px-6 py-3 text-sm">
                        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-700">
                          {grade.letter}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-950">{grade.credit}</td>
                      <td className="px-6 py-3 text-sm text-slate-950">{(gradePoint(grade.letter) * grade.credit).toFixed(2)}</td>
                      <td className="px-6 py-3 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            grade.status === 'Passed'
                              ? 'bg-green-100 text-green-700'
                              : grade.status === 'In Progress'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {grade.status}
                        </span>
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

export default GradesPage
