import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 py-10 text-center sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white px-8 py-12 shadow-xl shadow-slate-200/70 ring-1 ring-slate-200">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">404 error</p>
          <h1 className="mt-6 text-4xl font-semibold text-slate-950">Page not found</h1>
          <p className="mt-4 text-sm leading-6 text-slate-600">The page you are looking for does not exist or may have been moved.</p>
          <Link
            to="/dashboard"
            className="mt-8 inline-flex rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  )
}

export default NotFound
