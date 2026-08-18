import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const Login = () => {
  const auth = useAuth()
  const navigate = useNavigate()
  const [credential, setCredential] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (!credential || !password) {
      setError('Please enter your email or student ID and password.')
      return
    }

    const result = await auth.login(credential, password)
    if (!result.success) {
      setError(result.message)
      return
    }

    const role = result.user?.role ?? auth.userRole
    if (role === 'admin') {
      navigate('/admin')
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full rounded-3xl bg-white px-6 py-10 shadow-xl shadow-slate-200/70 ring-1 ring-slate-200 sm:px-10">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-indigo-600">Student Login</p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">Sign in to your account</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">Use your email or student ID and password to access the dashboard.</p>
          </div>

          {error ? (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <form className="space-y-6" onSubmit={handleFormSubmit}>
            <div>
              <label htmlFor="credential" className="block text-sm font-medium text-slate-700">
                Email or Student ID
              </label>
              <div className="mt-2">
                <input
                  id="credential"
                  name="credential"
                  type="text"
                  value={credential}
                  onChange={(event) => setCredential(event.target.value)}
                  placeholder="admin@school.local or S1001"
                  className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="mt-2">
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full justify-center rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              Sign in
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don’t have an account?{' '}
            <Link to="/register" className="font-medium text-indigo-600 transition hover:text-indigo-700">
              Register here
            </Link>
          </p>
          <p className="mt-3 text-center text-sm text-slate-500">
            <Link to="/" className="font-medium text-slate-700 transition hover:text-slate-900">
              Back to home
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login
