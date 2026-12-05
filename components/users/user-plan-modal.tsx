"use client";

import { useState } from "react";
import { X, Calendar, CreditCard } from "lucide-react";
import { updateUserPlan } from "@/app/admin/users/actions";
import { toast } from "sonner";
import { BrutalistButton } from "@/components/ui/brutalist-button";
import { BrutalistInput } from "@/components/ui/brutalist-input";

interface UserPlanModalProps {
  user: {
    id: string;
    email: string;
    plan: string;
    plan_expires_at: string | null;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function UserPlanModal({
  user,
  isOpen,
  onClose,
}: UserPlanModalProps) {
  const [plan, setPlan] = useState(user.plan);
  const [expiryDate, setExpiryDate] = useState(
    user.plan_expires_at ? user.plan_expires_at.split("T")[0] : "",
  );
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateUserPlan({
        userId: user.id,
        plan: plan as "free" | "pro",
        planExpiresAt: expiryDate || null,
      });

      toast.success(
        `Plan updated to ${plan.toUpperCase()}${expiryDate ? ` (expires ${expiryDate})` : ""}`,
      );
      onClose();
    } catch (error) {
      toast.error("Couldn't update plan — check expiry date");
    } finally {
      setLoading(false);
    }
  };

  const handleExpiryToggle = () => {
    if (expiryDate) {
      setExpiryDate("");
    } else {
      const date = new Date();
      date.setDate(date.getDate() + 30);
      setExpiryDate(date.toISOString().split("T")[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-ink" style={{ opacity: 0.5 }} onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="relative w-full max-w-md brutalist-card !p-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b-3 border-ink p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black font-display text-ink">
                  UPDATE PLAN
                </h3>
                <p className="text-sm text-ink mt-1">{user.email}</p>
              </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 border-3 border-ink bg-canvas flex items-center justify-center hover:bg-primary transition-colors brutalist-press"
                >
                <X className="w-5 h-5 text-ink" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-bold font-display text-ink mb-3">
                Subscription Plan
              </label>
              <div className="grid grid-cols-2 gap-3">
                <BrutalistButton
                  type="button"
                  variant={plan === "free" ? "primary" : "outline"}
                  onClick={() => setPlan("free")}
                  className="p-4 text-center h-auto"
                >
                  <div className="font-bold font-display text-lg mb-1">FREE</div>
                  <div className="text-sm">Basic features</div>
                </BrutalistButton>
                <BrutalistButton
                  type="button"
                  variant={plan === "pro" ? "primary" : "outline"}
                  onClick={() => setPlan("pro")}
                  className="p-4 text-center h-auto"
                >
                  <div className="font-bold font-display text-lg mb-1">PRO</div>
                  <div className="text-sm">Full access</div>
                </BrutalistButton>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold font-display text-ink">
                  Plan Expiry Date
                </label>
                <button
                  type="button"
                  onClick={handleExpiryToggle}
                  className="text-sm text-primary"
                >
                  {expiryDate ? "Remove expiry" : "Set expiry"}
                </button>
              </div>
              <BrutalistInput
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                disabled={!expiryDate}
                icon={<Calendar className="w-5 h-5" />}
                placeholder="Select expiry date"
              />
              <p className="text-sm text-ink mt-2">
                {expiryDate
                  ? "Plan will expire on selected date"
                  : "Plan will not expire (permanent access)"}
              </p>
            </div>

            <div className="p-4 border-3 border-ink bg-canvas">
              <div className="flex items-center">
                <CreditCard className="w-5 h-5 text-ink mr-2" />
                <span className="text-sm font-medium text-ink">
                  Current: {user.plan.toUpperCase()}
                </span>
              </div>
              {user.plan_expires_at && (
                <div className="text-sm text-ink mt-1 ml-7">
                  Expires: {new Date(user.plan_expires_at).toLocaleDateString()}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t-3 border-ink">
              <BrutalistButton
                variant="destructive"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </BrutalistButton>
              <BrutalistButton
                type="submit"
                disabled={
                  loading ||
                  (plan === user.plan &&
                    expiryDate === (user.plan_expires_at?.split("T")[0] || ""))
                }
                loading={loading}
              >
                Update Plan
              </BrutalistButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}