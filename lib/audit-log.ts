import { createServiceRoleClient } from "@/lib/supabase/server";
import { z } from "zod";

export type AuditLogAction =
  | "user_plan_updated"
  | "user_admin_toggled"
  | "user_created"
  | "user_updated"
  | "pro_code_generated"
  | "pro_code_redeemed"
  | "subscription_updated"
  | "subscription_plan_updated"
  | "global_tag_limit_updated"
  | "stripe_event_processed";

export interface AuditLogDetails {
  [key: string]: any;
}

export const auditLogSchema = z.object({
  admin_id: z.string().uuid(),
  action: z.enum([
    "user_plan_updated",
    "user_admin_toggled",
    "user_created",
    "user_updated",
    "pro_code_generated",
    "pro_code_redeemed",
    "subscription_updated",
    "subscription_plan_updated",
    "global_tag_limit_updated",
    "stripe_event_processed",
  ]),
  target_user_id: z.string().uuid().optional(),
  details: z.record(z.string(), z.any()),
});

export async function createAuditLog(
  adminId: string,
  action: AuditLogAction,
  details: AuditLogDetails,
  targetUserId?: string,
) {
  const supabase = await createServiceRoleClient();

  const { error } = await supabase.from("admin_audit_log").insert({
    admin_id: adminId,
    action,
    target_user_id: targetUserId,
    details,
    created_at: new Date().toISOString(),
  } as any);

  if (error) {
    console.error("Failed to create audit log:", error);
    // Don't throw - audit logging failure shouldn't break the main operation
  }
}

export async function getAuditLogs(
  page: number = 1,
  pageSize: number = 50,
  filters?: {
    admin_id?: string;
    action?: AuditLogAction;
    target_user_id?: string;
    start_date?: string;
    end_date?: string;
  },
) {
  const supabase = await createServiceRoleClient();

  let query = supabase
    .from("admin_audit_log")
    .select("*, profiles!admin_audit_log_admin_id_fkey(email)", {
      count: "exact",
    })
    .order("created_at", { ascending: false });

  if (filters?.admin_id) {
    query = query.eq("admin_id", filters.admin_id);
  }

  if (filters?.action) {
    query = query.eq("action", filters.action);
  }

  if (filters?.target_user_id) {
    query = query.eq("target_user_id", filters.target_user_id);
  }

  if (filters?.start_date) {
    query = query.gte("created_at", filters.start_date);
  }

  if (filters?.end_date) {
    query = query.lte("created_at", filters.end_date);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw error;
  }

  return {
    data: data || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}
