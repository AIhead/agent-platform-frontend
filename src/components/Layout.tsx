import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuthStore, useIsAdmin } from '../stores/authStore'
import { Bot, BookOpen, User } from 'lucide-react'

export default function Layout() {
  const location = useLocation()
  const isAdmin = useIsAdmin()

  const tabs = [
    { path: '/', label: '智能体', icon: Bot },
    { path: '/knowledge', label: '知识库', icon: BookOpen },
    { path: '/profile', label: '我的', icon: User },
  ]

  const currentTab = tabs.find(
    (t) => t.path === location.pathname || (t.path === '/' && location.pathname.startsWith('/agent'))
  )

  return (
    <div className="flex justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md flex flex-col min-h-screen bg-white shadow-sm relative">
        {/* Header — hidden on agent pages (agent has its own header) */}
        {!location.pathname.startsWith('/agent') && (
          <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 px-4 h-11 flex items-center justify-between">
            <h1 className="text-base font-bold text-gray-900">{currentTab?.label || 'AI 智能体'}</h1>
            {isAdmin && (
              <span className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full font-medium">管理端</span>
            )}
          </header>
        )}

        <main className="flex-1 overflow-y-auto pb-16">
          <Outlet />
        </main>

        {/* Bottom tabs */}
        <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-100 z-50">
          <div className="flex">
            {tabs.map((tab) => {
              const isActive =
                tab.path === '/'
                  ? location.pathname === '/' || location.pathname.startsWith('/agent')
                  : location.pathname.startsWith(tab.path)
              return (
                <Link
                  key={tab.path}
                  to={tab.path}
                  className={`flex-1 flex flex-col items-center py-1.5 gap-0.5 text-[10px] transition-colors ${
                    isActive ? 'text-primary-500' : 'text-gray-400'
                  }`}
                >
                  <tab.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  {tab.label}
                </Link>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}
