import { createServiceRoleClient } from "@/lib/supabase/server";
import { unstable_cache } from "next/cache";
import Link from "next/link";
import {
  Users,
  CreditCard,
  BarChart3,
  ArrowRight,
  Crown,
  TrendingUp,
} from "lucide-react";

export const dynamic = "force-dynamic";

const getDashboardStats = unstable_cache(
  async () => {
    const supabase = await createServiceRoleClient();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

    const [usersCount, activeSubscriptions, totalUsageRows, adminCount] =
      await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .neq("stripe_subscription_id", null)
          .eq("subscription_status", "active"),
        supabase
          .from("ai_usage")
          .select("used")
          .gte("usage_date", thirtyDaysAgoStr)
          .limit(1000),
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("is_admin", true),
      ]);

    const totalAiUsage = totalUsageRows.data
      ? totalUsageRows.data.reduce(
          (sum, item: { used: number }) => sum + item.used,
          0
        )
      : 0;

    return { usersCount, activeSubscriptions, totalAiUsage, adminCount };
  },
  ["dashboard-stats"],
  { revalidate: 60 }
);

export default async function AdminDashboard() {
  const { usersCount, activeSubscriptions, totalAiUsage, adminCount } =
    await getDashboardStats();

  const stats = [
    {
      name: "Total Users",
      value: usersCount.count?.toLocaleString() ?? "0",
      icon: Users,
      accent: "bg-primary",
      href: "/admin/users",
    },
    {
      name: "Active Subscriptions",
      value: activeSubscriptions.count?.toLocaleString() ?? "0",
      icon: CreditCard,
      accent: "bg-secondary",
      href: "/admin/users",
    },
    {
      name: "Total AI Usage",
      value: totalAiUsage.toLocaleString(),
      icon: BarChart3,
      accent: "bg-ink",
      href: "/admin/usage",
    },
  ];

  const quickActions = [
    {
      label: "Manage Users",
      href: "/admin/users",
      description: "View, search, and edit user accounts",
      icon: Users,
    },
    {
      label: "View Usage",
      href: "/admin/usage",
      description: "AI and tag usage analytics",
      icon: TrendingUp,
    },
    {
      label: "Manage Plans",
      href: "/admin/plans",
      description: "Configure subscription plans",
      icon: CreditCard,
    },
    {
      label: "Pro Codes",
      href: "/admin/pro-codes",
      description: "Generate and track promo codes",
      icon: Crown,
    },
  ];

  return (
    <div className="space-y-12 p-8">
      {/* Page header */}
      <div>
        <h1 className="text-4xl font-black font-display uppercase tracking-tight text-ink">
          DASHBOARD
        </h1>
        <p className="mt-1 text-sm font-body font-medium text-ink">
          Overview of your Atelier platform
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          // Use white/canvas icon for ink background, ink for others
          const iconColor = stat.accent === "bg-ink" ? "text-canvas" : "text-ink";
          return (
            <Link
              key={stat.name}
              href={stat.href}
              className="brutalist-card brutalist-press !p-6 flex items-start justify-between"
            >
              <div>
                <p className="text-sm font-bold font-display uppercase tracking-wide text-ink mb-1">{stat.name}</p>
                <p className="text-4xl font-black font-display text-ink">
                  {stat.value}
                </p>
              </div>
              <div
                className={`${stat.accent} w-12 h-12 border-3 border-ink flex items-center justify-center shrink-0`}
              >
                <Icon className={`w-6 h-6 ${iconColor}`} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick actions + admin info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Quick actions */}
        <div className="brutalist-card !p-0 overflow-hidden">
          <div className="border-b-3 border-ink px-6 py-4">
            <h2 className="font-display font-black text-lg uppercase tracking-tight text-ink">
              Quick Actions
            </h2>
          </div>
          <div className="divide-y-3 divide-ink border-ink">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="brutalist-press flex items-center justify-between px-6 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 border-3 border-ink bg-canvas flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-ink" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm uppercase tracking-wide text-ink">
                        {action.label}
                      </p>
                       <p className="text-xs font-body text-ink mt-0.5">
                         {action.description}
                       </p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-ink" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Platform summary */}
        <div className="brutalist-card !p-0 overflow-hidden">
          <div className="border-b-3 border-ink px-6 py-4">
            <h2 className="font-display font-black text-lg uppercase tracking-tight text-ink">
              Platform Summary
            </h2>
          </div>
          <div className="p-6 space-y-4">
            {[
              { label: "Total users", value: usersCount.count?.toLocaleString() ?? "0" },
              { label: "Admin users", value: adminCount.count?.toLocaleString() ?? "0" },
              { label: "Active subscriptions", value: activeSubscriptions.count?.toLocaleString() ?? "0" },
              { label: "Total AI usage (all time)", value: totalAiUsage.toLocaleString() },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex items-center justify-between py-2 border-b-2 border-dashed border-ink last:border-0"
              >
                <span className="text-sm font-bold font-display text-ink">{label}</span>
                <span className="font-display font-bold text-ink">{value}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="border-t-3 border-ink px-6 py-4">
            <Link
              href="/admin/users"
              className="brutalist-press brutalist-button w-full flex items-center justify-center gap-2"
            >
              <Users className="w-4 h-4" />
              Manage Users
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}