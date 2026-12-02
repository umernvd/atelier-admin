"use client";

import { Users, Crown, CreditCard, BarChart3 } from "lucide-react";

interface UsersStatsProps {
  stats: {
    totalUsers: number;
    adminUsers: number;
    activeSubscriptions: number;
    currentPage: number;
    totalPages: number;
    showing: number;
    total: number;
  };
}

export default function UsersStats({ stats }: UsersStatsProps) {
  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      color: "bg-primary",
      description: "All registered users",
    },
    {
      title: "Admins",
      value: stats.adminUsers.toLocaleString(),
      icon: Crown,
      color: "bg-secondary",
      description: "Users with admin access",
    },
    {
      title: "Active Subs",
      value: stats.activeSubscriptions.toLocaleString(),
      icon: CreditCard,
      color: "bg-ink",
      description: "Active subscriptions",
    },
    {
      title: "Showing",
      value: `${stats.showing} of ${stats.total}`,
      icon: null,
      color: "bg-primary",
      description: `Page ${stats.currentPage}/${stats.totalPages}`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        // Use canvas/white icon on ink background, ink on others
        const iconColor = stat.color === "bg-ink" ? "text-canvas" : "text-ink";
        return (
          <div key={stat.title} className="brutalist-card !p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold font-display uppercase tracking-wide text-ink mb-1">{stat.title}</p>
                <p className="text-4xl font-black font-display text-ink">{stat.value}</p>
                <p className="text-sm text-ink mt-2">{stat.description}</p>
              </div>
              {Icon && (
                <div className={`${stat.color} w-12 h-12 border-3 border-ink flex items-center justify-center shrink-0`}>
                  <Icon className={`w-6 h-6 ${iconColor}`} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}