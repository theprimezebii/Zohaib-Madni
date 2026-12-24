import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminUIProvider } from "@/components/admin/AdminUIProvider";
import { AdminIdleLogout } from "@/components/admin/AdminIdleLogout";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminUIProvider>
      <AdminIdleLogout />
      <div className="min-h-screen bg-slate-50 text-[#0f172a] transition-colors dark:bg-[#020617] dark:text-slate-100">
        <AdminSidebar />
        <main className="min-h-screen lg:pl-64">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </AdminUIProvider>
  );
}
