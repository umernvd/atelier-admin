"use client";

import { useState, useEffect } from "react";
import {
  X,
  Mail,
  Calendar,
  CreditCard,
  BarChart3,
  Tag,
  ExternalLink,
  User,
  Crown,
} from "lucide-react";
import { getUserUsageDetails } from "@/app/admin/users/actions";
import { BrutalistButton } from "@/components/ui/brutalist-button";
import { BrutalistBadge } from "@/components/ui/brutalist-badge";

interface UserDetailsModalProps {
  user: {
    id: string;
    email: string;
    plan: string;
    plan_expires_at: string | null;
    is_admin: boolean;
    stripe_customer_id: string | null;
    stripe_subscription_id: string | null;
    subscription_status: string | null;
    current_period_end: string | null;
    created_at: string;
    ai_usage_total: number;
    tag_usage_total: number;
  };
  isOpen: boolean;
  onClose: () => void;
}

interface UsageDetails {
  aiUsage: Array<{ usage_date: string; used: number }>;
  tagUsage: Array<{ usage_date: string; used: number }>;
}

export default function UserDetailsModal({
  user,
  isOpen,
  onClose,
}: UserDetailsModalProps) {
  const [loading, setLoading] = useState(false);
  const [usageDetails, setUsageDetails] = useState<UsageDetails | null>(null);
  const [activeTab, setActiveTab] = useState<
    "usage" | "subscription"
  >("usage");

  useEffect(() => {
    if (isOpen && user) {
      loadUsageDetails();
    }
  }, [isOpen, user]);

  const loadUsageDetails = async () => {
    setLoading(true);
    try {
      const details = await getUserUsageDetails(user.id);
      setUsageDetails(details);
    } catch (error) {
      console.error("Failed to load usage details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPlanColor = (plan: string) => {
    return plan === "pro" ? "text-primary" : "text-ink";
  };

  const getStatusVariant = (status: string | null) => {
    switch (status) {
      case "active":
        return "primary";
      case "past_due":
        return "destructive";
      case "canceled":
        return "ink";
      default:
        return "ink";
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-ink" style={{ opacity: 0.5 }} onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="relative w-full max-w-4xl brutalist-card !p-0 max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b-3 border-ink p-6 sticky top-0 bg-canvas z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-12 h-12 border-3 border-ink bg-canvas flex items-center justify-center mr-4">
                  <User className="w-6 h-6 text-ink" />
                </div>
                <div>
                  <h3 className="text-xl font-black font-display text-ink">
                    USER DETAILS
                  </h3>
                  <p className="text-sm text-ink mt-1">{user.email}</p>
                </div>
              </div>
              <BrutalistButton
                variant="ghost"
                size="sm"
                onClick={onClose}
                aria-label="Close modal"
              >
                <X className="w-5 h-5 text-ink" />
              </BrutalistButton>
            </div>
          </div>

          <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="brutalist-card !p-4">
                  <div className="flex items-center mb-3">
                    <Mail className="w-5 h-5 text-ink mr-2" />
                    <span className="font-bold font-display text-ink">Account</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-ink">Plan:</span>
                      <span className={`font-bold ${getPlanColor(user.plan)}`}>
                        {user.plan.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-ink">Admin:</span>
                      <BrutalistBadge variant={user.is_admin ? "primary" : "ink"}>
                        {user.is_admin ? "YES" : "NO"}
                      </BrutalistBadge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-ink">Created:</span>
                      <span className="text-sm text-ink">{formatDate(user.created_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="brutalist-card !p-4">
                  <div className="flex items-center mb-3">
                    <CreditCard className="w-5 h-5 text-ink mr-2" />
                    <span className="font-bold font-display text-ink">Subscription</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-ink">Status:</span>
                      <BrutalistBadge variant={getStatusVariant(user.subscription_status)}>
                        {user.subscription_status || "None"}
                      </BrutalistBadge>
                    </div>
                    {user.current_period_end && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-ink">Period ends:</span>
                        <span className="text-sm text-ink">
                          {new Date(user.current_period_end).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {user.stripe_customer_id && (
                      <div className="pt-2">
                        <a
                          href={`https://dashboard.stripe.com/customers/${user.stripe_customer_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-sm text-primary"
                        >
                          View in Stripe
                          <ExternalLink className="w-3 h-3 ml-1" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="brutalist-card !p-4">
                  <div className="flex items-center mb-3">
                    <BarChart3 className="w-5 h-5 text-ink mr-2" />
                    <span className="font-bold font-display text-ink">Usage Totals</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-ink">AI Suggestions:</span>
                      <span className="font-medium text-ink">{user.ai_usage_total.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-ink">Tags:</span>
                      <span className="font-medium text-ink">{user.tag_usage_total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                </div>
              
              <div className="border-b-3 border-ink">
                <div className="flex space-x-6">
                  <button
                    onClick={() => setActiveTab("usage")}
                    className={`pb-3 text-sm font-bold font-display border-b-3 transition-colors ${
                      activeTab === "usage"
                        ? "border-primary text-ink"
                        : "border-ink text-ink hover:text-ink"
                    }`}
                  >
                    <div className="flex items-center">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Usage History
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab("subscription")}
                    className={`pb-3 text-sm font-bold font-display border-b-3 transition-colors ${
                      activeTab === "subscription"
                        ? "border-primary text-ink"
                        : "border-ink text-ink hover:text-ink"
                    }`}
                  >
                    <div className="flex items-center">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Subscription Details
                    </div>
                  </button>
                </div>
              </div>

              <div className="min-h-[300px]">
                {loading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <div className="brutalist-spinner w-12 h-12 mx-auto mb-4" />
                      <p className="text-ink">Loading details...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {activeTab === "usage" && usageDetails && (
                      <div className="space-y-6">
                        <div>
                          <h4 className="font-bold font-display text-ink mb-4">
                            AI Suggestions Usage (Last 30 Days)
                          </h4>
                          <div className="space-y-2">
                            {usageDetails.aiUsage.length > 0 ? (
                              usageDetails.aiUsage.map((usage, index) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between p-3 border-3 border-ink bg-canvas"
                                >
                                  <div className="text-ink">{formatDate(usage.usage_date)}</div>
                                  <div className="font-medium text-ink">{usage.used.toLocaleString()} suggestions</div>
                                </div>
                              ))
                            ) : (
                              <div className="text-center py-8 text-ink">
                                No AI usage recorded
                              </div>
                            )}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-bold font-display text-ink mb-4">
                            Tag Usage (Last 30 Days)
                          </h4>
                          <div className="space-y-2">
                            {usageDetails.tagUsage.length > 0 ? (
                              usageDetails.tagUsage.map((usage, index) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between p-3 border-3 border-ink bg-canvas"
                                >
                                  <div className="text-ink">{formatDate(usage.usage_date)}</div>
                                  <div className="font-medium text-ink">{usage.used.toLocaleString()} tags</div>
                                </div>
                              ))
                            ) : (
                              <div className="text-center py-8 text-ink">
                                No tag usage recorded
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                        )}
                    
                    {activeTab === "subscription" && (
                      <div className="space-y-4">
                        <div className="p-4 border-3 border-ink bg-canvas">
                          <h4 className="font-bold font-display text-ink mb-3">Current Subscription</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-ink">Plan:</span>
                              <span className={`font-bold ${getPlanColor(user.plan)}`}>{user.plan.toUpperCase()}</span>
                            </div>
                            {user.plan_expires_at && (
                              <div className="flex items-center justify-between">
                                <span className="text-ink">Plan expires:</span>
                                <span className="text-ink">{formatDate(user.plan_expires_at)}</span>
                              </div>
                            )}
                            <div className="flex items-center justify-between">
                              <span className="text-ink">Subscription status:</span>
                              <BrutalistBadge variant={getStatusVariant(user.subscription_status)}>
                                {user.subscription_status || "None"}
                              </BrutalistBadge>
                            </div>
                            {user.stripe_subscription_id && (
                              <div className="flex items-center justify-between">
                                <span className="text-ink">Stripe Subscription:</span>
                                <a
                                  href={`https://dashboard.stripe.com/subscriptions/${user.stripe_subscription_id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-primary inline-flex items-center"
                                >
                                  View
                                  <ExternalLink className="w-3 h-3 ml-1" />
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        {user.plan === "pro" && user.plan_expires_at && (
                          <div className="p-4 border-3 border-secondary bg-secondary">
                            <div className="flex items-center">
                              <Calendar className="w-5 h-5 text-secondary mr-2" />
                              <span className="font-medium text-ink">
                                Pro plan expires in{" "}
                                {Math.ceil(
                                  (new Date(user.plan_expires_at).getTime() - Date.now()) /
                                    (1000 * 60 * 60 * 24),
                                )}{" "}
                                days
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}