import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { AnalyticsEvent } from "@/lib/models/AnalyticsEvent";
import { Blog } from "@/lib/models/Blog";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const [uniqueDevicesAgg, perPageAgg, perBlogAgg, blogs] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: { scope: "PAGE_VIEW" } },
        { $group: { _id: "$visitorHash" } },
        { $count: "total" },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { scope: "PAGE_VIEW" } },
        { $group: { _id: "$targetKey", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { scope: "BLOG_READ" } },
        { $group: { _id: "$targetKey", reads: { $sum: 1 } } },
        { $sort: { reads: -1 } },
      ]),
      Blog.find({}, { title: 1, slug: 1, category: 1, published: 1 }).lean(),
    ]);

    const totalUniqueVisits = Number(uniqueDevicesAgg?.[0]?.total || 0);
    const perPage = perPageAgg.map((row: { _id: string; views: number }) => ({
      path: String(row._id || "/"),
      views: Number(row.views || 0),
    }));
    const totalPageViews = perPage.reduce((sum, r) => sum + r.views, 0);

    const readMap = new Map<string, number>(
      perBlogAgg.map((row: { _id: string; reads: number }) => [String(row._id), Number(row.reads)])
    );
    const perBlog = blogs
      .map((b) => ({
        slug: String(b.slug || ""),
        title: String(b.title || "Untitled"),
        category: String(b.category || "WRITEUPS"),
        published: Boolean(b.published),
        reads: readMap.get(String(b.slug || "").toLowerCase()) || 0,
      }))
      .sort((a, b) => b.reads - a.reads || a.title.localeCompare(b.title));
    const totalBlogReads = perBlog.reduce((sum, r) => sum + r.reads, 0);

    return NextResponse.json({
      totalUniqueVisits,
      totalPageViews,
      totalBlogReads,
      perPage,
      perBlog,
    });
  } catch (err) {
    console.error("Analytics summary error:", err);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}