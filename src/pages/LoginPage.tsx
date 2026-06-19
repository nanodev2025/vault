import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { LogIn } from 'lucide-react'

export default function LoginPage() {
  const { signInWithGoogle, loading, session } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (session) {
      navigate('/app')
    }
  }, [session, navigate])

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md space-y-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-semibold text-slate-900">Connexion</h1>
              <p className="mt-2 text-sm text-slate-500">Connectez-vous avec Google pour gérer votre organisation ou consulter vos horaires.</p>
            </div>
            <button
              type="button"
              onClick={() => signInWithGoogle(window.location.href)}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
              <LogIn className="h-4 w-4" />
              {loading ? 'Connexion...' : 'Se connecter avec Google'}
            </button>
            <p className="text-center text-sm text-slate-500">
              Nouveau chez SaaS RH ? <Link to="/onboarding" className="font-medium text-slate-900 underline">Démarrer l'onboarding</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
