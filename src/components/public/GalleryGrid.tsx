"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Calendar,
  MapPin,
  Layers,
  FolderOpen,
  ArrowUpRight,
  ArrowLeft,
} from "lucide-react";
import { IndexToolbar, EmptyState } from "@/components/public/IndexControls";
import { IndexPagination } from "@/components/public/IndexPagination";
import { RecordDetailModal, type DetailRecord } from "@/components/public/RecordDetailModal";

export interface SerializedGalleryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  category: string;
  eventName?: string;
  subEvent?: string;
  eventDate: string;
  location: string;
  tags: string[];
  featured: boolean;
}

interface EventGroup {
  name: string;
  category: string;
  coverUrl: string;
  date: string;
  location: string;
  items: SerializedGalleryItem[];
  subEvents: string[];
}

export function GalleryGrid({ items }: { items: SerializedGalleryItem[] }) {
  const [category, setCategory] = useState<string>("ALL");
  const [searchInput, setSearchInput] = useState<string>("");
  const [view, setView] = useState<"GRID" | "SPEC">("GRID");
  const [activeEvent, setActiveEvent] = useState<string | null>(null);
  const [activeSubEvent, setActiveSubEvent] = useState<string>("ALL");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
const categories = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((i) => (i.category || "OTHER").toUpperCase()))
    );
    return ["ALL", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return items.filter((item) => {
      const catOk =
        category === "ALL" || (item.category || "").toUpperCase() === category;
      if (!catOk) return false;
      if (!q) return true;    return (
        item.title.toLowerCase().includes(q) ||
        (item.caption || "").toLowerCase().includes(q) ||
        (item.eventName || "").toLowerCase().includes(q) ||
        (item.location || "").toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, category, searchInput]);

  const modalItems: DetailRecord[] = useMemo(
    () =>
      filteredItems.map((i) => ({
        id: i.id,
        title: i.title,
        subtitle: [i.eventDate, i.location].filter(Boolean).join(" Â· ") || undefined,
        category: (i.eventName || i.category || "GALLERY").toUpperCase(),
        meta: i.subEvent || i.category || undefined,
        summary: i.caption || undefined,
        images: i.imageUrl ? [i.imageUrl] : [],
      })),
    [filteredItems]
  );

  // Group filtered items into Event/Album folders (same UX as /blog folders)
  const eventGroups = useMemo<EventGroup[]>(() => {
    const map = new Map<string, SerializedGalleryItem[]>();
    for (const item of filteredItems) {
      const key = (item.eventName || item.category || "ARCHIVE").trim();
      const arr = map.get(key) || [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries()).map(([name, groupItems]) => {
      const subEvents = Array.from(
        new Set(
          groupItems
            .map((i) => (i.subEvent || "").trim())
            .filter(Boolean)
        )
      );
      return {
        name,
        category: groupItems[0]?.category || "EVENTS",
        coverUrl: groupItems[0]?.imageUrl || "",
        date: groupItems[0]?.eventDate || "",
        location: groupItems[0]?.location || "",
        items: groupItems,
        subEvents,
      };
    });
  }, [filteredItems]);

  const currentGroup = useMemo(
    () => eventGroups.find((g) => g.name === activeEvent) || null,
    [eventGroups, activeEvent]
  );

  const visiblePhotos = useMemo(() => {
    if (!currentGroup) return [];
    if (activeSubEvent === "ALL") return currentGroup.items;
    return currentGroup.items.filter(
      (i) => (i.subEvent || "").trim() === activeSubEvent
    );
  }, [currentGroup, activeSubEvent]);

  useEffect(() => {
    setPage(1);
  }, [category, searchInput, activeEvent, activeSubEvent, pageSize]);

  const pageOffset = (page - 1) * pageSize;
  const paginatedPhotos = useMemo(
    () => visiblePhotos.slice(pageOffset, pageOffset + pageSize),
    [visiblePhotos, pageOffset, pageSize]
  );
  const paginatedGroups = useMemo(
    () => eventGroups.slice(pageOffset, pageOffset + pageSize),
    [eventGroups, pageOffset, pageSize]
  );

  return (
    <div className="space-y-6">
      <IndexToolbar
        filterLabel="Cat"
        categories={categories}
        activeCategory={category}
        onCategoryChange={(val) => {
          setCategory(val);
          setActiveEvent(null);
          setActiveSubEvent("ALL");
        }}
        view={view}
        onViewChange={setView}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search albums & snapshots..."
        totalCount={currentGroup ? visiblePhotos.length : eventGroups.length}
        countLabel={currentGroup ? "PHOTOS" : "ALBUMS"}
      />

      {filteredItems.length === 0 ? (
        <EmptyState
          title="No matching gallery items"
          description="Try another keyword or category."
          onReset={() => {
            setCategory("ALL");
            setSearchInput("");
            setActiveEvent(null);
            setActiveSubEvent("ALL");
          }}
        />
      ) : currentGroup ? (
        /* DRILL-IN VIEW: Inside selected folder */
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#0f172a] pb-3 dark:border-slate-700">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveEvent(null);
                  setActiveSubEvent("ALL");
                }}
                className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[var(--zolf-accent)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Albums
              </button>
              <div className="space-y-0.5">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--zolf-accent)]">
                  {currentGroup.category} // ALBUM
                </p>
                <h2 className="text-lg font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
                  {currentGroup.name}
                </h2>
              </div>
            </div>

            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {visiblePhotos.length} PHOTOS
            </span>
          </div>

          {currentGroup.subEvents.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveSubEvent("ALL")}
                className={`border-2 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                  activeSubEvent === "ALL"
                    ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
                    : "border-[#0f172a] bg-white text-[#0f172a] hover:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
                }`}
              >
                ALL ({currentGroup.items.length})
              </button>
              {currentGroup.subEvents.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSubEvent(sub)}
                  className={`border-2 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                    activeSubEvent === sub
                      ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
                      : "border-[#0f172a] bg-white text-[#0f172a] hover:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          <div className={view === "GRID" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
            {paginatedPhotos.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(Math.max(0, filteredItems.findIndex((x) => x.id === item.id)))}
                className={`group w-full text-left border-2 border-[#0f172a] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-800 dark:bg-[#111827] ${
                  view === "SPEC" ? "flex flex-col sm:flex-row sm:items-stretch" : "flex flex-col"
                }`}
              >
                <div
                  className={`relative flex items-center justify-center overflow-hidden bg-slate-100 p-2 dark:bg-[#0b1120] ${
                    view === "SPEC" ? "aspect-[16/10] w-full sm:w-56 shrink-0 border-b-2 sm:border-b-0 sm:border-r-2 border-[#0f172a] dark:border-slate-800" : "aspect-[16/10] w-full"
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className={view === "SPEC" ? "flex flex-1 flex-col justify-center gap-2 p-4 sm:p-5" : "flex flex-1 flex-col gap-1.5 p-4"}>
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold uppercase tracking-widest">
                    <span className="text-[var(--zolf-accent)]">{item.subEvent || item.category}</span>
                    <span className="text-slate-400">{item.eventDate}</span>
                  </div>
                  <h3 className="text-sm font-black text-[#0f172a] transition group-hover:text-[var(--zolf-accent)] dark:text-white">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                      {item.caption}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : (
        /* ROOT VIEW: Folder Cards Only (Clean, no dumping) */
        <section className="space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
            <h2 className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-slate-100">
              <FolderOpen className="h-4 w-4 text-[var(--zolf-accent)]" />
              <span>
                <span className="mr-2 text-[var(--zolf-accent)]">01 /</span>Albums &amp; Folders
              </span>
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {eventGroups.length} FOLDERS
            </span>
          </div>

          <div className={view === "GRID" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
            {paginatedGroups.map((group) => (
              <button
                key={group.name}
                type="button"
                onClick={() => {
                  setActiveEvent(group.name);
                  setActiveSubEvent("ALL");
                }}
                className={`group w-full text-left border-2 border-[#0f172a] bg-white shadow-[5px_5px_0_#0f172a] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-800 dark:bg-[#111827] ${
                  view === "SPEC" ? "flex flex-col sm:flex-row sm:items-stretch" : "flex flex-col"
                }`}
              >
                <div
                  className={`relative flex items-center justify-center overflow-hidden bg-slate-100 p-2 dark:bg-[#0b1120] ${
                    view === "SPEC" ? "aspect-[16/10] w-full sm:w-56 shrink-0 border-b-2 sm:border-b-0 sm:border-r-2 border-[#0f172a] dark:border-slate-800" : "aspect-[16/10] w-full"
                  }`}
                >
                  <img
                    src={group.coverUrl}
                    alt={group.name}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 border border-[#0f172a] bg-white/95 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#0f172a] dark:border-slate-700 dark:bg-[#0b1120]/95 dark:text-white">
                    <Layers className="h-2.5 w-2.5 text-[var(--zolf-accent)]" />
                    {group.items.length} PHOTOS
                  </span>
                </div>
                <div className={view === "SPEC" ? "flex flex-1 flex-col justify-center gap-2 p-4 sm:p-5" : "flex flex-1 flex-col gap-1.5 p-4"}>
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold uppercase tracking-widest">
                    <span className="text-[var(--zolf-accent)]">{group.category}</span>
                    <span className="text-slate-400">{group.date}</span>
                  </div>
                  <h3 className="flex items-center justify-between gap-2 text-base font-black text-[#0f172a] transition group-hover:text-[var(--zolf-accent)] dark:text-white">
                    <span>{group.name}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 transition group-hover:opacity-100" />
                  </h3>
                  {group.location && (
                    <p className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3 text-[var(--zolf-accent)]" />
                      {group.location}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <RecordDetailModal items={modalItems} activeIndex={activeIndex} onClose={() => setActiveIndex(null)} onSelectIndex={setActiveIndex} />
      <IndexPagination
        currentPage={page}
        totalItems={activeEvent ? visiblePhotos.length : eventGroups.length}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        itemLabel={activeEvent ? "IMAGES" : "FOLDERS"}
      />
    </div>
  );
}



