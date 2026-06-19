import React from 'react'
import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex rounded-full bg-slate-800 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-300">
              RH SaaS multi-tenant
            </span>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              Gérez planning, documents et congés dans une seule appli.
            </h1>
            <p className="max-w-xl text-lg text-slate-300 sm:text-xl">
              Une plateforme mobile-first sécurisée pour les PME et leurs équipes. Isolation par entreprise, signatures PDF, accès employé/admin et facturation Stripe intégrée.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/onboarding"
                className="inline-flex items-center justify-center rounded-3xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white">
                Créer un compte patron
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-3xl border border-slate-600 bg-transparent px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-400 hover:text-white">
                Se connecter
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-900/80 p-5">
                  <h2 className="text-sm uppercase tracking-[0.25em] text-slate-400">100% Mobile friendly</h2>
                  <p className="mt-3 text-lg font-semibold text-white">Navigation bottom bar, responsive, touch-friendly.</p>
                </div>
                <div className="rounded-3xl bg-slate-900/80 p-5">
                  <h2 className="text-sm uppercase tracking-[0.25em] text-slate-400">Sécurité RLS</h2>
                  <p className="mt-3 text-lg font-semibold text-white">Isolation absolue des données par organisation.</p>
                </div>
              </div>
              <div className="space-y-4 rounded-3xl bg-slate-950/60 p-5 text-slate-300">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Fonctionnalités</p>
                <ul className="space-y-3 text-sm leading-7">
                  <li>• Gestion de planning et CP</li>
                  <li>• Documents RH avec signature PDF</li>
                  <li>• Auth Google OAuth + onboarding client</li>
                  <li>• Facturation par palier Stripe</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
