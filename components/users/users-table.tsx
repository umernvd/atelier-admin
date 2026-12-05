"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  User,
  Mail,
  Crown,
  Calendar,
  CreditCard,
  BarChart3,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreVertical,
} from "lucide-react";
import { toggleUserAdmin } from "@/app/admin/users/actions";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import { toast } from "sonner";
import { BrutalistBadge } from "@/components/ui/brutalist-badge";
import BrutalistSpinner from "@/components/ui/brutalist-spinner";

const UserPlanModal = dynamic(
  () => import("./user-plan-modal").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-64">
        <BrutalistSpinner className="w-12 h-12" />
      </div>
    ),
  }
);

const UserDetailsModal = dynamic(
  () => import("./user-details-modal").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-64">
        <BrutalistSpinner className="w-12 h-12" />
      </div>
    ),
  }
);

interface UserWithStats {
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
  subscription_plans: {
    display_name: string;
    daily_ai_limit: number;
    daily_tag_limit: number;
  } | null;
}

interface UsersTableProps {
  users: UserWithStats[];
  currentPage: number;
  totalPages: number;
  search: string;
}

export default function UsersTable({
  users,
  currentPage,
  totalPages,
  search,
}: UsersTableProps) {
  const router = useRouter();
  const [selectedUser, setSelectedUser] = useState<UserWithStats | null>(null);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [adminToggleDialog, setAdminToggleDialog] = useState<{
    open: boolean;
    user: UserWithStats | null;
    newState: boolean;
  }>({
    open: false,
    user: null,
    newState: false,
  });
  const [loading, setLoading] = useState(false);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("page", newPage.toString());
    router.push(`/admin/users?${params.toString()}`);
  };

  const handleToggleAdmin = async (user: UserWithStats, newState: boolean) => {
    setLoading(true);
    try {
      await toggleUserAdmin({
        userId: user.id,
        isAdmin: newState,
      });

      toast.success(
        newState
          ? `Admin access granted to ${user.email}`
          : `Admin access removed from ${user.email}`,
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update admin status",
      );
    } finally {
      setLoading(false);
      setAdminToggleDialog({ open: false, user: null, newState: false });
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "Never";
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

  const getSubscriptionStatusColor = (status: string | null) => {
    switch (status) {
      case "active":
        return "text-primary";
      case "past_due":
        return "text-secondary";
      case "canceled":
        return "text-ink";
      default:
        return "text-ink";
    }
  };

  if (users.length === 0) {
    return (
      <div className="p-12 text-center">
        <User className="w-12 h-12 mx-auto text-ink mb-4" />
        <h3 className="text-lg font-bold font-display text-ink mb-2">
          No users found
        </h3>
        <p className="text-body text-ink">
          {search
            ? "Try a different search term"
            : "No users in the system yet"}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-canvas border-b-[3px] border-ink">
              <th scope="col" className="text-left py-4 px-6 font-bold font-display uppercase text-xs tracking-wider text-ink">
                <div className="flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  User
                </div>
              </th>
              <th scope="col" className="text-left py-4 px-6 font-bold font-display uppercase text-xs tracking-wider text-ink">
                <div className="flex items-center">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Plan & Status
                </div>
              </th>
              <th scope="col" className="text-left py-4 px-6 font-bold font-display uppercase text-xs tracking-wider text-ink">
                <div className="flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Usage
                </div>
              </th>
              <th scope="col" className="text-left py-4 px-6 font-bold font-display uppercase text-xs tracking-wider text-ink">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Created
                </div>
              </th>
              <th scope="col" className="text-left py-4 px-6 font-bold font-display uppercase text-xs tracking-wider text-ink">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="align-middle border-b border-ink hover:bg-primary transition-colors"
              >
                <td className="py-4 px-6">
                  <div className="flex items-center">
                    <div className="w-10 h-10 border-3 border-ink bg-canvas flex items-center justify-center mr-3 shrink-0">
                      <Mail className="w-5 h-5 text-ink" />
                    </div>
                    <div className="truncate max-w-[200px]">
                      <div className="flex items-center">
                        <span className="font-medium text-ink truncate">
                          {user.email}
                        </span>
                        {user.is_admin && (
                          <BrutalistBadge variant="primary" className="ml-2 shrink-0">
                            Admin
                          </BrutalistBadge>
                        )}
                      </div>
                      <div className="text-sm text-ink mt-1 truncate max-w-[200px]">
                        ID: {user.id.substring(0, 8)}...
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="space-y-1">
                    <div className="flex items-center">
                      <BrutalistBadge variant={user.plan === "pro" ? "primary" : "ink"}>
                        {user.plan.toUpperCase()}
                      </BrutalistBadge>
                      <span className="mx-2 text-ink">•</span>
                      <span className={`text-sm ${getSubscriptionStatusColor(user.subscription_status)}`}>
                        {user.subscription_status || "No subscription"}
                      </span>
                    </div>
                    {user.plan_expires_at && (
                      <div className="text-sm text-ink">
                        Expires: {formatDate(user.plan_expires_at)}
                      </div>
                    )}
                    {user.stripe_customer_id && (
                      <div className="text-sm">
                        <a
                          href={`https://dashboard.stripe.com/customers/${user.stripe_customer_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-primary"
                        >
                          Stripe Customer
                          <ExternalLink className="w-3 h-3 ml-1" />
                        </a>
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-4 text-sm text-ink">
                    <span>AI: {user.ai_usage_total.toLocaleString()}</span>
                    <span>•</span>
                    <span>Tags: {user.tag_usage_total.toLocaleString()}</span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="text-ink truncate max-w-[150px]">
                    {formatDateTime(user.created_at)}
                  </div>
                  {user.current_period_end && (
                    <div className="text-sm text-ink mt-1 truncate max-w-[150px]">
                      Period ends: {formatDate(user.current_period_end)}
                    </div>
                  )}
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setDetailsModalOpen(true);
                      }}
                      className="brutalist-press brutalist-button !h-8 !px-2 !min-w-0 text-xs"
                      aria-label={`View details for ${user.email}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setPlanModalOpen(true);
                      }}
                      className="brutalist-press brutalist-button !h-8 !px-2 !min-w-0 text-xs"
                    >
                      Plan
                    </button>
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setAdminToggleDialog({
                          open: true,
                          user,
                          newState: !user.is_admin,
                        });
                      }}
                      className={`brutalist-press brutalist-button !h-8 !px-2 !min-w-0 text-xs ${
                        user.is_admin ? "bg-canvas border-ink text-ink hover:bg-primary hover:text-ink" : "brutalist-button"
                      }`}
                      disabled={loading}
                    >
                      {user.is_admin ? "Remove" : "Make Admin"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="border-t-3 border-ink px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-ink">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="brutalist-press brutalist-button !h-9 !px-4 !min-w-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="brutalist-press brutalist-button !h-9 !px-4 !min-w-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modals and Dialogs */}
      {selectedUser && (
        <>
          <UserPlanModal
            user={selectedUser}
            isOpen={planModalOpen}
            onClose={() => setPlanModalOpen(false)}
          />

          <UserDetailsModal
            user={selectedUser}
            isOpen={detailsModalOpen}
            onClose={() => setDetailsModalOpen(false)}
          />
        </>
      )}

      <ConfirmationDialog
        isOpen={adminToggleDialog.open}
        onClose={() =>
          setAdminToggleDialog({ open: false, user: null, newState: false })
        }
        onConfirm={() =>
          adminToggleDialog.user &&
          handleToggleAdmin(adminToggleDialog.user, adminToggleDialog.newState)
        }
        title={
          adminToggleDialog.newState
            ? "Grant Admin Access"
            : "Remove Admin Access"
        }
        message={
          adminToggleDialog.user
            ? adminToggleDialog.newState
              ? `Grant admin access to ${adminToggleDialog.user.email}? They'll have full panel access immediately.`
              : `Remove admin access from ${adminToggleDialog.user.email}? They'll lose panel access immediately.`
            : ""
        }
        confirmText={
          adminToggleDialog.newState ? "Grant Access" : "Remove Access"
        }
        confirmVariant={adminToggleDialog.newState ? "primary" : "destructive"}
        loading={loading}
      />
    </>
  );
}