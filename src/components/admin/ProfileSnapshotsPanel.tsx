"use client";

import { useCallback, useEffect, useState } from "react";
import { Camera, RotateCcw, Trash2, Loader2 } from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";

interface SnapshotItem {
  _id: string;
  name: string;
  createdAt: string;
}

export function ProfileSnapshotsPanel({ onRestored }: { onRestored?: () => void }) {
  const { toast, confirm } = useAdminUI();
  const [snapshots, setSnapshots] = useState<SnapshotItem[]>([]);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);

  const loadSnapshots = useCallback(async () => {
    const res = await fetch("/api/profile/snapshots", { cache: "no-store" });
    if (res.ok) {
      setSnapshots(await res.json());
    }
  }, []);

  useEffect(() => {
    loadSnapshots();
  }, [loadSnapshots]);

  async function createSnapshot() {
    setBusy(true);
    try {
      const res = await fetch("/api/profile/snapshots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: label.trim() || undefined }),
      });
      if (!res.ok) throw new Error("Failed");
      setLabel("");
      await loadSnapshots();
      toast("Snapshot saved.", "success");
    } catch {
      toast("Could not save snapshot.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function restoreSnapshot(snap: SnapshotItem) {
    const ok = await confirm({
      title: `Restore "${snap.name}"?`,
      description:
        "This overwrites your current live profile, Header links, and Footer channels with this snapshot.",
      confirmLabel: "Restore Snapshot",
      danger: false,
    });
    if (!ok) return;

    setBusy(true);
    try {
      const res = await fetch(`/api/profile/snapshots/${snap._id}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed");
      toast(`Restored "${snap.name}".`, "success");
      onRestored?.();
    } catch {
      toast("Failed to restore snapshot.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function deleteSnapshot(snap: SnapshotItem) {
    const ok = await confirm({
      title: `Delete "${snap.name}"?`,
      description: "This snapshot will be permanently removed from MongoDB.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    const res = await fetch(`/api/profile/snapshots/${snap._id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadSnapshots();
      toast("Snapshot deleted.", "info");
    } else {
      toast("Could not delete snapshot.", "error");
    }
  }

  return (
    <div className="space-y-4 border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h2 className="font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
            Profile Snapshots (Rollback)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Save named restore points before changing links, bio, or hero copy.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Snapshot label (e.g. Before nav redesign)"
          className="min-w-[220px] flex-1 border-2 border-[#0f172a] bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-[#ff4d00] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
        />
        <button
          type="button"
          disabled={busy}
          onClick={createSnapshot}
          className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-4 py-2 font-mono text-[10px] font-black uppercase tracking-widest text-white transition hover:border-[#ff4d00] hover:bg-[#ff4d00] disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
          Save Snapshot
        </button>
      </div>

      {snapshots.length === 0 ? (
        <p className="font-mono text-[11px] text-slate-400">No snapshots saved yet.</p>
      ) : (
        <div className="divide-y divide-slate-200 border-2 border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {snapshots.map((snap) => (
            <div
              key={snap._id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
            >
              <div>
                <p className="font-mono text-xs font-bold text-[#0f172a] dark:text-white">
                  {snap.name}
                </p>
                <p className="font-mono text-[10px] text-slate-500">
                  {new Date(snap.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => restoreSnapshot(snap)}
                  className="inline-flex items-center gap-1 border-2 border-[#0f172a] bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-600 dark:bg-[#0b1120] dark:text-slate-200"
                >
                  <RotateCcw className="h-3 w-3" />
                  Restore
                </button>
                <button
                  type="button"
                  onClick={() => deleteSnapshot(snap)}
                  className="inline-flex items-center gap-1 border-2 border-red-600 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-red-600 transition hover:bg-red-600 hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
