import { createServiceRoleClient } from '@/lib/supabase/server'

export default async function SetupTestPage() {
  let connectionStatus = 'Checking...'
  let errorMessage = ''
  let envStatus = {
    hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  }

  try {
    const supabase = await createServiceRoleClient()
    
    // Try a simple query
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)
      .single()
    
    if (error) {
      connectionStatus = 'Connection failed'
      errorMessage = error.message
    } else {
      connectionStatus = 'Connected successfully! ✅'
    }
  } catch (error) {
    connectionStatus = 'Setup error'
    errorMessage = error instanceof Error ? error.message : 'Unknown error'
  }

  return (
    <div className="min-h-screen bg-canvas p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-black font-display text-ink mb-8">
          SETUP TEST
        </h1>
        
        <div className="space-y-6">
          {/* Environment Status */}
          <div className="brutalist-card">
            <h2 className="text-xl font-bold font-display text-ink mb-4">
              Environment Variables
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-ink">NEXT_PUBLIC_SUPABASE_URL:</span>
                <span className={`px-3 py-1 text-sm font-bold ${
                  envStatus.hasUrl ? 'bg-primary text-ink' : 'bg-secondary text-ink'
                }`}>
                  {envStatus.hasUrl ? 'SET' : 'MISSING'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink">NEXT_PUBLIC_SUPABASE_ANON_KEY:</span>
                <span className={`px-3 py-1 text-sm font-bold ${
                  envStatus.hasAnonKey ? 'bg-primary text-ink' : 'bg-secondary text-ink'
                }`}>
                  {envStatus.hasAnonKey ? 'SET' : 'MISSING'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink">SUPABASE_SERVICE_ROLE_KEY:</span>
                <span className={`px-3 py-1 text-sm font-bold ${
                  envStatus.hasServiceKey ? 'bg-primary text-ink' : 'bg-ink/20 text-ink'
                }`}>
                  {envStatus.hasServiceKey ? 'SET' : 'OPTIONAL'}
                </span>
              </div>
            </div>
          </div>

          {/* Connection Test */}
          <div className="brutalist-card">
            <h2 className="text-xl font-bold font-display text-ink mb-4">
              Database Connection
            </h2>
            <div className={`p-4 border-3 ${
              connectionStatus.includes('✅') 
                ? 'border-primary bg-primary/10' 
                : 'border-secondary bg-secondary/10'
            }`}>
              <div className="font-bold text-ink mb-2">{connectionStatus}</div>
              {errorMessage && (
                <div className="text-sm text-ink/80 mt-2">
                  Error: {errorMessage}
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          <div className="brutallist-card bg-canvas/50">
            <h2 className="text-xl font-bold font-display text-ink mb-4">
              Next Steps
            </h2>
            <div className="space-y-3">
              {!envStatus.hasUrl || !envStatus.hasAnonKey ? (
                <div className="p-3 border-2 border-secondary bg-secondary/10">
                  <h3 className="font-bold text-ink mb-1">⚠️ Missing Required Keys</h3>
                  <p className="text-sm text-ink/80">
                    1. Copy .env.local to .env: <code className="bg-ink/10 px-2 py-1">cp .env.local .env</code>
                  </p>
                  <p className="text-sm text-ink/80 mt-1">
                    2. Or get your real keys from Supabase dashboard
                  </p>
                </div>
              ) : null}
              
              {envStatus.hasUrl && envStatus.hasAnonKey && !connectionStatus.includes('✅') ? (
                <div className="p-3 border-2 border-ink bg-ink/5">
                  <h3 className="font-bold text-ink mb-1">🔧 Connection Issues</h3>
                  <p className="text-sm text-ink/80">
                    Check that your Supabase project is active and the keys are correct.
                  </p>
                </div>
              ) : null}
              
              {connectionStatus.includes('✅') ? (
                <div className="p-3 border-2 border-primary bg-primary/10">
                  <h3 className="font-bold text-ink mb-1">✅ Ready to Go!</h3>
                  <p className="text-sm text-ink/80">
                    Your setup is complete. Go to <a href="/login" className="text-primary underline">/login</a> to access the admin panel.
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex space-x-4">
            <a 
              href="/login" 
              className="brutalist-press brutalist-button flex-1 text-center"
            >
              Go to Login
            </a>
            <a 
              href="/admin" 
              className="brutalist-press brutalist-button flex-1 text-center"
            >
              Go to Admin
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}