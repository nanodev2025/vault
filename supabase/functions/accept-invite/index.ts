import { serve } from 'https://deno.land/std@0.213.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const client = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
})

serve(async (request) => {
  try {
    const { data: { user }, error: authError } = await client.auth.getUser(request.headers)
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    const body = await request.json()
    const token = body.token?.trim()
    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing token' }), { status: 400 })
    }

    const { data: invitation, error: inviteError } = await client
      .from('invitations')
      .select('id, organization_id, email, expires_at, status')
      .eq('token', token)
      .single()

    if (inviteError || !invitation) {
      return new Response(JSON.stringify({ error: 'Invitation not found' }), { status: 404 })
    }

    if (invitation.status !== 'pending') {
      return new Response(JSON.stringify({ error: 'Invitation already used or invalid' }), { status: 400 })
    }

    if (new Date(invitation.expires_at) < new Date()) {
      return new Response(JSON.stringify({ error: 'Invitation expired' }), { status: 400 })
    }

    if (user.email !== invitation.email) {
      return new Response(JSON.stringify({ error: 'Le compte Google doit correspondre à l’email invité' }), { status: 403 })
    }

    const { data: existingProfile } = await client
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .single()

    if (!existingProfile) {
      await client.from('profiles').insert({
        id: user.id,
        organization_id: invitation.organization_id,
        full_name: user.user_metadata?.full_name || user.email,
        email: user.email,
        role: 'employee',
        status: 'active'
      })
    }

    await client.from('invitations').update({ status: 'accepted' }).eq('id', invitation.id)

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 })
  }
})
