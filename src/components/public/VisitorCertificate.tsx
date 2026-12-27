"use client";

import { useEffect, useState } from "react";
import { Award, Download, Printer, ShieldCheck, X } from "lucide-react";

type FlavorCardConfig = {
  id: string;
  triggerLabel: string;
  badgeText: string;
  modalTitle: string;
  cardSubtitle: string;
  cardTitle: string;
  message: string;
  bgPrimary: string;
  bgSecondary: string;
  accent: string;
  border: string;
  textPrimary: string;
  textMuted: string;
};

type SavedCardRecord = {
  name: string;
  role?: string;
  serial: string;
  issuedOn: string;
  season: string;
  year: number;
};

const MASTER_CLAIMED_KEY = "zolf_nexus_cert_claimed_master_v2";
const MASTER_DISMISSED_KEY = "zolf_nexus_cert_dismissed_master_v2";

const FLAVOR_CARDS: Record<string, FlavorCardConfig> = {
  "eid-fitr": {
    id: "eid-fitr",
    triggerLabel: "Claim Eid Gift Card",
    badgeText: "EID-UL-FITR MUBARAK",
    modalTitle: "Claim Eid-ul-Fitr Card",
    cardSubtitle: "EID-UL-FITR EDITION",
    cardTitle: "Eid Mubarak",
    message: "May your days be filled with peace, barakah, and warm gatherings.",
    bgPrimary: "#062119",
    bgSecondary: "#04140f",
    accent: "#eab308",
    border: "#eab308",
    textPrimary: "#f8fafc",
    textMuted: "#a7f3d0",
  },
  "eid-adha": {
    id: "eid-adha",
    triggerLabel: "Claim Eid Gift Card",
    badgeText: "EID-UL-ADHA MUBARAK",
    modalTitle: "Claim Eid-ul-Adha Card",
    cardSubtitle: "EID-UL-ADHA EDITION",
    cardTitle: "Eid Mubarak",
    message: "Gratitude, generosity, and blessings to you and yours.",
    bgPrimary: "#1c140d",
    bgSecondary: "#0f0a06",
    accent: "#d97706",
    border: "#d97706",
    textPrimary: "#fffbeb",
    textMuted: "#fcd34d",
  },
  snow: {
    id: "snow",
    triggerLabel: "Claim Winter Pass",
    badgeText: "WINTER EDITION",
    modalTitle: "Claim Winter Card",
    cardSubtitle: "WINTER SEASON",
    cardTitle: "Winter Dispatch",
    message: "Quiet nights, steady builds, and fresh momentum ahead.",
    bgPrimary: "#0b192c",
    bgSecondary: "#060e1a",
    accent: "#38bdf8",
    border: "#7dd3fc",
    textPrimary: "#f0f9ff",
    textMuted: "#bae6fd",
  },
  cyber: {
    id: "cyber",
    triggerLabel: "Claim Access Badge",
    badgeText: "CYBER // LIVE",
    modalTitle: "Claim Cyber Card",
    cardSubtitle: "NIGHT SHIFT",
    cardTitle: "Signal Logged",
    message: "Packet traced. Stay sharp in the lab.",
    bgPrimary: "#04150b",
    bgSecondary: "#020a05",
    accent: "#00ff66",
    border: "#00ff66",
    textPrimary: "#ecfdf5",
    textMuted: "#6ee7b7",
  },
  embers: {
    id: "embers",
    triggerLabel: "Claim Launch Pass",
    badgeText: "LAUNCH // DROP",
    modalTitle: "Claim Launch Card",
    cardSubtitle: "RELEASE WINDOW",
    cardTitle: "Launch Note",
    message: "Shipped hot — thanks for catching the drop.",
    bgPrimary: "#1c0e07",
    bgSecondary: "#0d0603",
    accent: "#f97316",
    border: "#fb923c",
    textPrimary: "#fff7ed",
    textMuted: "#fdba74",
  },
  forge: {
    id: "forge",
    triggerLabel: "Claim Forge Pass",
    badgeText: "FORGE // HEAT",
    modalTitle: "Claim Forge Card",
    cardSubtitle: "STEEL EDITION",
    cardTitle: "Tempered Mark",
    message: "Forged under pressure; built to hold.",
    bgPrimary: "#140c0a",
    bgSecondary: "#090504",
    accent: "#ff4d00",
    border: "#ff4d00",
    textPrimary: "#fff7ed",
    textMuted: "#fdba74",
  },
  scanline: {
    id: "scanline",
    triggerLabel: "Claim HUD Pass",
    badgeText: "HUD // SYNC",
    modalTitle: "Claim HUD Card",
    cardSubtitle: "SCANLINE FEED",
    cardTitle: "Frame Locked",
    message: "Signal clean, noise filtered.",
    bgPrimary: "#05131f",
    bgSecondary: "#020a12",
    accent: "#00d4ff",
    border: "#00d4ff",
    textPrimary: "#ecfeff",
    textMuted: "#67e8f9",
  },
  pcb: {
    id: "pcb",
    triggerLabel: "Claim PCB Pass",
    badgeText: "PCB // TRACE",
    modalTitle: "Claim PCB Card",
    cardSubtitle: "BOARD REVISION",
    cardTitle: "Route Verified",
    message: "Clean continuity from pad to ground.",
    bgPrimary: "#051914",
    bgSecondary: "#020c09",
    accent: "#10b981",
    border: "#00d4ff",
    textPrimary: "#ecfdf5",
    textMuted: "#6ee7b7",
  },
  glass: {
    id: "glass",
    triggerLabel: "Claim Prism Pass",
    badgeText: "PRISM // GLASS",
    modalTitle: "Claim Prism Card",
    cardSubtitle: "OPTICAL STUDY",
    cardTitle: "Refracted Note",
    message: "Light bends; clarity stays.",
    bgPrimary: "#0b1426",
    bgSecondary: "#060a14",
    accent: "#38bdf8",
    border: "#a78bfa",
    textPrimary: "#f8fafc",
    textMuted: "#cbd5e1",
  },
  cad: {
    id: "cad",
    triggerLabel: "Claim CAD Pass",
    badgeText: "CAD // GRID",
    modalTitle: "Claim CAD Card",
    cardSubtitle: "DRAFT SHEET",
    cardTitle: "Spec Stamp",
    message: "Aligned to grid, ready for review.",
    bgPrimary: "#081933",
    bgSecondary: "#040d1b",
    accent: "#3b82f6",
    border: "#60a5fa",
    textPrimary: "#eff6ff",
    textMuted: "#93c5fd",
  },
};

