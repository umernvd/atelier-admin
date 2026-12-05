import { getUsers } from './actions'
import UsersTable from '@/components/users/users-table'
import UsersSearch from '@/components/users/users-search'
import UsersStats from '@/components/users/users-stats'
import { createServiceRoleClient } from '@/lib/supabase/server'

export const dynamic = "force-dynamic";

interface UsersPageProps {
  // In Next.js 15, searchParams is a Promise
  searchParams: Promise<{ search?: string; page?: string }>
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
  // Await the promise — works in both Next 14 (plain object) and 15 (Promise)
  const params = await searchParams
  const search = params.search || ''
  const page = parseInt(params.page || '1')
  const pageSize = 25

  // Fetch users data
  const { users, total, totalPages } = await getUsers({
    search,
    page,
    pageSize,
  })

  // Fetch overall stats
  const supabase = await createServiceRoleClient()
  const [
    totalUsers,
    adminUsers,
    activeSubscriptions,
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_admin', true),
    supabase.from('profiles').select('id', { count: 'exact', head: true })
      .neq('stripe_subscription_id', null)
      .eq('subscription_status', 'active'),
  ])

  const stats = {
    totalUsers: totalUsers.count || 0,
    adminUsers: adminUsers.count || 0,
    activeSubscriptions: activeSubscriptions.count || 0,
    currentPage: page,
    totalPages,
    showing: users.length,
    total: total,
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-4xl font-black font-display uppercase tracking-tight text-ink">
          USERS
        </h1>
        <p className="mt-1 text-sm font-body font-medium text-ink">
          Manage user accounts, subscriptions, and permissions
        </p>
      </div>

      {/* Stats Cards */}
      <UsersStats stats={stats} />

      {/* Search */}
      <UsersSearch initialSearch={search} />

      {/* Users Table */}
      <div className="brutalist-card !p-0 overflow-hidden">
        <UsersTable
          users={users}
          currentPage={page}
          totalPages={totalPages}
          search={search}
        />
      </div>

      {/* Guidelines */}
      <div className="brutalist-card bg-canvas">
        <h3 className="text-base font-bold font-display text-ink mb-4 uppercase">
          Admin Guidelines
        </h3>
        <ul className="space-y-3 text-sm font-body text-ink">
          {[
            { color: 'bg-primary', text: 'Use search to find users by email address' },
            { color: 'bg-primary', text: 'Click View to see detailed usage statistics' },
            { color: 'bg-secondary', text: 'Admin status changes are logged in the audit trail' },
            { color: 'bg-secondary', text: 'You cannot remove your own admin status — another admin must do this' },
            { color: 'bg-ink', text: 'All mutations go through the service-role client — no key in the browser' },
          ].map(({ color, text }) => (
            <li key={text} className="flex items-start gap-3">
              <span className={`inline-block w-2 h-2 ${color} mt-1.5 shrink-0`} />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
