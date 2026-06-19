import { serve } from 'https://deno.land/std@0.213.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const appUrl = Deno.env.get('APP_URL') ?? 'http://localhost:5173'
const sendgridKey = Deno.env.get('SENDGRID_API_KEY')
const sendgridFrom = Deno.env.get('SENDGRID_FROM_EMAIL') ?? 'no-reply@example.com'

const client = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
})

async function sendEmail(email: string, inviteUrl: string) {
  if (!sendgridKey) return
  await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${sendgridKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      personalizations: [
        {
          to: [{ email }],
          subject: 'Invitation à rejoindre SaaS RH'
        }
      ],
      from: { email: sendgridFrom },
      content: [
        {
          type: 'text/plain',
          value: `Vous avez été invité à rejoindre votre entreprise sur SaaS RH. Cliquez sur le lien suivant pour accepter : ${inviteUrl}`
        }
      ]
    })
  })
}

serve(async (request) => {
  try {
    const { data: { user }, error: authError } = await client.auth.getUser(request.headers)
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('organization_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile || profile.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 })
    }

    const body = await request.json()
    const email = body.email?.trim()
    if (!email) {
      return new Response(JSON.stringify({ error: 'Missing email' }), { status: 400 })
    }

    const token = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()

    const { error: inviteError } = await client.from('invitations').insert({
      organization_id: profile.organization_id,
      email,
      token,
      expires_at: expiresAt,
      status: 'pending',
      created_by: user.id
    })

    if (inviteError) {
      return new Response(JSON.stringify({ error: inviteError.message }), { status: 500 })
    }

    const inviteUrl = `${appUrl}/invite/${token}`
    await sendEmail(email, inviteUrl)

    return new Response(JSON.stringify({ inviteUrl }), { headers: { 'Content-Type': 'application/json' } })
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 })
  }
})