const DEFAULT_CARD: FlavorCardConfig = {
  id: "default",
  triggerLabel: "Claim Keepsake",
  badgeText: "SEASONAL NOTE",
  modalTitle: "Claim Seasonal Card",
  cardSubtitle: "OPEN EDITION",
  cardTitle: "Guest Card",
  message: "Good to have you stop by — here is a keepsake for the run.",
  bgPrimary: "#0b1120",
  bgSecondary: "#05080f",
  accent: "#ff4d00",
  border: "#ff4d00",
  textPrimary: "#f8fafc",
  textMuted: "#cbd5e1",
};

function formatSeasonDate(now = new Date()): string {
  return now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function drawSnowflakeCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha = 0.45
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(-radius * 0.25, -radius * 0.78);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(radius * 0.25, -radius * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLanternCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  scale: number,
  accent: string
) {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);

  // Warm ambient aura
  const glow = ctx.createRadialGradient(0, 92, 6, 0, 92, 95);
  glow.addColorStop(0, "rgba(251, 191, 36, 0.55)");
  glow.addColorStop(0.55, "rgba(217, 119, 6, 0.18)");
  glow.addColorStop(1, "rgba(217, 119, 6, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 92, 95, 0, Math.PI * 2);
  ctx.fill();

  // Suspension chain & ring
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -96, 8, 0, Math.PI * 2);
  ctx.moveTo(0, -88);
  ctx.lineTo(0, -28);
  ctx.stroke();

  // Crown cap
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-22, -22);
  ctx.lineTo(0, -40);
  ctx.lineTo(22, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-32, -24, 64, 8);

  // Lantern body (fanoos silhouette)
  ctx.beginPath();
  ctx.moveTo(-30, -16);
  ctx.quadraticCurveTo(-56, 36, -34, 96);
  ctx.lineTo(34, 96);
  ctx.quadraticCurveTo(56, 36, 30, -16);
  ctx.closePath();
  ctx.fillStyle = "rgba(254, 243, 199, 0.12)";
  ctx.fill();
  ctx.stroke();

  // Inner ribs & lattice
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 96);
  ctx.moveTo(-36, 40);
  ctx.lineTo(36, 40);
  ctx.ellipse(0, 40, 20, 52, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Candle core
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.ellipse(0, 48, 9, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base & tassel
  ctx.fillStyle = accent;
  ctx.fillRect(-26, 96, 52, 8);
  ctx.beginPath();
  ctx.moveTo(-16, 104);
  ctx.lineTo(0, 122);
  ctx.lineTo(16, 104);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 122);
  ctx.lineTo(0, 152);
  ctx.stroke();

  ctx.restore();
}

