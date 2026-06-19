import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { createOnboarding } from '../lib/onboarding'

export default function OnboardingPage() {
  const { session, profile, signInWithGoogle, loading } = useAuth()
  const [orgName, setOrgName] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (profile && profile.role === 'admin') {
      navigate('/app')
    }
  }, [profile, navigate])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!session) return

    setSubmitting(true)
    setMessage('Création de votre organisation...')

    try {
      const result = await createOnboarding(orgName, session.user.email ?? '')
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl
        return
      }
      setMessage('Organisation créée. Vous pouvez maintenant vous connecter.')
      setTimeout(() => navigate('/app'), 1200)
    } catch (error) {
      console.error(error)
      setMessage('Erreur lors de la création de l’organisation. Réessayez.')
    }
    setSubmitting(false)
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="space-y-6">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Onboarding</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-900">Créer votre organisation</h1>
              <p className="mt-2 text-sm text-slate-500">Connectez-vous avec Google pour démarrer votre compte patron.</p>
            </div>
            <button
              type="button"
              onClick={() => signInWithGoogle(window.location.origin + '/onboarding')}
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? 'Connexion...' : 'Se connecter avec Google'}
            </button>
            <p className="text-xs text-slate-500 mt-2">Remarque: assurez-vous d'avoir ajouté <code>{window.location.origin}</code> (ou votre URL de déploiement) à la liste des redirect URLs dans votre projet Supabase Auth.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="space-y-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Onboarding</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">Créer votre organisation</h1>
            <p className="mt-2 text-sm text-slate-500">Votre profil est connecté. Complétez le nom de l’entreprise et lancez l’abonnement.</p>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-slate-700">Nom de l'entreprise</label>
              <input
                value={orgName}
                onChange={(event) => setOrgName(event.target.value)}
                required
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                placeholder="Ex. Atelier RH"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
              {submitting ? 'Création en cours...' : 'Démarrer l’onboarding'}
            </button>
          </form>
          {message ? <p className="text-sm text-slate-600">{message}</p> : null}
        </div>
      </div>
    </div>
  )
}
