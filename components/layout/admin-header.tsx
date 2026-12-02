"use client";

import { User } from "@supabase/supabase-js";
import { Crown } from "lucide-react";

interface AdminHeaderProps {
  user: User;
  profile: { is_admin: boolean; email?: string };
}

export default function AdminHeader({ user, profile }: AdminHeaderProps) {
  const initial = (user.email ?? "A")[0].toUpperCase();

  return (
    <header className="sticky top-0 z-30 hidden lg:flex h-[70px] shrink-0 items-center justify-between
                       gap-4 border-b-3 border-ink bg-canvas px-8 shadow-[0_4px_0_0_#000]">
      {/* Left: breadcrumb / page title slot — pages can override via a portal if needed */}
      <div className="flex-1" />

      {/* Right: admin identity */}
      <div className="flex items-center gap-4">
        {/* Admin badge */}
        {profile.is_admin && (
          <div className="hidden sm:flex items-center gap-1 px-3 py-1 border-3 border-ink bg-primary
                          shadow-[4px_4px_0_0_#000] text-xs font-display font-bold uppercase tracking-wide text-ink">
            <Crown className="w-3.5 h-3.5" />
            Admin
          </div>
        )}

        {/* Avatar + email */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 border-3 border-ink bg-primary flex items-center justify-center
                          shadow-[4px_4px_0_0_#000] font-display font-black text-sm text-ink select-none">
            {initial}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-bold font-display text-ink leading-none">
              {user.email}
            </p>
            <p className="text-xs text-ink/50 font-body mt-0.5">
              {profile.is_admin ? "Administrator" : "Staff"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

