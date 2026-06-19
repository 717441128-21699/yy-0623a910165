import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CircleDot, LayoutDashboard, Radar, User } from 'lucide-react'
import { useStore } from '@/store'

const navLinks = [
  { to: '/', label: '车库看板', icon: LayoutDashboard },
  { to: '/radar', label: '找车雷达', icon: Radar },
  { to: '/profile', label: '个人中心', icon: User },
]

export default function Layout() {
  const location = useLocation()
  const { currentPlayerId, getPlayerById } = useStore()
  const currentPlayer = getPlayerById(currentPlayerId)
  const isHomePage = location.pathname === '/'

  return (
    <div className="min-h-screen bg-garage-bg relative">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#ff6a1a08_0%,_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_#00c8ff06_0%,_transparent_50%)]" />
      </div>

      <nav className="fixed top-0 left-0 right-0 z-50 bg-garage-surface/80 backdrop-blur-lg border-b border-garage-border/50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2">
            <CircleDot className="w-6 h-6 text-garage-orange" />
            <span className="text-lg font-black text-garage-text tracking-wider">城内车库</span>
          </NavLink>

          <div className="hidden sm:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-garage-orange bg-garage-orange/10'
                      : 'text-garage-muted hover:text-garage-text hover:bg-garage-hover'
                  }`
                }
              >
                <link.icon className="w-4 h-4" />
                <span>{link.label}</span>
              </NavLink>
            ))}
          </div>

          {currentPlayer && (
            <div className="flex items-center gap-2">
              <img
                src={currentPlayer.avatar}
                alt={currentPlayer.nickname}
                className="w-7 h-7 rounded-full border border-garage-border object-cover"
              />
              <span className="text-sm text-garage-muted hidden sm:inline">{currentPlayer.nickname}</span>
            </div>
          )}
        </div>
      </nav>

      <main className="relative z-10 pt-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {isHomePage && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="fixed bottom-8 right-8 z-50"
          >
            <NavLink
              to="/radar"
              className="flex items-center justify-center w-14 h-14 rounded-full bg-garage-orange shadow-card hover:shadow-neon-blue transition-shadow duration-300"
            >
              <Radar className="w-6 h-6 text-white animate-radar-pulse" />
            </NavLink>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
