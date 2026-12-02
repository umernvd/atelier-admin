"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  BarChart3,
  Crown,
  Gauge,
  Save,
  Sliders,
  Tag,
  Users,
} from "lucide-react";
import {
  updateGlobalTagLimit,
  updatePlanLimits,
  type SubscriptionPlanRow,
  type UsageDashboardData,
} from "@/app/admin/usage/actions";
import { BrutalistInput } from "@/components/ui/brutalist-input";

interface UsageDashboardProps {
  initialData: UsageDashboardData;
}

export default function UsageDashboard({ initialData }: UsageDashboardProps) {
  const router = useRouter();
  const {
    today,
    plans,
    todayAiTotal,
    todayTagTotal,
    globalTagLimit,
    globalSettingConfigured,
    topTagUsers,
  } = initialData;

  const [globalLimitInput, setGlobalLimitInput] = useState(
    String(globalTagLimit),
  );
  const [savingGlobal, setSavingGlobal] = useState(false);

  const [planDrafts, setPlanDrafts] = useState<
    Record<string, { daily_ai_limit: string; daily_tag_limit: string }>
  >(() =>
    Object.fromEntries(
      plans.map((p) => [
        p.plan,
        {
          daily_ai_limit: String(p.daily_ai_limit),
          daily_tag_limit: String(p.daily_tag_limit),
        },
      ]),
    ),
  );
  const [savingPlan, setSavingPlan] = useState<string | null>(null);

  const usagePercent =
    globalTagLimit > 0 ? Math.round((todayTagTotal / globalTagLimit) * 100) : 0;
  const exceedsWarningThreshold =
    globalTagLimit > 0 && todayTagTotal > globalTagLimit * 0.8;

  const planLimitMap = new Map(plans.map((p) => [p.plan, p.daily_tag_limit]));

  const parsePositiveInt = (raw: string, label: string): number | null => {
    const num = Number(raw);
    if (!Number.isInteger(num) || num < 1) {
      toast.error(`${label} must be a positive integer (>= 1)`);
      return null;
    }
    return num;
  };

  const handleSaveGlobalLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parsePositiveInt(globalLimitInput, "Global daily tag cap");
    if (limit === null) return;

    setSavingGlobal(true);
    try {
      await updateGlobalTagLimit({ limit });
      toast.success(
        `Global daily tag cap updated to ${limit.toLocaleString()}`,
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update global tag cap",
      );
    } finally {
      setSavingGlobal(false);
    }
  };

  const handleSavePlan = async (plan: SubscriptionPlanRow) => {
    const draft = planDrafts[plan.plan];
    if (!draft) return;

    const dailyAiLimit = parsePositiveInt(
      draft.daily_ai_limit,
      `${plan.display_name} daily AI limit`,
    );
    if (dailyAiLimit === null) return;

    const dailyTagLimit = parsePositiveInt(
      draft.daily_tag_limit,
      `${plan.display_name} daily tag limit`,
    );
    if (dailyTagLimit === null) return;

    setSavingPlan(plan.plan);
    try {
      await updatePlanLimits({
        plan: plan.plan,
        daily_ai_limit: dailyAiLimit,
        daily_tag_limit: dailyTagLimit,
      });
      toast.success(
        `${plan.display_name} limits updated — effective on next mobile request`,
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update plan limits",
      );
    } finally {
      setSavingPlan(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-[2rem] font-black font-display uppercase tracking-tight text-ink">
            USAGE & LIMITS
          </h1>
          <p className="mt-1 text-sm font-body font-medium text-ink/80">
            Monitor today&apos;s AI & tag usage ({today} UTC) and configure
            live plan & global caps
          </p>
        </div>
      </div>

      {/* 80% Cap Warning Banner */}
      {exceedsWarningThreshold && (
        <div
          role="alert"
          className="border-3 border-ink bg-secondary p-5 shadow-[4px_4px_0_0_#000] flex items-start gap-4"
        >
          <div className="w-10 h-10 border-3 border-ink bg-canvas flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-ink" />
          </div>
          <div>
            <h2 className="font-display font-black text-base uppercase text-ink">
              Global Tag Usage Warning ({usagePercent}% of Daily Cap)
            </h2>
            <p className="text-sm font-body text-ink mt-1">
              Today&apos;s global tag requests ({todayTagTotal.toLocaleString()}
              ) exceed 80% of the configured daily cap (
              {globalTagLimit.toLocaleString()}). Increase the global cap or
              monitor top users below.
            </p>
          </div>
        </div>
      )}

      {/* Today's Totals + Global Cap Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="brutalist-card !p-6 flex items-start justify-between">
          <div>
            <p className="text-sm font-bold font-display uppercase tracking-wide text-ink mb-1">
              Today&apos;s AI Suggestions
            </p>
            <p className="text-4xl font-black font-display text-ink">
              {todayAiTotal.toLocaleString()}
            </p>
            <p className="text-xs text-ink mt-2">
              Total across all users ({today})
            </p>
          </div>
          <div className="bg-primary w-12 h-12 border-3 border-ink flex items-center justify-center shrink-0">
            <BarChart3 className="w-6 h-6 text-ink" />
          </div>
        </div>

        <div className="brutalist-card !p-6 flex items-start justify-between">
          <div>
            <p className="text-sm font-bold font-display uppercase tracking-wide text-ink mb-1">
              Today&apos;s Tag Requests
            </p>
            <p className="text-4xl font-black font-display text-ink">
              {todayTagTotal.toLocaleString()}
            </p>
            <p className="text-xs text-ink mt-2">
              Total across all users ({today})
            </p>
          </div>
          <div className="bg-secondary w-12 h-12 border-3 border-ink flex items-center justify-center shrink-0">
            <Tag className="w-6 h-6 text-ink" />
          </div>
        </div>

        <div className="brutalist-card !p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold font-display uppercase tracking-wide text-ink mb-1">
                Global Tag Cap Usage
              </p>
              <p className="text-4xl font-black font-display text-ink">
                {todayTagTotal.toLocaleString()}{" "}
                <span className="text-lg font-bold text-ink">
                  / {globalTagLimit.toLocaleString()}
                </span>
              </p>
            </div>
            <div
              className={`${
                exceedsWarningThreshold ? "bg-secondary" : "bg-primary"
              } w-12 h-12 border-3 border-ink flex items-center justify-center shrink-0`}
            >
              <Gauge className="w-6 h-6 text-ink" />
            </div>
          </div>
          <div className="mt-4 relative">
            <div className="w-full h-6 border-[3px] border-ink bg-canvas overflow-hidden">
              <div
                className={`h-full transition-all ${
                  exceedsWarningThreshold ? "bg-secondary" : "bg-primary"
                } border-r-[3px] border-ink`}
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              >
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-display font-bold text-ink">
                  {usagePercent}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Daily Tag Limit + Plan Limits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Global Daily Tag Limit */}
        <form
          onSubmit={handleSaveGlobalLimit}
          className="brutalist-card flex flex-col justify-between space-y-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-3 border-ink pb-3">
              <div className="flex items-center gap-2">
                <Gauge className="w-5 h-5 text-ink" />
                <h2 className="font-display font-black text-lg uppercase text-ink">
                  Global Tag Cap
                </h2>
              </div>
              {!globalSettingConfigured && (
                <span className="px-2 py-0.5 border-2 border-ink bg-secondary text-ink text-xs font-display font-bold uppercase">
                  Default
                </span>
              )}
            </div>

            <p className="text-sm font-body text-ink">
              Maximum total AI tag requests allowed across all users per day.
              Must be at least 1.
            </p>

            <div>
              <label
                htmlFor="global-tag-limit"
                className="block text-sm font-bold font-display uppercase text-ink mb-2"
              >
                Global Daily Tag Limit
              </label>
              <BrutalistInput
                id="global-tag-limit"
                type="number"
                min={1}
                step={1}
                required
                value={globalLimitInput}
                onChange={(e) => setGlobalLimitInput(e.target.value)}
                disabled={savingGlobal}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingGlobal}
            className="brutalist-press brutalist-button w-full flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {savingGlobal ? "Saving..." : "Save Global Cap"}
          </button>
        </form>

        {/* Subscription Plan Limits (free / pro) */}
        <div className="lg:col-span-2 brutalist-card space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b-3 border-ink pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-ink" />
              <h2 className="font-display font-black text-lg uppercase text-ink">
                Subscription Plan Limits
              </h2>
            </div>
            <span className="text-xs font-body text-ink">
              Read live by mobile edge functions — changes apply immediately
            </span>
          </div>

          {plans.length === 0 ? (
            <p className="text-sm font-body text-ink py-6 text-center">
              No subscription plans found in <code>subscription_plans</code>.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {plans.map((plan) => {
                const draft = planDrafts[plan.plan] ?? {
                  daily_ai_limit: String(plan.daily_ai_limit),
                  daily_tag_limit: String(plan.daily_tag_limit),
                };
                const isSaving = savingPlan === plan.plan;

                return (
                  <div
                    key={plan.plan}
                    className="border-3 border-ink bg-canvas p-5 shadow-[4px_4px_0_0_#000] space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {plan.plan === "pro" && (
                          <Crown className="w-5 h-5 text-primary" />
                        )}
                        <h3 className="font-display font-black text-lg uppercase text-ink">
                          {plan.display_name}
                        </h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 border-2 border-ink text-xs font-display font-bold uppercase ${
                          plan.plan === "pro" ? "bg-primary" : "bg-canvas"
                        } text-ink`}
                      >
                        {plan.plan}
                      </span>
                    </div>

                    <div>
                      <label
                        htmlFor={`ai-limit-${plan.plan}`}
                        className="block text-xs font-bold font-display uppercase text-ink mb-1.5"
                      >
                        Daily AI Limit
                      </label>
                      <BrutalistInput
                        id={`ai-limit-${plan.plan}`}
                        type="number"
                        min={1}
                        step={1}
                        required
                        value={draft.daily_ai_limit}
                        onChange={(e) =>
                          setPlanDrafts((prev) => ({
                            ...prev,
                            [plan.plan]: {
                              ...draft,
                              daily_ai_limit: e.target.value,
                            },
                          }))
                        }
                        disabled={isSaving}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`tag-limit-${plan.plan}`}
                        className="block text-xs font-bold font-display uppercase text-ink mb-1.5"
                      >
                        Daily Tag Limit
                      </label>
                      <BrutalistInput
                        id={`tag-limit-${plan.plan}`}
                        type="number"
                        min={1}
                        step={1}
                        required
                        value={draft.daily_tag_limit}
                        onChange={(e) =>
                          setPlanDrafts((prev) => ({
                            ...prev,
                            [plan.plan]: {
                              ...draft,
                              daily_tag_limit: e.target.value,
                            },
                          }))
                        }
                        disabled={isSaving}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSavePlan(plan)}
                      disabled={isSaving}
                      className="brutalist-press brutalist-button w-full !h-11 flex items-center justify-center gap-2 text-sm"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving
                        ? "Saving..."
                        : `Update ${plan.plan.toUpperCase()} Plan`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top 10 Users by Tag Usage Today */}
      <div className="brutalist-card !p-0 overflow-hidden">
        <div className="border-b-3 border-ink px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-ink" />
            <h2 className="font-display font-black text-lg uppercase text-ink">
              Top 10 Users by Tag Usage Today
            </h2>
          </div>
          <span className="text-xs font-body text-ink">{today} UTC</span>
        </div>

        {topTagUsers.length === 0 ? (
          <div className="p-12 border-dashed border-[3px] border-ink/30 text-center">
            <Users className="w-12 h-12 mx-auto text-ink mb-4" />
            <h3 className="text-lg font-bold font-display text-ink mb-2">
              No tag usage recorded yet today
            </h3>
            <p className="text-sm font-body text-ink">
              Check back later for top user analytics.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-canvas border-b-[3px] border-ink">
                  <th scope="col" className="text-left py-3 px-4 font-display font-bold text-sm uppercase text-ink w-16">
                    #
                  </th>
                  <th scope="col" className="text-left py-3 px-4 font-display font-bold text-sm uppercase text-ink">
                    User
                  </th>
                  <th scope="col" className="text-left py-3 px-4 font-display font-bold text-sm uppercase text-ink">
                    Plan
                  </th>
                  <th scope="col" className="text-right py-3 px-4 font-display font-bold text-sm uppercase text-ink">
                    Tags Today
                  </th>
                  <th scope="col" className="text-right py-3 px-4 font-display font-bold text-sm uppercase text-ink">
                    Plan Usage
                  </th>
                </tr>
              </thead>
              <tbody>
                {topTagUsers.map((row, idx) => {
                  const limit = planLimitMap.get(row.plan as "free" | "pro");
                  const pct =
                    limit && limit > 0
                      ? Math.round((row.used / limit) * 100)
                      : null;

                  return (
                    <tr
                      key={row.user_id}
                      className="align-middle border-b border-ink"
                    >
                      <td className="py-3 px-4 font-display font-black text-ink">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-body text-sm text-ink truncate max-w-[200px]">
                        {row.email}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 border-2 border-ink text-xs font-display font-bold uppercase ${
                            row.plan === "pro" ? "bg-primary" : "bg-canvas"
                          } text-ink`}
                        >
                          {row.plan}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-display font-bold text-ink">
                        {row.used.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-body text-sm text-ink">
                        {pct !== null ? `${pct}% (${row.used}/${limit})` : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}