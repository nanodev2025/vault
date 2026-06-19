import React from 'react'

export default function HomePage() {
  return (
    <div className="p-4 space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">Tableau de bord</h1>
        <p className="mt-2 text-sm text-slate-600">Bienvenue sur votre espace RH. Choisissez une section pour commencer.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Planning</p>
          <p className="mt-2 text-lg font-semibold">Voir les horaires</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Docs</p>
          <p className="mt-2 text-lg font-semibold">Signer ou consulter</p>
        </div>
      </div>
    </div>
  )
}
