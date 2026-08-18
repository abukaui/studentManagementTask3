import { useState } from 'react'

interface Setting {
  id: string
  name: string
  description: string
  value: boolean | string
  type: 'toggle' | 'input'
}

const SettingsPage = () => {
  const [settings, setSettings] = useState<Setting[]>([
    {
      id: '1',
      name: 'Enable Student Registration',
      description: 'Allow new students to register for courses',
      value: true,
      type: 'toggle',
    },
    {
      id: '2',
      name: 'Enrollment Deadline',
      description: 'Last date for students to enroll in courses',
      value: '2024-12-31',
      type: 'input',
    },
    {
      id: '3',
      name: 'Grade Release Date',
      description: 'Date when grades become visible to students',
      value: '2024-12-20',
      type: 'input',
    },
    {
      id: '4',
      name: 'Enable Email Notifications',
      description: 'Send email notifications to students about enrollment and grades',
      value: true,
      type: 'toggle',
    },
    {
      id: '5',
      name: 'System Maintenance Mode',
      description: 'Put the system in maintenance mode',
      value: false,
      type: 'toggle',
    },
  ])

  const handleToggle = (id: string) => {
    setSettings((prev) =>
      prev.map((setting) => (setting.id === id ? { ...setting, value: !setting.value } : setting))
    )
  }

  const handleInputChange = (id: string, value: string) => {
    setSettings((prev) =>
      prev.map((setting) => (setting.id === id ? { ...setting, value } : setting))
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-semibold text-slate-950">System Settings</h2>
        <p className="mt-2 text-sm text-slate-600">Configure system-wide settings and preferences</p>

        <div className="mt-6 space-y-4">
          {settings.map((setting) => (
            <div key={setting.id} className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-semibold text-slate-950">{setting.name}</p>
                <p className="text-sm text-slate-600">{setting.description}</p>
              </div>
              {setting.type === 'toggle' ? (
                <button
                  onClick={() => handleToggle(setting.id)}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
                    setting.value ? 'bg-green-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition ${
                      setting.value ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              ) : (
                <input
                  type="text"
                  value={setting.value}
                  onChange={(e) => handleInputChange(setting.id, e.target.value)}
                  className="rounded-2xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <button className="rounded-2xl bg-green-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-600">
            Save Settings
          </button>
          <button className="rounded-2xl bg-slate-200 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-300">
            Reset to Defaults
          </button>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-semibold text-slate-950">Backup & Database</h2>
        <p className="mt-2 text-sm text-slate-600">Manage system backups and database operations</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <button className="rounded-2xl border-2 border-slate-200 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-50">
            Create Backup
          </button>
          <button className="rounded-2xl border-2 border-slate-200 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-50">
            Restore Backup
          </button>
          <button className="rounded-2xl border-2 border-slate-200 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-50">
            View Logs
          </button>
          <button className="rounded-2xl border-2 border-red-200 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50">
            Clear Database
          </button>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-semibold text-slate-950">System Information</h2>
        <div className="mt-4 space-y-3 text-sm">
          <p>
            <span className="font-semibold text-slate-950">Version:</span> <span className="text-slate-600">1.0.0</span>
          </p>
          <p>
            <span className="font-semibold text-slate-950">Database:</span> <span className="text-slate-600">PostgreSQL 13</span>
          </p>
          <p>
            <span className="font-semibold text-slate-950">Last Updated:</span> <span className="text-slate-600">2024-08-17 10:30 AM</span>
          </p>
          <p>
            <span className="font-semibold text-slate-950">Total Users:</span> <span className="text-slate-600">256</span>
          </p>
        </div>
      </section>
    </div>
  )
}

export default SettingsPage
