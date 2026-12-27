import { Suspense } from "react";
import { PublicPageTracker } from "@/components/public/PublicPageTracker";
import { NexusAssistant } from "@/components/public/NexusAssistant";
import { VisitorCertificate } from "@/components/public/VisitorCertificate";
import { BlueprintCursor } from "@/components/public/BlueprintCursor";
import { NavigationProgressBar } from "@/components/public/NavigationProgressBar";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { SignalCanvas } from "@/components/public/SignalCanvas";
import { SnowOverlay } from "@/components/public/SnowOverlay";
import { CyberRainOverlay } from "@/components/public/CyberRainOverlay";
import { EmbersOverlay } from "@/components/public/EmbersOverlay";
import { FlavorThemeSync } from "@/components/public/FlavorThemeSync";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connectDB();
  const profile = await Profile.findOne({ key: "primary" })
    .select("brandTitle navLinks socialChannels snowConfig cyberConfig embersConfig flavorTheme")
    .lean();

  const brandTitle = profile?.brandTitle || undefined;
  const navLinks = Array.isArray(profile?.navLinks)
    ? profile.navLinks.map((n: { code?: string; label?: string; href?: string }) => ({
        code: n.code || "00",
        label: n.label || "",
        href: n.href || "/",
      }))
    : undefined;

  const socialChannels = Array.isArray(profile?.socialChannels)
    ? profile.socialChannels.map(
        (c: { code?: string; label?: string; sub?: string; href?: string }) => ({
          code: c.code || "CH-01",
          label: c.label || "",
          sub: c.sub || "",
          href: c.href || "",
        })
      )
    : undefined;

  return (
    <div className="relative flex min-h-screen flex-col text-[#0f172a]">
      <Suspense fallback={null}>
        <NavigationProgressBar />
      </Suspense>
      <SignalCanvas />
      <FlavorThemeSync
        theme={profile?.flavorTheme ?? "original"}
        activeFlavor={
          profile?.snowConfig?.enabled
            ? "snow"
            : profile?.cyberConfig?.enabled
            ? "cyber"
            : profile?.embersConfig?.enabled
            ? "embers"
            : ["eid-fitr", "eid-adha", "scanline"].includes(profile?.flavorTheme ?? "")
            ? profile?.flavorTheme
            : "none"
        }
      />
      <EmbersOverlay
        enabled={profile?.embersConfig?.enabled ?? false}
        count={profile?.embersConfig?.count ?? 42}
        speed={profile?.embersConfig?.speed ?? 1}
      />
      <CyberRainOverlay
        enabled={profile?.cyberConfig?.enabled ?? false}
        count={profile?.cyberConfig?.count ?? 32}
        speed={profile?.cyberConfig?.speed ?? 1}
      />
      <SnowOverlay
        enabled={profile?.snowConfig?.enabled ?? true}
        count={profile?.snowConfig?.count ?? 55}
        speed={profile?.snowConfig?.speed ?? 1}
        caps={profile?.snowConfig?.caps ?? true}
      />
      <Navbar brandTitle={brandTitle} navLinks={navLinks} />
      <BlueprintCursor />
      <VisitorCertificate />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        {children}
      </main>
      <NexusAssistant />
      <Footer
        brandTitle={brandTitle}
        navLinks={navLinks}
        socialChannels={socialChannels}
      />
    </div>
  );
}









