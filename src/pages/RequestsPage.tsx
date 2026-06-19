import React from 'react'

export default function RequestsPage() {
  return (
    <div className="p-4 space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">Congés</h1>
        <p className="mt-2 text-sm text-slate-600">Suivez le statut de vos demandes de congé.</p>
      </div>
      <div className="space-y-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Demande du 12 au 16 juillet</p>
          <p className="mt-1 text-base font-semibold">Statut : En attente</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Demande du 1er au 2 août</p>
          <p className="mt-1 text-base font-semibold">Statut : Approuvé</p>
        </div>
      </div>
    </div>
  )
}
