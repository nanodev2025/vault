import React, { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Menu, Home, Users, FileText, CalendarDays, ClipboardList } from 'lucide-react'
import { useAuth } from '../../lib/auth'

const navItems = [
  { to: '/app', label: 'Accueil', icon: Home },
  { to: '/app/team', label: 'Équipe', icon: Users },
  { to: '/app/docs', label: 'Docs', icon: FileText },
  { to: '/app/planning', label: 'Planning', icon: CalendarDays },
  { to: '/app/requests', label: 'Congés', icon: ClipboardList },
  { to: '/app/invitations', label: 'Invitations', icon: ClipboardList }
]

export default function AdminLayout() {
  const { profile, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="lg:flex">
        <aside className={`fixed inset-y-0 left-0 z-20 w-64 transform bg-white border-r border-slate-200 p-5 transition-transform duration-300 lg:relative lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'} lg:block`}>
          <div className="flex items-center justify-between pb-6">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Admin</p>
              <h2 className="mt-2 text-2xl font-semibold">SaaS RH</h2>
            </div>
            <button className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-slate-100" onClick={() => setOpen(false)}>
              <span className="sr-only">Fermer le menu</span>
              ✕
            </button>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition ${
                    active ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                  }`}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="mt-10 rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Connecté en tant que</p>
            <p className="mt-2">{profile?.full_name ?? 'Utilisateur'}</p>
            <p className="text-xs text-slate-500">{profile?.email ?? ''}</p>
            <button
              type="button"
              onClick={signOut}
              className="mt-4 w-full rounded-2xl bg-slate-900 px-3 py-2 text-white hover:bg-slate-800">
              Se déconnecter
            </button>
          </div>
        </aside>

        <div className="relative flex-1 lg:pl-64">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-3 shadow-sm lg:hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Admin</p>
                <h1 className="text-lg font-semibold">SaaS RH</h1>
              </div>
              <button
                type="button"
                className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-700"
                onClick={() => setOpen(true)}>
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </header>

          <main className="min-h-screen bg-slate-50 p-4 sm:p-6">
            <div className="flex flex-col gap-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">Organisation</p>
                <p className="mt-1 text-lg font-semibold">{profile?.organization_id ?? 'N/A'}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                <Outlet />
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
