"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { z } from "zod";
import { Mail, Lock, AlertTriangle } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

interface LoginFormProps {
  initialError?: string;
}

export default function LoginForm({ initialError }: LoginFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    try {
      loginSchema.parse({ email, password });

      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      router.push("/admin");
      router.refresh();
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.issues[0].message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Couldn't sign in — check your connection");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="brutalist-card">
      <h2 className="font-display font-black text-xl uppercase tracking-tight text-ink mb-6">
        Sign In
      </h2>

      {error && (
        <div className="mb-6 p-4 border-3 border-secondary bg-secondary flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
          <span className="text-sm font-body text-ink">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Email */}
        <div suppressHydrationWarning>
          <label
            htmlFor="email"
            className="block text-sm font-bold font-display text-ink mb-2 uppercase tracking-wide"
          >
            Email
          </label>
          <div className="relative">
             <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
               <Mail className="w-5 h-5 text-ink" />
             </div>
             <input
               id="email"
               name="email"
               type="email"
               autoComplete="email"
               required
               defaultValue=""
               placeholder="admin@example.com"
               disabled={loading}
               className="w-full pl-12 pr-4 py-3 border-3 border-ink bg-canvas text-ink font-body
                          placeholder:text-ink focus:outline-none focus-ring-3 focus:ring-primary
                          focus:ring-offset-2 focus:ring-offset-canvas disabled:opacity-60
                          disabled:cursor-not-allowed brutalist-shadow"
             />
          </div>
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-bold font-display text-ink mb-2 uppercase tracking-wide"
          >
            Password
          </label>
          <div className="relative">
             <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
               <Lock className="w-5 h-5 text-ink" />
             </div>
             <input
               id="password"
               name="password"
               type="password"
               autoComplete="current-password"
               required
               defaultValue=""
               placeholder="••••••••"
               disabled={loading}
               className="w-full pl-12 pr-4 py-3 border-3 border-ink bg-canvas text-ink font-body
                          placeholder:text-ink focus:outline-none focus-ring-3 focus:ring-primary
                          focus:ring-offset-2 focus:ring-offset-canvas disabled:opacity-60
                          disabled:cursor-not-allowed brutalist-shadow"
             />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="brutalist-press brutalist-button w-full mt-2"
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>
    </div>
  );
}