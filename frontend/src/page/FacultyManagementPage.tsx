import { useState } from 'react'

interface Faculty {
  id: string
  name: string
  email: string
  department: string
  phone: string
  courses: number
}

const FacultyManagementPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [faculty] = useState<Faculty[]>([
    {
      id: '1',
      name: 'Dr. John Smith',
      email: 'john.smith@university.edu',
      department: 'Computer Science',
      phone: '(555) 123-4567',
      courses: 3,
    },
    {
      id: '2',
      name: 'Dr. Sarah Johnson',
      email: 'sarah.johnson@university.edu',
      department: 'Mathematics',
      phone: '(555) 234-5678',
      courses: 2,
    },
    {
      id: '3',
      name: 'Prof. Michael Brown',
      email: 'michael.brown@university.edu',
      department: 'Physics',
      phone: '(555) 345-6789',
      courses: 4,
    },
  ])

  const filteredFaculty = faculty.filter(
    (f) =>
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.department.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by name, email, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <button className="rounded-2xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
            Add Faculty
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-950">Faculty Directory ({filteredFaculty.length})</h2>
        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Department</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Phone</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Courses</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredFaculty.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-600">
                      No faculty members found
                    </td>
                  </tr>
                ) : (
                  filteredFaculty.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-3 text-sm font-semibold text-slate-950">{f.name}</td>
                      <td className="px-6 py-3 text-sm text-slate-600">{f.email}</td>
                      <td className="px-6 py-3 text-sm text-slate-950">{f.department}</td>
                      <td className="px-6 py-3 text-sm text-slate-600">{f.phone}</td>
                      <td className="px-6 py-3 text-sm text-slate-950">
                        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                          {f.courses}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm">
                        <button className="text-indigo-500 hover:text-indigo-700 font-semibold">Edit</button>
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

export default FacultyManagementPage
