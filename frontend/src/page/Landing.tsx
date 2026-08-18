import { Link } from 'react-router-dom'

const Landing = () => {
  const features = [
    {
      title: 'Smart enrollment flow',
      description: 'Track every registration, seat count, and student status from a single campus-ready dashboard.',
    },
    {
      title: 'Admin-first control',
      description: 'Give staff efficient tools to review classes, approvals, and profile updates without friction.',
    },
    {
      title: 'Clear student insights',
      description: 'Surface course progress and academic activity in a layout designed for quick decision-making.',
    },
  ]

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_35%,_#f8fafc_100%)] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-lg font-black tracking-tight text-slate-900">CampusFlow</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-500">Student management</p>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-slate-900">Features</a>
            <a href="#overview" className="transition hover:text-slate-900">Overview</a>
            <a href="#support" className="transition hover:text-slate-900">Support</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-300 transition hover:bg-slate-800"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-indigo-700">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Built for modern campuses
            </span>

            <div className="space-y-5">
              <h1 className="max-w-xl text-4xl font-black leading-tight tracking-[-0.06em] text-slate-950 sm:text-5xl lg:text-6xl">
                Simplify student life with one smarter platform.
              </h1>
              <p className="max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                From enrollment to course tracking, CampusFlow helps students and staff stay informed,
                organized, and ready for every semester milestone.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-300/60 transition hover:scale-[1.02]"
              >
                Get started
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
              >
                View login
              </Link>
            </div>

            <div className="grid max-w-lg gap-4 pt-3 sm:grid-cols-3">
              {[
                { value: '8k+', label: 'Students' },
                { value: '96%', label: 'Retention' },
                { value: '24/7', label: 'Access' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm">
                  <p className="text-2xl font-black tracking-tight text-slate-950">{stat.value}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="overview" className="relative">
            <div className="absolute -left-6 top-10 h-32 w-32 rounded-full bg-violet-300/40 blur-3xl" />
            <div className="absolute -right-6 bottom-2 h-32 w-32 rounded-full bg-cyan-300/40 blur-3xl" />

            <div className="relative rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-[0_30px_80px_-25px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:p-6">
              <div className="rounded-[1.5rem] bg-slate-950 p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">Overview</p>
                    <h2 className="mt-2 text-2xl font-bold">Spring 2026</h2>
                  </div>
                  <div className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    +12.4%
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-white/6 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-300">
                      <span>Course completion</span>
                      <span>87%</span>
                    </div>
                    <div className="mt-3 h-2.5 rounded-full bg-slate-700">
                      <div className="h-2.5 w-[87%] rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400" />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-white/6 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Active courses</p>
                      <p className="mt-3 text-3xl font-black">42</p>
                    </div>
                    <div className="rounded-2xl bg-white/6 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-300">New enrollments</p>
                      <p className="mt-3 text-3xl font-black">320</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Today's focus</p>
                    <p className="mt-2 text-lg font-bold text-slate-900">Advising sessions</p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-xl text-indigo-600">
                    ✓
                  </div>
                </div>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                    <span>Student check-ins</span>
                    <span className="font-semibold text-slate-900">18</span>
                  </li>
                  <li className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                    <span>Pending approvals</span>
                    <span className="font-semibold text-amber-600">09</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <section id="features" className="mt-20">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-indigo-600">Why campuses choose us</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Everything your academic team needs to operate smoothly.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="group rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-lg font-bold text-white shadow-lg shadow-indigo-200">
                  +
                </div>
                <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-base leading-7 text-slate-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  )
}

export default Landing
