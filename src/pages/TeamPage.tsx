import React from 'react'

export default function TeamPage() {
  return (
    <div className="p-4 space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">Équipe</h1>
        <p className="mt-2 text-sm text-slate-600">Accédez aux profils et aux statuts des collaborateurs.</p>
      </div>
      <div className="space-y-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Jean Dupont</p>
              <p className="text-base font-semibold">Employé</p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">Actif</span>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Marie Curie</p>
              <p className="text-base font-semibold">Comptable</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">Admin</span>
          </div>
        </div>
      </div>
    </div>
  )
}
