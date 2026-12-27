import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/blog/day-24-the-queue-at-reception-pingmynetwork", destination: "/blog/writeups/pingmynetwork/advent-of-networking-2026/day-24-the-queue-at-reception-pingmynetwork", permanent: true },
      { source: "/blog/sq1-the-unwinnable-game", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq1-the-unwinnable-game", permanent: true },
      { source: "/blog/sq2-box-office", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq2-box-office", permanent: true },
      { source: "/blog/sq3-doctors-orders", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq3-doctors-orders", permanent: true },
      { source: "/blog/sq4-hand-me-down", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq4-hand-me-down", permanent: true },
      { source: "/blog/sq5-silent-night", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq5-silent-night", permanent: true },
      { source: "/blog/sq6-the-matryoshka", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq6-the-matryoshka", permanent: true },
      { source: "/blog/sq7-peak-404-summit-not-found", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq7-peak-404-summit-not-found", permanent: true },
      { source: "/blog/sq8-the-stream", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq8-the-stream", permanent: true },
      { source: "/blog/sq9-dashing-through-the-can-mas", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq9-dashing-through-the-can-mas", permanent: true },
      { source: "/blog/sq10-scaling-of-mt-ransummit", destination: "/blog/writeups/tryhackme/advent-of-cyber-2026/side-quests/sq10-scaling-of-mt-ransummit", permanent: true },
    ];
  },

  allowedDevOrigins: ["100.124.153.76"],
  cacheComponents: false,
};

export default nextConfig;