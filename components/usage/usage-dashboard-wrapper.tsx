"use client";

import dynamic from "next/dynamic";
import BrutalistSpinner from "@/components/ui/brutalist-spinner";

const UsageDashboard = dynamic(() => import("@/components/usage/usage-dashboard"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-64">
      <BrutalistSpinner className="w-12 h-12" />
    </div>
  ),
});

interface UsageDashboardWrapperProps {
  initialData: any;
}

export default function UsageDashboardWrapper({ initialData }: UsageDashboardWrapperProps) {
  return <UsageDashboard initialData={initialData} />;
}