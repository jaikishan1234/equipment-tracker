import { useState } from 'react'
import { LogOut, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../features/auth/useAuth.js'

export function Header() {
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setIsLoggingOut(true)

    try {
      const response = await logout()
      toast.success(response?.message || 'Logout successful')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Logout failed. Please try again.',
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex rounded-lg bg-slate-900 p-1.5 text-white">
            <Package className="h-5 w-5" />
          </span>
          <span className="text-base font-semibold text-slate-900 sm:text-lg">
            Equipment Tracker
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <span className="hidden max-w-48 truncate text-sm font-medium text-slate-700 sm:block">
            {user?.name}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
