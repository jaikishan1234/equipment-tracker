import { Header } from '../components/Header.jsx'

export function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold text-slate-900">
          Equipment Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track and manage your equipment inventory.
        </p>
      </main>
    </div>
  )
}
