"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FolderOpen, ArrowUpRight } from "lucide-react";
import { IndexToolbar, EmptyState } from "@/components/public/IndexControls";
import { IndexPagination } from "@/components/public/IndexPagination";

export interface SerializedBlogFolder {
  label: string;
  slug: string;
  postCount: number;
  subFolders: string[];
}

export function BlogFoldersClient({
  folders,
}: {
  folders: SerializedBlogFolder[];
}) {
  const [category, setCategory] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [view, setView] = useState<"GRID" | "SPEC">("GRID");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(folders.map((f) => f.label.toUpperCase()))
    );
    return ["ALL", ...unique];
  }, [folders]);

  const filtered = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return folders.filter((folder) => {
      const catOk =
        category === "ALL" || folder.label.toUpperCase() === category;
      if (!catOk) return false;
      if (!q) return true;    return (
        folder.label.toLowerCase().includes(q) ||
        folder.subFolders.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [folders, category, searchInput]);

  useEffect(() => {
    setPage(1);
  }, [category, searchInput, pageSize]);

  const pageOffset = (page - 1) * pageSize;
  const paginatedFolders = useMemo(
    () => filtered.slice(pageOffset, pageOffset + pageSize),
    [filtered, pageOffset, pageSize]
  );

  return (
    <div className="space-y-6">
      <IndexToolbar
        filterLabel="Folder"
        categories={categories}
        activeCategory={category}
        onCategoryChange={setCategory}
        view={view}
        onViewChange={setView}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search folders & topics..."
        totalCount={filtered.length}
        countLabel="FOLDERS"
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching folders"
          description="Try another keyword or folder."
          onReset={() => {
            setCategory("ALL");
            setSearchInput("");
          }}
        />
      ) : (
        <section className="space-y-4 scroll-mt-36">
          <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
            <h2 className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-slate-100">
              <FolderOpen className="h-4 w-4 text-[var(--zolf-accent)]" />
              <span>
                <span className="mr-2 text-[var(--zolf-accent)]">01 /</span>Collections &amp; Folders
              </span>
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {filtered.length} FOLDER{filtered.length === 1 ? "" : "S"}
            </span>
          </div>

          <div
            className={
              view === "GRID"
                ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                : "space-y-3"
            }
          >
            {paginatedFolders.map((folder) => (
              <Link
                key={folder.slug}
                href={`/blog/${folder.slug}`}
                className={`group w-full border-2 border-[#0f172a] bg-white p-5 shadow-[5px_5px_0_#0f172a] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] ${
                  view === "SPEC"
                    ? "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                    : "flex flex-col justify-between"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-4 font-mono text-[10px] font-bold uppercase text-[var(--zolf-accent)]">
                    <span>DIRECTORY</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {folder.postCount} POST{folder.postCount === 1 ? "" : "S"}
                    </span>
                  </div>
                  <h3 className="flex items-center justify-between gap-2 text-lg font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
                    <span className="inline-flex items-center gap-2">
                      <FolderOpen className="h-4 w-4 text-[var(--zolf-accent)]" />
                      {folder.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--zolf-accent)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </h3>
                </div>

                {folder.subFolders.length > 0 && (
                  <div
                    className={`flex flex-wrap gap-1.5 ${
                      view === "GRID"
                        ? "mt-4 border-t border-slate-200 pt-3 dark:border-slate-800"
                        : ""
                    }`}
                  >
                    {folder.subFolders.slice(0, 3).map((sub) => (
                      <span
                        key={sub}
                        className="bg-slate-100 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {sub}
                      </span>
                    ))}
                    {folder.subFolders.length > 3 && (
                      <span className="font-mono text-[9px] font-bold text-[var(--zolf-accent)]">
                        +{folder.subFolders.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}
      <IndexPagination
        currentPage={page}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        itemLabel="FOLDERS"
      />
    </div>
  );
}

