export const metadata = { title: "About" };

import { GraduationCap, Briefcase, Award } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";
import { Experience } from "@/lib/models/Experience";
import { Certification } from "@/lib/models/Certification";
import { Education } from "@/lib/models/Education";
import { Skill } from "@/lib/models/Skill";
import { AboutMatrix } from "@/components/public/AboutMatrix";
import { AboutRecordGrid } from "@/components/public/AboutRecordGrid";
import type { DetailRecord } from "@/components/public/RecordDetailModal";
import { PageHero } from "@/components/public/PageShell";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  await connectDB();
  const [profile, experiences, dbCerts, dbSkills, dbEducation] = await Promise.all([
    Profile.findOne({ key: "primary" }).lean(),
    Experience.find().sort({ order: 1 }).lean(),
    Certification.find().sort({ order: 1, createdAt: -1 }).lean(),
    Skill.find().sort({ order: 1, level: -1 }).lean(),
    Education.find().sort({ order: 1, createdAt: -1 }).lean(),
  ]);

  const fullName = profile?.fullName || "";
  const alias = (profile as any)?.alias || "ZOLF";
  const headline = profile?.headline || "";
  const availability = profile?.availability || "";
  const bio = profile?.bio || headline;

  const experienceRecords: DetailRecord[] = experiences.map((exp, idx) => ({
    id: String(exp._id),
    category: `EXP-${String(idx + 1).padStart(2, "0")}`,
    meta: `${exp.startDate} â€“ ${exp.current ? "PRESENT" : exp.endDate || "DONE"}`,
    title: exp.role,
    subtitle: exp.organization + (exp.location ? ` Â· ${exp.location}` : ""),
    summary: (exp as any).description || exp.summary || "",
    highlights: Array.isArray(exp.highlights) ? exp.highlights : [],
    images: exp.imageUrl ? [exp.imageUrl] : [],
  }));

  const certRecords: DetailRecord[] = dbCerts.map((c, idx) => ({
    id: String(c._id),
    category: `CERT-${String(idx + 1).padStart(2, "0")}`,
    meta: c.issueDate || "VERIFIED",
    title: c.title,
    subtitle: `${c.issuer} Â· ${(c.category || "CERTIFIED").toUpperCase()}`,
    summary: `Issued by ${c.issuer}.`,
    images: (c as any).imageUrl ? [(c as any).imageUrl] : [],
    externalUrl: c.credentialUrl || undefined,
    externalLabel: "Verify Credential",
  }));

  const serializedSkills = dbSkills.map((s) => ({
    _id: String(s._id),
    name: s.name,
    category: s.category,
    level: Number(s.level ?? 80),
    order: Number(s.order ?? 0),
  }));

  const educationRecords: DetailRecord[] = dbEducation.map((edu, idx) => ({
    id: String(edu._id),
    category: `EDU-${String(idx + 1).padStart(2, "0")}`,
    title: edu.degree,
    subtitle: edu.grade ? `${edu.institution}  |  ${edu.grade}` : edu.institution,
    meta: edu.period || undefined,
    summary: edu.summary || undefined,
    highlights: Array.isArray(edu.highlights) ? edu.highlights : [],
    images: edu.imageUrl ? [edu.imageUrl] : [],
  }));

  return (
    <div className="space-y-12">
      {(fullName || bio) && (
        <div className="space-y-6">
          <PageHero
            eyebrow={`DOSSIER // ${alias}-26`}
            statusText={availability}
            title={fullName}
            description={bio}
          />
        </div>
      )}

      {serializedSkills.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                01 // CAPABILITY MATRIX
              </p>
              <h2 className="text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
                Technical Stack
              </h2>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
              {serializedSkills.length} SKILLS
            </span>
          </div>
          <AboutMatrix items={serializedSkills} />
        </section>
      )}

      {experienceRecords.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                02 // FIELD LOG
              </p>
              <h2 className="flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
                <Briefcase className="h-5 w-5 text-[var(--zolf-accent)]" />
                Experience &amp; Internships
              </h2>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
              {experienceRecords.length} RECORDS
            </span>
          </div>
          <AboutRecordGrid items={experienceRecords} columns={2} />
        </section>
      )}

      {certRecords.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                03 // CREDENTIALS
              </p>
              <h2 className="flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
                <Award className="h-5 w-5 text-[var(--zolf-accent)]" />
                Certifications &amp; Tracks
              </h2>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
              {certRecords.length} RECORDS
            </span>
          </div>
          <AboutRecordGrid items={certRecords} columns={3} />
        </section>
      )}

      {educationRecords.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                04 // EDUCATION
              </p>
              <h2 className="flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
                <GraduationCap className="h-5 w-5 text-[var(--zolf-accent)]" />
                Academic Foundation
              </h2>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
              {educationRecords.length} RECORDS
            </span>
          </div>
          <AboutRecordGrid items={educationRecords} columns={2} />
        </section>
      )}
    </div>
  );
}

