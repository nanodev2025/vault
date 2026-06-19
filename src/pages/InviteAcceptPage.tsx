import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { acceptInvite } from '../lib/onboarding'
import { useAuth } from '../lib/auth'

export default function InviteAcceptPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { session, signInWithGoogle, loading } = useAuth()
  const [message, setMessage] = useState('Vérification de l’invitation...')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      setError('Token d’invitation manquant.')
      return
    }

    const proceed = async () => {
      if (!session) {
        return
      }

      try {
        await acceptInvite(token)
        setMessage('Invitation acceptée ! Vous allez être redirigé vers votre espace.')
        setTimeout(() => {
          navigate('/app')
        }, 1200)
      } catch (err) {
        setError('Impossible d’accepter l’invitation. Vérifiez le lien ou reconnectez-vous.')
      }
    }

    proceed()
  }, [session, token, navigate])

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 p-4">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-600">Token d’invitation manquant.</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-4">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-rose-600">{error}</p>
          <button
            type="button"
            onClick={() => signInWithGoogle(window.location.href)}
            className="mt-4 rounded-3xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800">
            Reconnectez-vous avec Google
          </button>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 p-4">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-600">Veuillez vous connecter avec Google pour accepter l’invitation.</p>
          <button
            type="button"
            onClick={() => signInWithGoogle(window.location.href)}
            disabled={loading}
            className="mt-4 rounded-3xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
            {loading ? 'Connexion...' : 'Connexion avec Google'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">{message}</p>
      </div>
    </div>
  )
}
