import { AnalyticsAndCredentialsPanel } from "@/components/admin/AnalyticsAndCredentialsPanel";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff4d00]">
          TELEMETRY &amp; SECURITY
        </p>
        <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          Analytics &amp; Admin Credentials
        </h1>
      </div>
      <AnalyticsAndCredentialsPanel />
    </div>
  );
}