export const metadata = { title: "Contact" };

import { Mail, MapPin, ShieldCheck, Clock } from "lucide-react";
import { ContactClient } from "@/components/public/ContactClient";
import { PageHero, PageDispatch } from "@/components/public/PageShell";
import { MotionFade } from "@/components/public/MotionFade";

export default function ContactPage() {
  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="CHANNEL // DISPATCH"
        statusText="RECEIVING"
        title="Open a Channel"
        subtitle="Direct Inquiries // SOC / SE Roles // Collaboration"
        description="Send a message regarding internships, security engineering roles, freelance builds, or technical collaborations. Messages are routed directly to the admin inbox."
        aside={
          <>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Rawalpindi, Pakistan (PKT)
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Response: Within 24 Hours
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Direct MongoDB Dispatch
            </span>
          </>
        }
        stats={[
          { label: "CHANNEL", value: "OPEN" },
          { label: "AVG REPLY", value: "24H", accent: true },
          { label: "TIMEZONE", value: "UTC+5" },
          { label: "MODE", value: "DIRECT" },
        ]}
      />

      <MotionFade delay={0.08}>
        <section className="space-y-5">
          <div className="relative flex items-end justify-between border-b-2 border-[#0f172a] pb-3 before:absolute before:-bottom-[5px] before:left-0 before:h-2 before:w-2 before:bg-[var(--zolf-accent)] dark:border-slate-700">
            <h2 className="inline-flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
              <Mail className="h-4 w-4 text-[var(--zolf-accent)]" />
              <span>
                <span className="mr-2 text-[var(--zolf-accent)]">01 /</span>Transmission Form
              </span>
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              ENCRYPTED IN TRANSIT
            </span>
          </div>
          <ContactClient email="theprimezebii@gmail.com" githubUrl="https://github.com/theprimezebii" linkedinUrl="https://linkedin.com/in/zohaib-sec" location="Rawalpindi, Pakistan" />
        </section>
      </MotionFade>

      <PageDispatch
        primaryLabel="About Dossier"
        primaryHref="/about"
        secondaryLabel="Projects"
        secondaryHref="/projects"
      />
    </div>
  );
}



