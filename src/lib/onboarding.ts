import { supabase } from './supabaseClient'

export async function createOnboarding(orgName: string, email: string) {
  const { data, error } = await supabase.functions.invoke('create-onboarding', {
    body: JSON.stringify({ orgName, email })
  })

  if (error) {
    throw error
  }

  return data as { checkoutUrl?: string; organizationId?: string }
}

export async function createInvitation(email: string) {
  const { data, error } = await supabase.functions.invoke('create-invitation', {
    body: JSON.stringify({ email })
  })

  if (error) {
    throw error
  }

  return data as { inviteUrl?: string }
}

export async function acceptInvite(token: string) {
  const { data, error } = await supabase.functions.invoke('accept-invite', {
    body: JSON.stringify({ token })
  })

  if (error) {
    throw error
  }

  return data as { success: boolean }
}