function drawCardMotifCanvas(ctx: CanvasRenderingContext2D, cfg: FlavorCardConfig) {
  ctx.save();
  ctx.strokeStyle = cfg.accent;
  ctx.fillStyle = cfg.accent;

  if (cfg.id === "eid-adha") {
    drawLanternCanvas(ctx, 185, 145, 1.05, cfg.accent);
    drawLanternCanvas(ctx, 1215, 145, 1.05, cfg.accent);
    drawLanternCanvas(ctx, 295, 125, 0.62, cfg.border);
    drawLanternCanvas(ctx, 1105, 125, 0.62, cfg.border);
  } else if (cfg.id === "eid-fitr") {
    const moonGlow = ctx.createRadialGradient(1185, 175, 12, 1185, 175, 130);
    moonGlow.addColorStop(0, "rgba(234, 179, 8, 0.35)");
    moonGlow.addColorStop(1, "rgba(234, 179, 8, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(1185, 175, 130, 0, Math.PI * 2);
    ctx.fill();

    // Crescent
    ctx.fillStyle = cfg.accent;
    ctx.beginPath();
    ctx.arc(1185, 175, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cfg.bgPrimary;
    ctx.beginPath();
    ctx.arc(1210, 160, 50, 0, Math.PI * 2);
    ctx.fill();

    // Filigree stars
    ctx.fillStyle = cfg.accent;
    for (const [sx, sy, sr] of [
      [205, 155, 14],
      [270, 210, 7],
      [1085, 135, 9],
      [1265, 245, 6],
    ]) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
      ctx.lineTo(sx + sr, sy);
      ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
      ctx.lineTo(sx, sy + sr);
      ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
      ctx.lineTo(sx - sr, sy);
      ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
      ctx.closePath();
      ctx.fill();
    }
  } else if (cfg.id === "snow") {
    const frost = ctx.createLinearGradient(0, 62, 0, 260);
    frost.addColorStop(0, "rgba(186, 230, 253, 0.22)");
    frost.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.fillStyle = frost;
    ctx.fillRect(62, 62, 1276, 198);

    drawSnowflakeCanvas(ctx, 180, 170, 42, 0.55);
    drawSnowflakeCanvas(ctx, 1220, 170, 42, 0.55);
    drawSnowflakeCanvas(ctx, 240, 725, 26, 0.35);
    drawSnowflakeCanvas(ctx, 1160, 725, 26, 0.35);
  } else if (cfg.id === "cyber") {
    ctx.font = "bold 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    const cols = [125, 175, 1225, 1275];
    const glyphs = ["0x7F", "A4", "9C", "E1", "FF", "19", "B0", "5D"];
    cols.forEach((x, idx) => {
      for (let r = 0; r < 10; r++) {
        ctx.globalAlpha = Math.max(0.08, 0.55 - r * 0.05);
        ctx.fillText(glyphs[(r + idx * 2) % glyphs.length], x, 130 + r * 34);
      }
    });
  } else if (cfg.id === "embers" || cfg.id === "forge") {
    const heat = ctx.createLinearGradient(0, 560, 0, 860);
    heat.addColorStop(0, "rgba(255, 77, 0, 0)");
    heat.addColorStop(1, "rgba(255, 77, 0, 0.34)");
    ctx.fillStyle = heat;
    ctx.fillRect(62, 560, 1276, 300);

    const sparks: Array<[number, number, number, number]> = [
      [210, 760, 5, 0.7], [260, 690, 3.5, 0.5], [330, 790, 4, 0.6],
      [1190, 750, 5, 0.7], [1135, 680, 3, 0.5], [1070, 785, 4.5, 0.6],
    ];
    for (const [sx, sy, sr, sa] of sparks) {
      ctx.globalAlpha = sa;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.id === "scanline") {
    ctx.globalAlpha = 0.14;
    for (let y = 70; y < 830; y += 8) {
      ctx.fillRect(68, y, 1264, 2);
    }
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 4;
    const len = 46;
    for (const [cx, cy, dx, dy] of [
      [90, 90, 1, 1],
      [1310, 90, -1, 1],
      [90, 810, 1, -1],
      [1310, 810, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * len, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * len);
      ctx.stroke();
    }
  } else if (cfg.id === "pcb") {
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(85, 160); ctx.lineTo(225, 160); ctx.lineTo(275, 210); ctx.lineTo(350, 210);
    ctx.moveTo(1315, 740); ctx.lineTo(1175, 740); ctx.lineTo(1125, 690); ctx.lineTo(1050, 690);
    ctx.stroke();
    for (const [px, py] of [[350, 210], [1050, 690], [85, 160], [1315, 740]]) {
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.id === "glass") {
    ctx.save();
    ctx.globalAlpha = 0.16;
    const ribbon = ctx.createLinearGradient(120, 90, 1280, 810);
    ribbon.addColorStop(0, cfg.accent);
    ribbon.addColorStop(0.5, "#ffffff");
    ribbon.addColorStop(1, cfg.border);
    ctx.fillStyle = ribbon;
    ctx.beginPath();
    ctx.moveTo(120, 810);
    ctx.lineTo(440, 90);
    ctx.lineTo(590, 90);
    ctx.lineTo(270, 810);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (cfg.id === "cad") {
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.55;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(105, 105, 1190, 690);
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(700, 72); ctx.lineTo(700, 112);
    ctx.moveTo(700, 788); ctx.lineTo(700, 828);
    ctx.stroke();
  }

  ctx.restore();
}

function CardMotifOverlay({ flavor, accent }: { flavor: string; accent: string }) {
  if (flavor === "eid-adha") {
    return (
      <svg
        viewBox="0 0 600 130"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full opacity-95"
      >
        <defs>
          <radialGradient id="lanternGlowL" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
            <stop offset="60%" stopColor="#d97706" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform="translate(82,0)">
          <circle cx="0" cy="68" r="46" fill="url(#lanternGlowL)" />
          <line x1="0" y1="0" x2="0" y2="24" stroke={accent} strokeWidth="2" />
          <polygon points="-14,24 14,24 22,38 0,28 -22,38" fill={accent} />
          <path d="M-18,38 Q-34,68 -20,98 L20,98 Q34,68 18,38 Z" fill="rgba(254,243,199,0.14)" stroke={accent} strokeWidth="2" />
          <line x1="0" y1="38" x2="0" y2="98" stroke={accent} strokeWidth="1.2" />
          <ellipse cx="0" cy="70" rx="5" ry="10" fill="#fef08a" />
          <polygon points="-12,98 0,112 12,98" fill={accent} />
        </g>
        <g transform="translate(518,0)">
          <circle cx="0" cy="68" r="46" fill="url(#lanternGlowL)" />
          <line x1="0" y1="0" x2="0" y2="24" stroke={accent} strokeWidth="2" />
          <polygon points="-14,24 14,24 22,38 0,28 -22,38" fill={accent} />
          <path d="M-18,38 Q-34,68 -20,98 L20,98 Q34,68 18,38 Z" fill="rgba(254,243,199,0.14)" stroke={accent} strokeWidth="2" />
          <line x1="0" y1="38" x2="0" y2="98" stroke={accent} strokeWidth="1.2" />
          <ellipse cx="0" cy="70" rx="5" ry="10" fill="#fef08a" />
          <polygon points="-12,98 0,112 12,98" fill={accent} />
        </g>
      </svg>
    );
  }
  if (flavor === "eid-fitr") {
    return (
      <svg
        viewBox="0 0 600 120"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 w-full opacity-90"
      >
        <path
          d="M530,24 A28,28 0 1,0 554,66 A22,22 0 1,1 530,24 Z"
          fill={accent}
        />
        <polygon points="75,28 79,40 92,44 79,48 75,60 71,48 58,44 71,40" fill={accent} opacity="0.85" />
        <circle cx="112" cy="66" r="2.5" fill={accent} opacity="0.7" />
        <circle cx="496" cy="78" r="2.5" fill={accent} opacity="0.7" />
      </svg>
    );
  }
  if (flavor === "scanline") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 border border-cyan-400/35"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(0,212,255,0.06) 0px, rgba(0,212,255,0.06) 1px, transparent 1px, transparent 4px)",
        }}
      />
    );
  }
  if (flavor === "pcb" || flavor === "cad") {
    return (
      <svg
        viewBox="0 0 600 320"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <path
          d="M16,44 H88 L112,68 H160 M584,276 H512 L488,252 H440"
          fill="none"
          stroke={accent}
          strokeWidth="2"
        />
        <circle cx="160" cy="68" r="4" fill={accent} />
        <circle cx="440" cy="252" r="4" fill={accent} />
      </svg>
    );
  }
  if (flavor === "glass") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background:
            "linear-gradient(115deg, transparent 22%, rgba(255,255,255,0.55) 36%, transparent 48%)",
        }}
      />
    );
  }
  if (flavor === "forge" || flavor === "embers") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(255,77,0,0.45), transparent 72%)",
        }}
      />
    );
  }
  return null;
}
function renderCardToCanvas(
  cfg: FlavorCardConfig,
  name: string,
  role: string,
  serial: string,
  issuedOn: string
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 1400, 900);
  grad.addColorStop(0, cfg.bgPrimary);
  grad.addColorStop(1, cfg.bgSecondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1400, 900);

  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1400; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 900);
    ctx.stroke();
  }
  for (let y = 0; y <= 900; y += 50) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1400, y);
    ctx.stroke();
  }

  ctx.strokeStyle = cfg.border;
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, 1316, 816);

  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(62, 62, 1276, 776);
  drawCardMotifCanvas(ctx, cfg);

  ctx.textAlign = "center";
  ctx.font = "bold 19px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = cfg.accent;
  ctx.fillText(cfg.cardSubtitle, 700, 210);

  ctx.font = "bold 64px Georgia, serif";
  ctx.fillStyle = cfg.textPrimary;
  ctx.fillText(cfg.cardTitle, 700, 305);

  ctx.strokeStyle = cfg.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(490, 365);
  ctx.lineTo(910, 365);
  ctx.stroke();

  ctx.font = "18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = cfg.textMuted;
  ctx.fillText("PRESENTED TO", 700, 425);

  const displayName = name.trim() || "Valued Visitor";
  const fontSize = displayName.length > 24 ? 52 : displayName.length > 18 ? 60 : 72;
  ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(displayName, 700, 515);

  if (role.trim()) {
    ctx.font = "600 24px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = cfg.accent;
    ctx.fillText(role.trim().toUpperCase(), 700, 565);
  }

  ctx.font = "24px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = cfg.textMuted;
  ctx.fillText(cfg.message, 700, 645);

  // Two-column footer only (no extra center brand stamp)
  ctx.textAlign = "left";
  ctx.font = "bold 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = cfg.textMuted;
  ctx.fillText(`SERIAL: ${serial}`, 115, 765);

  ctx.textAlign = "right";
  ctx.fillStyle = cfg.textMuted;
  ctx.fillText(`ISSUED: ${issuedOn}`, 1285, 765);

  return canvas;
}

