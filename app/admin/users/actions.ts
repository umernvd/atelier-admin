"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth.server";
import type { Database } from "@/lib/database.types";
import { adminActionRateLimiter, getAdminActionIdentifier } from "@/lib/rate-limit";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
type SubscriptionPlanRow = Database["public"]["Tables"]["subscription_plans"]["Row"];
type AiUsageRow = Database["public"]["Tables"]["ai_usage"]["Row"];
type AiTagUsageRow = Database["public"]["Tables"]["ai_tag_usage"]["Row"];

interface UserWithStats extends ProfileRow {
  ai_usage_total: number;
  tag_usage_total: number;
  subscription_plans: Pick<SubscriptionPlanRow, "display_name" | "daily_ai_limit" | "daily_tag_limit"> | null;
}

// Validation schemas
const updatePlanSchema = z.object({
  userId: z.string().uuid(),
  plan: z.enum(["free", "pro"]),
  planExpiresAt: z.string().datetime().optional().nullable(),
});

const toggleAdminSchema = z.object({
  userId: z.string().uuid(),
  isAdmin: z.boolean(),
});

const searchUsersSchema = z.object({
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(25),
});

// Rate limit helper for admin actions
async function checkAdminRateLimit(): Promise<void> {
  const identifier = await getAdminActionIdentifier();
  const { success } = await adminActionRateLimiter.limit(identifier);
  if (!success) {
    throw new Error("Rate limit exceeded. Please try again later.");
  }
}

// Get users with pagination and search
export async function getUsers({
  search,
  page = 1,
  pageSize = 25,
}: {
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const supabase = await createServiceRoleClient();

  // First get users with pagination
  let query = supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (search) {
    query = query.ilike("email", `%${search}%`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: users, error, count } = await query.range(from, to);

  if (error) {
    throw new Error("Failed to fetch users");
  }

  if (!users || users.length === 0) {
    return {
      users: [],
      total: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    };
  }

  // Get additional data for each user
  const usersWithStats = await Promise.all(
    (users as ProfileRow[]).map(async (user) => {
      const [aiUsage, tagUsage, subscriptionPlan] =
        await Promise.all([
          (supabase.from("ai_usage") as any).select("used").eq("user_id", user.id),
          (supabase.from("ai_tag_usage") as any).select("used").eq("user_id", user.id),
          (supabase.from("subscription_plans") as any)
            .select("display_name, daily_ai_limit, daily_tag_limit")
            .eq("plan", user.plan)
            .single(),
        ]);

      const aiUsageTotal =
        (aiUsage.data as AiUsageRow[])?.reduce(
          (sum, usage) => sum + (usage.used || 0),
          0,
        ) || 0;
      const tagUsageTotal =
        (tagUsage.data as AiTagUsageRow[])?.reduce(
          (sum, usage) => sum + (usage.used || 0),
          0,
        ) || 0;

      return {
        ...user,
        ai_usage_total: aiUsageTotal,
        tag_usage_total: tagUsageTotal,
        subscription_plans: subscriptionPlan.data
          ? {
              display_name: subscriptionPlan.data.display_name,
              daily_ai_limit: subscriptionPlan.data.daily_ai_limit,
              daily_tag_limit: subscriptionPlan.data.daily_tag_limit,
            }
          : null,
      };
    }),
  );

  return {
    users: usersWithStats,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

// Update user plan
export async function updateUserPlan(data: z.infer<typeof updatePlanSchema>) {
  try {
    await checkAdminRateLimit();
    const validatedData = updatePlanSchema.parse(data);
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      throw new Error("Authentication required");
    }

    const supabase = await createServiceRoleClient();

    const updateData: ProfileUpdate = {
      plan: validatedData.plan,
      plan_expires_at: validatedData.planExpiresAt,
      updated_at: new Date().toISOString(),
    };

    const { error } = await (supabase
      .from("profiles") as any)
      .update(updateData)
      .eq("id", validatedData.userId);

    if (error) {
      throw error;
    }

    revalidatePath("/admin/users");

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message.includes("Rate limit")) {
      throw error;
    }
    throw new Error("Failed to update user plan");
  }
}

// Toggle admin status
export async function toggleUserAdmin(data: z.infer<typeof toggleAdminSchema>) {
  try {
    await checkAdminRateLimit();
    const validatedData = toggleAdminSchema.parse(data);
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      throw new Error("Authentication required");
    }

    // Prevent self-demotion
    if (
      validatedData.userId === currentUser.id &&
      !validatedData.isAdmin
    ) {
      throw new Error(
        "Cannot remove your own admin status. Another admin must do this.",
      );
    }

    const supabase = await createServiceRoleClient();

    const updateData: ProfileUpdate = {
      is_admin: validatedData.isAdmin,
      updated_at: new Date().toISOString(),
    };

    const { error } = await (supabase
      .from("profiles") as any)
      .update(updateData)
      .eq("id", validatedData.userId);

    if (error) {
      throw error;
    }

    revalidatePath("/admin/users");

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message.includes("Rate limit")) {
      throw error;
    }
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to toggle admin status");
  }
}

// Get user usage details
export async function getUserUsageDetails(userId: string) {
  try {
    const supabase = await createServiceRoleClient();

    const [aiUsage, tagUsage] = await Promise.all([
      supabase
        .from("ai_usage")
        .select("*")
        .eq("user_id", userId)
        .order("usage_date", { ascending: false })
        .limit(30),
      supabase
        .from("ai_tag_usage")
        .select("*")
        .eq("user_id", userId)
        .order("usage_date", { ascending: false })
        .limit(30),
    ]);

    return {
      aiUsage: aiUsage.data || [],
      tagUsage: tagUsage.data || [],
    };
  } catch {
    throw new Error("Failed to fetch user usage details");
  }
}

// Search users for autocomplete
export async function searchUsersByEmail(search: string) {
  try {
    const supabase = await createServiceRoleClient();

    const { data, error } = await supabase
      .from("profiles")
      .select("id, email")
      .ilike("email", `%${search}%`)
      .limit(10);

    if (error) {
      throw error;
    }

    return data || [];
  } catch {
    return [];
  }
}