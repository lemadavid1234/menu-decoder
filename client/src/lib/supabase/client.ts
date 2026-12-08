import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}


export async function getClientAuthHeaders(): Promise<Record<string, string>> {

  const supabase = createClient()

  const { data, error } = await supabase.auth.getSession()

  if (error) {
    console.error(error)
  }

  if (!data.session) {
    return {}
  }

  return { Authorization: `Bearer ${data.session.access_token}` }
}