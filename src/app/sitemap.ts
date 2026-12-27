import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/db/connect";
import { Blog } from "@/lib/models/Blog";
import { Project } from "@/lib/models/Project";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

type SlugRecord = {
  slug?: string;
  updatedAt?: Date | string;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticRoutes = ["", "/about", "/projects", "/blog", "/gallery", "/contact"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  try {
    await connectDB();
    const [posts, projects] = await Promise.all([
      Blog.find({ published: true }, { slug: 1, updatedAt: 1 }).lean<SlugRecord[]>(),
      Project.find({}, { slug: 1, updatedAt: 1 }).lean<SlugRecord[]>(),
    ]);

    const blogRoutes = posts
      .filter((p) => Boolean(p.slug))
      .map((p) => ({
        url: `${baseUrl}/blog/writeups/p.slug`,
        lastModified: p.updatedAt ? new Date(String(p.updatedAt)) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));

    const projectRoutes = projects
      .filter((p) => Boolean(p.slug))
      .map((p) => ({
        url: `${baseUrl}/projects/${p.slug}`,
        lastModified: p.updatedAt ? new Date(String(p.updatedAt)) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));

    return [...staticRoutes, ...blogRoutes, ...projectRoutes];
  } catch {
    return staticRoutes;
  }
}