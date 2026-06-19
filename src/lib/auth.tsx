import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Session, User as SupabaseUser } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'

export type UserRole = 'admin' | 'employee'

export interface Profile {
  id: string
  organization_id: string
  full_name: string
  email: string
  phone?: string
  job_title?: string
  role: UserRole
  status: string
}

interface AuthContextValue {
  session: Session | null
  profile: Profile | null
  loading: boolean
  signInWithGoogle: (redirectTo?: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

async function fetchProfile(user: SupabaseUser | null) {
  if (!user) return null
  const response = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const data = response.data as Profile | null

  if (response.error) {
    console.error('Failed to load profile', response.error.message)
    return null
  }
  return data
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initialize = async () => {
      const {
        data: { session: currentSession }
      } = await supabase.auth.getSession()
      setSession(currentSession)
      setProfile(await fetchProfile(currentSession?.user ?? null))
      setLoading(false)
    }

    initialize()

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, authSession) => {
      setSession(authSession)
      setProfile(await fetchProfile(authSession?.user ?? null))
      setLoading(false)
    })

    return () => {
      listener?.subscription.unsubscribe()
    }
  }, [])

  const signInWithGoogle = async (redirectTo?: string) => {
    setLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo ?? window.location.href
      }
    })
    if (error) {
      console.error('Google sign-in failed', error.message)
    }
    setLoading(false)
  }

  const signOut = async () => {
    setLoading(true)
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
    setLoading(false)
  }

  const value = useMemo(
    () => ({ session, profile, loading, signInWithGoogle, signOut }),
    [session, profile, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
