/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth.server";
import type { Database } from "@/lib/database.types";

type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];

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
    console.error("Error fetching users:", error);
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
    users.map(async (user: any) => {
      const [aiUsage, tagUsage, subscriptionPlan] =
        await Promise.all([
          supabase.from("ai_usage").select("used").eq("user_id", user.id),
          supabase.from("ai_tag_usage").select("used").eq("user_id", user.id),
          supabase
            .from("subscription_plans")
            .select("display_name, daily_ai_limit, daily_tag_limit")
            .eq("plan", user.plan)
            .single(),
        ]);

      const aiUsageTotal =
        (aiUsage.data as any[])?.reduce(
          (sum: number, usage: any) => sum + (usage.used || 0),
          0,
        ) || 0;
      const tagUsageTotal =
        (tagUsage.data as any[])?.reduce(
          (sum: number, usage: any) => sum + (usage.used || 0),
          0,
        ) || 0;

      return {
        ...user,
        ai_usage_total: aiUsageTotal,
        tag_usage_total: tagUsageTotal,
        subscription_plans: subscriptionPlan.data || null,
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
    const validatedData = updatePlanSchema.parse(data);
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      throw new Error("Authentication required");
    }

    const supabase = await createServiceRoleClient();

    const { error } = await supabase
      .from("profiles")
      // @ts-ignore - Supabase JS client type inference issue with table-specific update types
      .update({
        plan: validatedData.plan,
        plan_expires_at: validatedData.planExpiresAt,
        updated_at: new Date().toISOString(),
      })
      .eq("id", validatedData.userId);

    if (error) {
      throw error;
    }

    revalidatePath("/admin/users");

    return { success: true };
  } catch (error) {
    console.error("Error updating user plan:", error);
    throw new Error("Failed to update user plan");
  }
}

// Toggle admin status
export async function toggleUserAdmin(data: z.infer<typeof toggleAdminSchema>) {
  try {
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

    const { error } = await supabase
      .from("profiles")
      // @ts-ignore - Supabase JS client type inference issue with table-specific update types
      .update({
        is_admin: validatedData.isAdmin,
        updated_at: new Date().toISOString(),
      })
      .eq("id", validatedData.userId);

    if (error) {
      throw error;
    }

    revalidatePath("/admin/users");

    return { success: true };
  } catch (error) {
    console.error("Error toggling admin status:", error);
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
  } catch (error) {
    console.error("Error fetching user usage details:", error);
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
  } catch (error) {
    console.error("Error searching users:", error);
    return [];
  }
}
