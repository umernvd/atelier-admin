"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth.server";
import { createAuditLog } from "@/lib/audit-log";

const DEFAULT_GLOBAL_DAILY_TAG_LIMIT = 1000;
const GLOBAL_TAG_LIMIT_KEY = "global_daily_tag_limit";

export interface SubscriptionPlanRow {
  plan: "free" | "pro";
  display_name: string;
  daily_ai_limit: number;
  daily_tag_limit: number;
}

export interface TopTagUser {
  user_id: string;
  email: string;
  plan: string;
  used: number;
}

export interface UsageDashboardData {
  today: string;
  plans: SubscriptionPlanRow[];
  todayAiTotal: number;
  todayTagTotal: number;
  globalTagLimit: number;
  globalSettingConfigured: boolean;
  topTagUsers: TopTagUser[];
}

const updatePlanLimitsSchema = z.object({
  plan: z.enum(["free", "pro"]),
  daily_ai_limit: z.coerce
    .number()
    .int("Daily AI limit must be a whole number")
    .min(1, "Daily AI limit must be at least 1"),
  daily_tag_limit: z.coerce
    .number()
    .int("Daily tag limit must be a whole number")
    .min(1, "Daily tag limit must be at least 1"),
});

const updateGlobalTagLimitSchema = z.object({
  limit: z.coerce
    .number()
    .int("Global daily tag limit must be a whole number")
    .min(1, "Global cap cannot be set below 1"),
});

export async function getUsageDashboardData(): Promise<UsageDashboardData> {
  await requireAdmin();
  const supabase = await createServiceRoleClient();
  const today = new Date().toISOString().split("T")[0];

  const [plansRes, aiUsageRes, tagUsageRes, topTagRes, globalSettingRes] =
    await Promise.all([
      supabase
        .from("subscription_plans")
        .select("plan, display_name, daily_ai_limit, daily_tag_limit")
        .in("plan", ["free", "pro"])
        .order("plan", { ascending: true }),
      supabase.from("ai_usage").select("used").eq("usage_date", today),
      supabase.from("ai_tag_usage").select("used").eq("usage_date", today),
      supabase
        .from("ai_tag_usage")
        .select("user_id, used")
        .eq("usage_date", today)
        .order("used", { ascending: false })
        .limit(10),
      supabase
        .from("app_settings")
        .select("value")
        .eq("key", GLOBAL_TAG_LIMIT_KEY)
        .maybeSingle(),
    ]);

  if (plansRes.error) {
    throw new Error(
      `Failed to fetch subscription plans: ${plansRes.error.message}`,
    );
  }

  const plans = ((plansRes.data ?? []) as SubscriptionPlanRow[]).sort((a, b) =>
    a.plan === "free" ? -1 : b.plan === "free" ? 1 : 0,
  );

  const todayAiTotal = ((aiUsageRes.data ?? []) as { used: number }[]).reduce(
    (sum, row) => sum + (row.used || 0),
    0,
  );

  const todayTagTotal = ((tagUsageRes.data ?? []) as { used: number }[]).reduce(
    (sum, row) => sum + (row.used || 0),
    0,
  );

  const rawTopRows = (topTagRes.data ?? []) as {
    user_id: string;
    used: number;
  }[];
  let topTagUsers: TopTagUser[] = [];

  if (rawTopRows.length > 0) {
    const userIds = rawTopRows.map((r) => r.user_id);
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, email, plan")
      .in("id", userIds);

    const profileMap = new Map(
      (
        (profilesData ?? []) as { id: string; email: string; plan: string }[]
      ).map((p) => [p.id, p]),
    );

    topTagUsers = rawTopRows.map((row) => {
      const profile = profileMap.get(row.user_id);
      return {
        user_id: row.user_id,
        email: profile?.email ?? "Unknown user",
        plan: profile?.plan ?? "free",
        used: row.used,
      };
    });
  }

  let globalTagLimit = DEFAULT_GLOBAL_DAILY_TAG_LIMIT;
  let globalSettingConfigured = false;

  if (!globalSettingRes.error && globalSettingRes.data) {
    const parsed = Number((globalSettingRes.data as { value: string }).value);
    if (Number.isInteger(parsed) && parsed >= 1) {
      globalTagLimit = parsed;
      globalSettingConfigured = true;
    }
  }

  return {
    today,
    plans,
    todayAiTotal,
    todayTagTotal,
    globalTagLimit,
    globalSettingConfigured,
    topTagUsers,
  };
}

export async function updatePlanLimits(
  input: z.infer<typeof updatePlanLimitsSchema>,
) {
  const { user } = await requireAdmin();
  const validated = updatePlanLimitsSchema.parse(input);
  const supabase = await createServiceRoleClient();

  const { data: existing } = await supabase
    .from("subscription_plans")
    .select("daily_ai_limit, daily_tag_limit")
    .eq("plan", validated.plan)
    .single();

  const { error } = await (supabase.from("subscription_plans") as any)
    .update({
      daily_ai_limit: validated.daily_ai_limit,
      daily_tag_limit: validated.daily_tag_limit,
    })
    .eq("plan", validated.plan);

  if (error) {
    throw new Error(
      `Failed to update ${validated.plan} plan limits: ${error.message}`,
    );
  }

  await createAuditLog(user.id, "subscription_plan_updated", {
    plan: validated.plan,
    previous: existing ?? null,
    daily_ai_limit: validated.daily_ai_limit,
    daily_tag_limit: validated.daily_tag_limit,
  });

  revalidatePath("/admin/usage");
  return { success: true };
}

export async function updateGlobalTagLimit(
  input: z.infer<typeof updateGlobalTagLimitSchema>,
) {
  const { user } = await requireAdmin();
  const validated = updateGlobalTagLimitSchema.parse(input);
  const supabase = await createServiceRoleClient();

  const { data: existing } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", GLOBAL_TAG_LIMIT_KEY)
    .maybeSingle();

  const { error } = await (supabase.from("app_settings") as any).upsert(
    {
      key: GLOBAL_TAG_LIMIT_KEY,
      value: String(validated.limit),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );

  if (error) {
    throw new Error(`Failed to update global tag limit: ${error.message}`);
  }

  await createAuditLog(user.id, "global_tag_limit_updated", {
    key: GLOBAL_TAG_LIMIT_KEY,
    previous: (existing as { value: string } | null)?.value ?? null,
    limit: validated.limit,
  });

  revalidatePath("/admin/usage");
  return { success: true };
}
