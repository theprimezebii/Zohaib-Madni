import { renderOgCard } from "@/lib/og/renderOgCard";

export const runtime = "nodejs";
export const alt = "Zohaib Madni — ZOLF // NEXUS";
export const size = {
  width: 2400,
  height: 1260,
};
export const contentType = "image/png";

export default async function Image() {
  return renderOgCard({
    tag: "SECURITY PORTFOLIO",
    title: "Zohaib Madni",
    subtitle: "Offensive Security · SOC Workflows · GuardLoop (MAPTA) · CTF Write-ups",
  });
}