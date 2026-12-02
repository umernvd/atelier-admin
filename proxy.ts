import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

export async function proxy(request: NextRequest) {
  console.log('[Middleware] Request:', request.method, request.nextUrl.pathname);
  
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Check if environment variables are set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('[Middleware] Missing Supabase environment variables');

    // For development, allow access but show warning
    if (process.env.NODE_ENV === "development") {
      console.warn('[Middleware] Running in development mode without Supabase credentials');

      // Protect admin routes by redirecting to login
      if (request.nextUrl.pathname.startsWith("/admin")) {
        console.log('[Middleware] No credentials, redirecting to login');
        return NextResponse.redirect(new URL("/login", request.url));
      }

      return response;
    }

    // In production, we need the credentials
    throw new Error("Supabase credentials are required");
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Refresh session if expired
  const {
    data: { session },
  } = await supabase.auth.getSession();
  
  console.log('[Middleware] Session:', session ? 'exists' : 'none', 'for', request.nextUrl.pathname);

  // Protect admin routes - only check session existence, not admin status
  // Admin verification is handled by the layout server component via requireAdmin()
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!session) {
      console.log('[Middleware] No session, redirecting to login');
      return NextResponse.redirect(new URL("/login", request.url));
    }
    console.log('[Middleware] Session exists, allowing access to admin');
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - login page
     */
    "/((?!_next/static|_next/image|favicon.ico|public|login).*)",
  ],
};