export function VisitorCertificate() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [flavor, setFlavor] = useState<string>("none");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [serial, setSerial] = useState("ZN-PENDING-26");
  const [issuedOn, setIssuedOn] = useState(() => formatSeasonDate());
  const [step, setStep] = useState<"FORM" | "PREVIEW">("FORM");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentDateLabel = formatSeasonDate(now);

  const cardConfig = FLAVOR_CARDS[flavor] ?? DEFAULT_CARD;
  const seasonYearKey = `${cardConfig.id}:${currentYear}`;
  const claimedKey = `zolf_nexus_cert_claimed_${seasonYearKey}`;
  const dismissedKey = `zolf_nexus_cert_dismissed_${seasonYearKey}`;

  useEffect(() => {
    setMounted(true);
    const readFlavor = () => {
      const attr = document.documentElement.getAttribute("data-flavor") || "none";
      setFlavor(attr);
    };
    readFlavor();

    const observer = new MutationObserver(readFlavor);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-flavor"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // 1. Check if already claimed for this exact season & year
    const exactSaved = window.localStorage.getItem(claimedKey);
    if (exactSaved) {
      try {
        const parsed = JSON.parse(exactSaved) as SavedCardRecord;
        if (parsed?.name) setName(parsed.name);
        if (parsed?.role) setRole(parsed.role || "");
        if (parsed?.serial) setSerial(parsed.serial);
        setIssuedOn(parsed?.issuedOn || currentDateLabel);
        setStep("PREVIEW");
      } catch {
        // ignore corrupt storage
      }
      return;
    }

    // 2. Check master claim from an earlier season or prior year
    const masterSaved = window.localStorage.getItem(MASTER_CLAIMED_KEY);
    if (masterSaved) {
      try {
        const parsed = JSON.parse(masterSaved) as SavedCardRecord;
        if (parsed?.name) setName(parsed.name);
        if (parsed?.role) setRole(parsed.role || "");
        if (parsed?.serial) setSerial(parsed.serial);

        const isNewYearOrSeason =
          parsed.year !== currentYear || parsed.season !== cardConfig.id;
        const syncedDate = isNewYearOrSeason
          ? currentDateLabel
          : parsed.issuedOn || currentDateLabel;

        const syncedRecord: SavedCardRecord = {
          name: parsed.name,
          role: parsed.role || "",
          serial: parsed.serial,
          season: cardConfig.id,
          year: currentYear,
          issuedOn: syncedDate,
        };

        setIssuedOn(syncedDate);
        window.localStorage.setItem(claimedKey, JSON.stringify(syncedRecord));
        window.localStorage.setItem(MASTER_CLAIMED_KEY, JSON.stringify(syncedRecord));
        setStep("PREVIEW");
        setNotice(
          parsed.year !== currentYear
            ? `Updated for ${currentYear} ${cardConfig.cardTitle}.`
            : `Updated to match the active ${cardConfig.cardTitle} season.`
        );
      } catch {
        // ignore corrupt storage
      }
      return;
    }

    // 3. Anti-spam for dismissed modal in same season/year or same year master dismiss
    setStep("FORM");
    const masterDismissedYear = window.localStorage.getItem(MASTER_DISMISSED_KEY);
    if (
      window.localStorage.getItem(dismissedKey) === "1" ||
      masterDismissedYear === String(currentYear)
    ) {
      return;
    }

    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, [mounted, claimedKey, dismissedKey, cardConfig.id, cardConfig.cardTitle, currentYear, currentDateLabel]);

  const handleDismiss = () => {
    window.localStorage.setItem(dismissedKey, "1");
    window.localStorage.setItem(MASTER_DISMISSED_KEY, String(currentYear));
    setOpen(false);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanEmail) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          role: role.trim(),
          email: cleanEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not issue card. Please try again.");
        return;
      }

      const cert = data.certificate;
      const record: SavedCardRecord = {
        name: cert.name,
        role: cert.role || "",
        serial: cert.serial,
        season: cardConfig.id,
        year: currentYear,
        issuedOn: currentDateLabel,
      };

      setName(record.name);
      setRole(record.role || "");
      setSerial(record.serial);
      setIssuedOn(record.issuedOn);

      // Email is intentionally NOT stored in localStorage or rendered on the card
      window.localStorage.setItem(claimedKey, JSON.stringify(record));
      window.localStorage.setItem(MASTER_CLAIMED_KEY, JSON.stringify(record));
      window.localStorage.removeItem(dismissedKey);
      window.localStorage.removeItem(MASTER_DISMISSED_KEY);

      if (data.alreadyIssued) {
        setNotice("Already issued for this email — showing your saved card.");
      }
      setStep("PREVIEW");
    } catch {
      setError("Network error while issuing card. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPNG = () => {
    const canvas = renderCardToCanvas(cardConfig, name, role, serial, issuedOn);
    const link = document.createElement("a");
    link.download = `zolf-nexus-${cardConfig.id}-${currentYear}-${serial}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handlePrintPDF = () => {
    const canvas = renderCardToCanvas(cardConfig, name, role, serial, issuedOn);
    const dataUrl = canvas.toDataURL("image/png");
    const win = window.open("", "_blank", "width=1000,height=700");
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${cardConfig.cardTitle} - ${name}</title>
          <style>
            @page { size: landscape; margin: 0; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; background: #000; height: 100vh; }
            img { max-width: 100%; max-height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print();" />
        </body>
      </html>
    `);
    win.document.close();
  };

  if (!mounted) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 left-5 z-40 flex items-center gap-2 border-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider shadow-lg transition hover:-translate-y-0.5 print:hidden"
          style={{
            backgroundColor: cardConfig.bgPrimary,
            borderColor: cardConfig.accent,
            color: cardConfig.textPrimary,
          }}
        >
          <Award className="h-3.5 w-3.5" style={{ color: cardConfig.accent }} />
          {step === "PREVIEW" ? `View ${cardConfig.cardTitle}` : cardConfig.triggerLabel}
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm print:bg-white print:p-0">
          <div
            className="relative w-full max-w-2xl border-2 p-6 shadow-2xl"
            style={{
              backgroundColor: cardConfig.bgPrimary,
              borderColor: cardConfig.accent,
              color: cardConfig.textPrimary,
            }}
          >
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close"
              className="absolute right-4 top-4 border p-1.5 transition hover:opacity-80 print:hidden"
              style={{ borderColor: cardConfig.accent, color: cardConfig.textPrimary }}
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className="mb-4 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{ color: cardConfig.accent }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {cardConfig.badgeText}
            </div>

            {step === "FORM" ? (
              <>
                <h2 className="mb-1 text-xl font-bold">{cardConfig.modalTitle}</h2>
                <p className="mb-5 text-xs" style={{ color: cardConfig.textMuted }}>
                  Enter your name and email to generate your personalized downloadable card (PNG / PDF). One claim per season per year on this device.
                </p>

                <form onSubmit={handleGenerate} className="space-y-3">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase" style={{ color: cardConfig.textMuted }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full border-2 bg-black/30 px-3 py-2 text-sm text-white outline-none"
                      style={{ borderColor: cardConfig.border }}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase" style={{ color: cardConfig.textMuted }}>
                      Role / Title (Optional)
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Recruiter, Developer, Friend"
                      className="w-full border-2 bg-black/30 px-3 py-2 text-sm text-white outline-none"
                      style={{ borderColor: "rgba(255,255,255,0.2)" }}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase" style={{ color: cardConfig.textMuted }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full border-2 bg-black/30 px-3 py-2 text-sm text-white outline-none"
                      style={{ borderColor: cardConfig.border }}
                    />
                  </div>

                  {error && (
                    <p className="border border-red-500/60 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="font-mono text-[11px] font-bold uppercase underline-offset-4 hover:underline"
                      style={{ color: cardConfig.textMuted }}
                    >
                      Skip for now
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="border-2 px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black transition hover:opacity-90 disabled:opacity-50"
                      style={{
                        backgroundColor: cardConfig.accent,
                        borderColor: cardConfig.accent,
                      }}
                    >
                      {submitting ? "Generating..." : cardConfig.triggerLabel}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                {notice && (
                  <p className="mb-3 border px-3 py-2 font-mono text-[11px]" style={{ borderColor: cardConfig.accent, color: cardConfig.textMuted }}>
                    {notice}
                  </p>
                )}

                <div
                  className="mb-5 border-2 p-6 text-center"
                  style={{
                    background: `linear-gradient(135deg, ${cardConfig.bgPrimary}, ${cardConfig.bgSecondary})`,
                    borderColor: cardConfig.border,
                  }}
                >
                  <CardMotifOverlay flavor={cardConfig.id} accent={cardConfig.accent} />
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: cardConfig.accent }}>
                    {cardConfig.cardSubtitle}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-bold text-white">
                    {cardConfig.cardTitle}
                  </h3>
                  <div className="mx-auto my-3 h-0.5 w-24" style={{ backgroundColor: cardConfig.accent }} />
                  <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: cardConfig.textMuted }}>
                    Presented to
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white">{name}</p>
                  {role && (
                    <p className="mt-1 font-mono text-[11px] font-bold uppercase" style={{ color: cardConfig.accent }}>
                      {role}
                    </p>
                  )}
                  <p className="mx-auto mt-3 max-w-md text-xs" style={{ color: cardConfig.textMuted }}>
                    {cardConfig.message}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3 font-mono text-[10px]" style={{ color: cardConfig.textMuted }}>
                    <span>SERIAL: {serial}</span>
                    <span>ISSUED: {issuedOn}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 print:hidden">
                  <button
                    type="button"
                    onClick={handlePrintPDF}
                    className="flex items-center gap-2 border-2 px-4 py-2 font-mono text-xs font-bold uppercase transition hover:opacity-85"
                    style={{ borderColor: cardConfig.accent, color: cardConfig.textPrimary }}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Save / Print PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPNG}
                    className="flex items-center gap-2 border-2 px-4 py-2 font-mono text-xs font-bold uppercase text-black transition hover:opacity-90"
                    style={{
                      backgroundColor: cardConfig.accent,
                      borderColor: cardConfig.accent,
                    }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PNG
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}