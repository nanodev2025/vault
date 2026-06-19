import { serve } from 'https://deno.land/std@0.213.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')
const appUrl = Deno.env.get('APP_URL') ?? 'http://localhost:5173'

const client = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false
  }
})

async function createStripeCheckout(email: string) {
  if (!stripeSecret) return null
  const customerRes = await fetch('https://api.stripe.com/v1/customers', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${stripeSecret}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({ email })
  })
  const customerData = await customerRes.json()
  if (!customerRes.ok) return null

  const sessionRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${stripeSecret}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      mode: 'subscription',
      success_url: `${appUrl}/app`,
      cancel_url: `${appUrl}/onboarding`,
      customer: customerData.id,
      'line_items[0][price_data][currency]': 'eur',
      'line_items[0][price_data][product_data][name]': 'Abonnement RH SaaS',
      'line_items[0][price_data][unit_amount]': '2990',
      'line_items[0][price_data][recurring][interval]': 'month',
      'line_items[0][quantity]': '1'
    })
  })
  const sessionData = await sessionRes.json()
  return sessionData.url as string | undefined
}

serve(async (request) => {
  try {
    const { data: { user }, error: authError } = await client.auth.getUser(request.headers)
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    const body = await request.json()
    const orgName = body.orgName?.trim()
    const email = body.email?.trim()
    if (!orgName || !email) {
      return new Response(JSON.stringify({ error: 'Missing data' }), { status: 400 })
    }

    const { data: organization, error: orgError } = await client
      .from('organizations')
      .insert({ name: orgName, subscription_status: 'pending', employee_count: 1 })
      .select('id')
      .single()

    if (orgError || !organization) {
      return new Response(JSON.stringify({ error: orgError?.message || 'Failed to create organization' }), { status: 500 })
    }

    const profilePayload = {
      id: user.id,
      organization_id: organization.id,
      full_name: user.user_metadata?.full_name || email,
      email,
      role: 'admin',
      status: 'active'
    }

    await client.from('profiles').upsert(profilePayload, { onConflict: 'id' })

    const checkoutUrl = await createStripeCheckout(email)

    return new Response(JSON.stringify({ checkoutUrl, organizationId: organization.id }), {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 })
  }
})
