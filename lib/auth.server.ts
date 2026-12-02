import { createClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const serviceClient = await createServiceRoleClient();

  const { data: profile, error } = await serviceClient
    .from("profiles")
    .select("is_admin, email")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    // Sign out non-admin users
    const supabase = await createClient();
    await supabase.auth.signOut();

    redirect("/login?error=access_denied");
  }

  // Type assertion since we know the profile structure
  const adminProfile = profile as { is_admin: boolean; email: string };

  if (!adminProfile.is_admin) {
    // Sign out non-admin users
    const supabase = await createClient();
    await supabase.auth.signOut();

    redirect("/login?error=access_denied");
  }

  return { user, profile: adminProfile };
}
