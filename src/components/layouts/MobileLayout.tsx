import React from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Home, Users, FileText, CalendarDays, ClipboardList } from 'lucide-react'

const NavButton: React.FC<{ to: string; label: string; Icon: any }> = ({ to, label, Icon }) => {
  const loc = useLocation()
  const active = loc.pathname === to
  return (
    <Link to={to} className={`flex-1 px-2 py-2 flex flex-col items-center text-xs ${active ? 'text-blue-600' : 'text-slate-600'}`}>
      <Icon className="w-5 h-5" />
      <span className="mt-1">{label}</span>
    </Link>
  )
}

export default function MobileLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <main className="flex-1">
        <Outlet />
      </main>

      <nav className="border-t bg-white footer-safe">
        <div className="max-w-screen-md mx-auto flex">
          <NavButton to="/app" label="Accueil" Icon={Home} />
          <NavButton to="/app/team" label="Équipe" Icon={Users} />
          <NavButton to="/app/planning" label="Planning" Icon={CalendarDays} />
          <NavButton to="/app/docs" label="Docs" Icon={FileText} />
        </div>
      </nav>
    </div>
  )
}
