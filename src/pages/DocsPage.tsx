import React from 'react'

export default function DocsPage() {
  return (
    <div className="p-4 space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">Documents</h1>
        <p className="mt-2 text-sm text-slate-600">Vos fichiers RH et demandes de signature sont accessibles ici.</p>
      </div>
      <div className="space-y-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Contrat de travail</p>
          <p className="mt-1 text-base font-semibold">Votre document personnel</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Addendum</p>
          <p className="mt-1 text-base font-semibold">Signature requise</p>
        </div>
      </div>
    </div>
  )
}
