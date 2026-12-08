import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { connection } from "next/server"

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet, _headers) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have a proxy refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

export async function getServerAuthHeaders(): Promise<Record<string,string>> {
  
  await connection(); //tells Next.js this work only runs at real request time, never in a prerender
  
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error(error);
  }

  if (!data.session) {
    return {} //FastAPI endpoint will handle no authorization with 401 Unauthorized
  }
  
  //returns plain object, spread or passed as fetch headers
  return { Authorization: `Bearer ${data.session.access_token}` };
}