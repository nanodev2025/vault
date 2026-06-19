import React, { useState } from 'react'
import { createInvitation } from '../lib/onboarding'

export default function InvitationPage() {
  const [email, setEmail] = useState('')
  const [inviteUrl, setInviteUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setMessage('Création du lien d’invitation...')
    try {
      const result = await createInvitation(email)
      setInviteUrl(result.inviteUrl ?? '')
      setMessage('Lien d’invitation créé. Copiez-le ou envoyez-le à votre employé.')
    } catch (error) {
      console.error(error)
      setMessage('Une erreur est survenue lors de la création du lien.')
    }
    setLoading(false)
  }

  return (
    <div className="p-4 space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Inviter un employé</h1>
        <p className="mt-2 text-sm text-slate-600">Créez un lien d’invitation valide 15 jours pour ajouter un collaborateur à votre organisation.</p>
      </div>
      <form onSubmit={handleCreate} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <label className="space-y-2 text-sm text-slate-700">
          Email de l’employé
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            required
            placeholder="marie@entreprise.com"
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-3xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? 'Création...' : 'Créer le lien'}
        </button>
      </form>
      {message ? <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{message}</div> : null}
      {inviteUrl ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-semibold">Lien d’invitation</p>
          <p className="mt-2 break-all text-slate-900">{inviteUrl}</p>
        </div>
      ) : null}
    </div>
  )
}
