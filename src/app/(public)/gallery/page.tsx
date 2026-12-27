export const metadata = { title: "Gallery" };

import { Camera, Award, ShieldCheck, Layers } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { GalleryItem } from "@/lib/models/GalleryItem";
import {
  GalleryGrid,
  type SerializedGalleryItem,
} from "@/components/public/GalleryGrid";
import { PageHero, PageDispatch } from "@/components/public/PageShell";
import { MotionFade } from "@/components/public/MotionFade";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  await connectDB();
  const rawItems = await GalleryItem.find()
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .lean();

  const items: SerializedGalleryItem[] = rawItems.map((item) => ({
    id: String(item._id),
    title: item.title,
    caption: item.caption || "",
    imageUrl: item.imageUrl,
    category: item.category || "EVENTS",
    eventName: item.eventName || "",
    subEvent: item.subEvent || "",
    eventDate: item.eventDate || "",
    location: item.location || "",
    tags: Array.isArray(item.tags) ? item.tags : [],
    featured: Boolean(item.featured),
  }));

  const featuredCount = items.filter((i) => i.featured).length;
  const eventsCount = items.filter((i) => i.category === "EVENTS").length;
  const categoryCount = new Set(items.map((i) => i.category)).size;

  return (
    <div className="space-y-12">
      <PageHero
        eyebrow="ARCHIVE // VISUAL EVIDENCE"
        statusText="INDEX ACTIVE"
        title="Field Gallery"
        subtitle="Events // Certifications // Lab Snapshots // Builds"
        description="Visual archive documenting hackathons, cybersecurity lab milestones, verified training awards, and snapshots of deployed systems."
        aside={
          <>
            <span className="inline-flex items-center gap-2">
              <Camera className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              View: Sectioned Blueprint Grid
            </span>
            <span className="inline-flex items-center gap-2">
              <Award className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Scope: Events, Certs &amp; Labs
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Source: Live MongoDB Archive
            </span>
          </>
        }
        stats={[
          { label: "TOTAL ITEMS", value: String(items.length).padStart(2, "0") },
          {
            label: "FEATURED",
            value: String(featuredCount).padStart(2, "0"),
            accent: true,
          },
          { label: "EVENTS", value: String(eventsCount).padStart(2, "0") },
          {
            label: "CATEGORIES",
            value: String(categoryCount || 0).padStart(2, "0"),
          },
        ]}
      />

      <MotionFade delay={0.08}>
        <GalleryGrid items={items} />
      </MotionFade>

      <PageDispatch
        primaryLabel="Projects"
        primaryHref="/projects"
        secondaryLabel="Contact"
        secondaryHref="/contact"
        heading="Explore the deployed builds behind these snapshots"
      />
    </div>
  );
}

