import { requireAdmin } from "@/lib/auth.server";
import AdminSidebar from "@/components/layout/admin-sidebar";
import AdminHeader from "@/components/layout/admin-header";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Redirect if not authenticated or not admin
  const { user, profile } = await requireAdmin();

  return (
    <div className="min-h-screen bg-canvas">
      <AdminSidebar />

      {/* Main content — offset for the fixed desktop sidebar */}
      <div className="lg:pl-64">
        <AdminHeader user={user} profile={profile} />
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
