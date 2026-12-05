"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, BarChart3 } from "lucide-react";
import { BrutalistButton } from "@/components/ui/brutalist-button";

export default function UsageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Usage route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-8">
      <div className="brutalist-card max-w-md w-full text-center">
        <div className="w-16 h-16 border-3 border-secondary bg-secondary flex items-center justify-center mx-auto mb-6">
          <BarChart3 className="w-8 h-8 text-secondary" strokeWidth={2} />
        </div>
        <h2 className="font-display font-black text-xl uppercase text-ink mb-3">
          Usage Data Unavailable
        </h2>
        <p className="font-body text-ink mb-6">
          Failed to load usage analytics. Please try again.
        </p>
        <div className="flex items-center justify-center gap-3">
          <BrutalistButton variant="primary" onClick={reset}>
            <RefreshCw className="w-4 h-4 mr-2" strokeWidth={2} />
            Retry
          </BrutalistButton>
          <BrutalistButton variant="ghost" onClick={() => window.location.href = "/admin"}>
            Back to Dashboard
          </BrutalistButton>
        </div>
      </div>
    </div>
  );
}