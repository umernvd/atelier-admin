// Server Component — runs inside a Suspense boundary so Next.js can stream
// the shell immediately while this async work resolves.
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LoginForm from './login-form'

interface LoginPageContentProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function LoginPageContent({
  searchParams,
}: LoginPageContentProps) {
  // Redirect already-authenticated admins straight to the dashboard.
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect('/admin')
  }

  // Safely unwrap searchParams (may be a Promise in Next 15).
  const params = searchParams ? await searchParams : {}
  const errorParam = params?.error

  const initialError =
    errorParam === 'access_denied'
      ? 'Access denied. You must be an administrator to access this panel.'
      : undefined

  return <LoginForm initialError={initialError} />
}
