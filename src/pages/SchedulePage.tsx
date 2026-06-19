import React from 'react'

export default function SchedulePage() {
  return (
    <div className="p-4 space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">Planning</h1>
        <p className="mt-2 text-sm text-slate-600">Consultez votre planning et ceux de vos collègues.</p>
      </div>
      <div className="space-y-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">9:00 - 17:00</p>
          <p className="mt-1 text-base font-semibold">Jean Dupont • Marketing</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">10:00 - 18:00</p>
          <p className="mt-1 text-base font-semibold">Marie Curie • Finance</p>
        </div>
      </div>
    </div>
  )
}
