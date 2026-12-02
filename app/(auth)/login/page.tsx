import { Suspense } from 'react'
import LoginForm from '@/components/auth/login-form'
import LoginPageContent from '@/components/auth/login-page-content'

// Static outer shell — no dynamic APIs here, so this can prerender fine.
// All dynamic access (cookies → session check, searchParams) lives in
// the Suspense boundary inside LoginPageContent.
export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Brand header */}
        <div className="text-center">
          <h1 className="font-display font-black text-[2rem] uppercase tracking-widest text-ink">
            ATELIER
          </h1>
          <p className="mt-1 text-sm font-body text-ink/60 uppercase tracking-wider">
            Admin Panel
          </p>
        </div>

        {/* Dynamic content (session check + searchParams) in Suspense */}
        <Suspense fallback={<LoginForm initialError={undefined} />}>
          <LoginPageContent />
        </Suspense>

        <p className="text-center text-sm text-ink/50 font-body">
          Internal staff only. Contact your administrator for access.
        </p>
      </div>
    </div>
  )
}