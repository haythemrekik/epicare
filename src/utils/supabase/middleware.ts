import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // If the user is authenticated via mock auth, skip Supabase session check entirely
  const mockCookie = request.cookies.get('epicare_mock_logged_in')
  if (mockCookie?.value === 'true') {
    return supabaseResponse
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("your-project-id")) {
    return supabaseResponse
  }

  try {
    const supabase = createServerClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
            supabaseResponse = NextResponse.next({
              request,
            })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    // IMPORTANT: Avoid writing any logic between createServerClient and
    // supabase.auth.getUser(). A simple mistake can make it very difficult to debug
    // issues with users being signed out.

    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Protected routes configuration:
    const path = request.nextUrl.pathname

    if (path.startsWith('/dashboard')) {
      if (!user) {
        // Rediriger vers la page de login
        const url = request.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
      }

      // Check role if needed (metadata or database query)
    }

    if (path.startsWith('/lab/dashboard')) {
      if (!user) {
        // Rediriger vers la page de login
        const url = request.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
      }
    }

    return supabaseResponse
  } catch (e) {
    console.error("Middleware Supabase updateSession failed", e)
    return supabaseResponse
  }
}
