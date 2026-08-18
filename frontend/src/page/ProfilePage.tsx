/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import type { StudentProfile } from '../types'
import { getStudentProfileByUserId, updateStudentProfile } from '../services/api'
import { useAuth } from '../context/useAuth'

const ProfilePage = () => {
  const auth = useAuth()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  })

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        if (auth.currentUser) {
          const loaded = await getStudentProfileByUserId(auth.currentUser.id)
          setProfile(loaded)
          setFormData({
            firstName: loaded.firstName,
            lastName: loaded.lastName,
            email: loaded.email,
            phone: loaded.phone,
            address: loaded.address,
          })
        }
      } catch (error: any) {
        setMessage(error.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    void loadProfile()
  }, [auth.currentUser])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSave = async () => {
    if (!auth.currentUser) return

    try {
      const result = await updateStudentProfile(auth.currentUser.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        address: formData.address,
      })

      setMessage('Profile updated successfully!')
      setProfile(result)
      setEditing(false)
      setTimeout(() => setMessage(null), 3000)
    } catch (error: any) {
      setMessage(error.message || 'Failed to update profile')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Unable to load profile.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`rounded-3xl p-4 ${message.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {message}
        </div>
      )}

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">Profile Information</h2>
            <p className="mt-2 text-sm text-slate-600">Update your personal information and account settings</p>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="rounded-2xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-950">First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              disabled={!editing}
              className={`mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none ${
                editing
                  ? 'bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
                  : 'bg-slate-50 cursor-not-allowed'
              }`}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-950">Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              disabled={!editing}
              className={`mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none ${
                editing
                  ? 'bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
                  : 'bg-slate-50 cursor-not-allowed'
              }`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-950">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              disabled
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm cursor-not-allowed outline-none text-slate-600"
            />
            <p className="mt-1 text-xs text-slate-500">Email cannot be changed</p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-950">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={!editing}
              className={`mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none ${
                editing
                  ? 'bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
                  : 'bg-slate-50 cursor-not-allowed'
              }`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-950">Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              disabled={!editing}
              rows={3}
              className={`mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none ${
                editing
                  ? 'bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
                  : 'bg-slate-50 cursor-not-allowed resize-none'
              }`}
            />
          </div>
        </div>

        {editing && (
          <div className="mt-6 flex gap-3">
            <button
              onClick={handleSave}
              className="rounded-2xl bg-green-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-600"
            >
              Save Changes
            </button>
            <button
              onClick={() => setEditing(false)}
              className="rounded-2xl bg-slate-200 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-300"
            >
              Cancel
            </button>
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-semibold text-slate-950">Account Information</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Student ID</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{profile.studentId}</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">User ID</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{profile.userId}</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Enrolled Courses</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{profile.enrolledCourseIds.length}</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Grades Recorded</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{profile.grades.length}</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-semibold text-slate-950">Security Settings</h2>
        <p className="mt-2 text-sm text-slate-600">Manage your account security and password</p>
        <button className="mt-6 rounded-2xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200">
          Change Password
        </button>
      </section>
    </div>
  )
}

export default ProfilePage
