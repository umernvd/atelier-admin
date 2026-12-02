import { getUsageDashboardData } from "./actions";
import UsageDashboardWrapper from "@/components/usage/usage-dashboard-wrapper";

export const dynamic = "force-dynamic";

export default async function UsagePage() {
  const data = await getUsageDashboardData();
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-4xl font-black font-display uppercase tracking-tight text-ink">
          USAGE & LIMITS
        </h1>
        <p className="mt-1 text-sm font-body font-medium text-ink/80">
          Monitor today&apos;s AI & tag usage and configure live plan & global caps
        </p>
      </div>
      <UsageDashboardWrapper initialData={data} />
    </div>
  );
}