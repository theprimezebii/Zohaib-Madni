"use client";

import { useState } from "react";
import { Cpu, Database, Shield, Lock, Terminal, Server } from "lucide-react";

interface ArchNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  role: string;
  stack: string[];
  detail: string;
  links: string[];
}

const NODES: ArchNode[] = [
  {
    id: "guardloop",
    label: "GUARDLOOP",
    sub: "MAPTA Agent",
    x: 110,
    y: 70,
    role: "AI Red Team Engine",
    stack: ["Python", "MAPTA", "React/Vite"],
    detail: "Multi-Agent Planning, Technical, and Retrieval Architecture orchestrating automated vulnerability assessments.",
    links: ["chromadb", "mitre"],
  },
  {
    id: "chromadb",
    label: "CHROMADB",
    sub: "Vector RAG",
    x: 310,
    y: 70,
    role: "Semantic Retrieval",
    stack: ["ChromaDB", "Embeddings", "RAG"],
    detail: "Indexes structured attack playbooks and CVE context so planning agents retrieve grounded remediation and test steps.",
    links: ["guardloop", "mitre", "ollama"],
  },
  {
    id: "mitre",
    label: "MITRE ATT&CK",
    sub: "Playbooks",
    x: 510,
    y: 70,
    role: "Threat Framework",
    stack: ["Tactics", "Techniques", "Governance"],
    detail: "Maps discovered exposures and agent actions directly to ATT&CK tactics for auditable security reporting.",
    links: ["guardloop", "chromadb"],
  },
  {
    id: "ezo",
    label: "EZO-PLATFORM",
    sub: "Host Console",
    x: 110,
    y: 190,
    role: "Control Plane",
    stack: ["Voice/Text", "Telemetry", "Web UI"],
    detail: "Personal command and telemetry interface providing remote monitoring, system metrics, and mobile control.",
    links: ["tailscale", "ollama"],
  },
  {
    id: "tailscale",
    label: "TAILSCALE",
    sub: "Mesh VPN",
    x: 310,
    y: 190,
    role: "Encrypted Transport",
    stack: ["WireGuard", "HTTPS", "Zero-Trust"],
    detail: "Connects laptop, Ubuntu server VM, and mobile client over an encrypted peer-to-peer mesh with zero exposed ports.",
    links: ["ezo", "ollama"],
  },
  {
    id: "ollama",
    label: "OLLAMA LLM",
    sub: "Local Inference",
    x: 510,
    y: 190,
    role: "Offline Fallback",
    stack: ["qwen2.5:3b", "Local GPU/CPU"],
    detail: "Runs local models offline whenever cloud API rate limits or free token quotas are exhausted.",
    links: ["chromadb", "ezo", "tailscale"],
  },
];

const EDGES: [string, string][] = [
  ["guardloop", "chromadb"],
  ["chromadb", "mitre"],
  ["guardloop", "mitre"],
  ["ezo", "tailscale"],
  ["tailscale", "ollama"],
  ["chromadb", "ollama"],
];

export function SystemArchMap() {
  const [activeId, setActiveId] = useState<string>("guardloop");
  const activeNode = NODES.find((n) => n.id === activeId) ?? NODES[0];

  const getNode = (id: string) => NODES.find((n) => n.id === id)!;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="border-2 border-[#0f172a] dark:border-slate-700 bg-[#0f172a] p-3 lg:col-span-8">
        <div className="mb-2 flex items-center justify-between border-b border-slate-700 pb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <span>SYS-TOPOLOGY // INTERACTIVE SCHEMATIC</span>
          <span className="text-[var(--zolf-accent)]">CLICK NODE TO INSPECT</span>
        </div>
        <svg viewBox="0 0 620 260" className="h-auto w-full" role="img" aria-label="Interactive system architecture map">
          <defs>
            <pattern id="arch-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="620" height="260" fill="url(#arch-grid)" />

          {EDGES.map(([fromId, toId]) => {
            const a = getNode(fromId);
            const b = getNode(toId);
            const isHighlighted = activeId === fromId || activeId === toId;
            return (
              <line
                key={`${fromId}-${toId}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={isHighlighted ? "var(--zolf-accent)" : "#334155"}
                strokeWidth={isHighlighted ? 2.2 : 1.3}
                strokeDasharray={isHighlighted ? "none" : "4 4"}
              />
            );
          })}

          {NODES.map((node) => {
            const isActive = node.id === activeId;
            const isLinked = activeNode.links.includes(node.id);
            return (
              <g
                key={node.id}
                onClick={() => setActiveId(node.id)}
                onMouseEnter={() => setActiveId(node.id)}
                className="cursor-pointer"
              >
                <rect
                  x={node.x - 68}
                  y={node.y - 26}
                  width="136"
                  height="52"
                  fill={isActive ? "var(--zolf-accent)" : "#0b1120"}
                  stroke={isActive ? "#ffffff" : isLinked ? "var(--zolf-accent)" : "#475569"}
                  strokeWidth={isActive ? 2 : 1.4}
                />
                <text
                  x={node.x}
                  y={node.y - 4}
                  textAnchor="middle"
                  fill={isActive ? "#ffffff" : "#f8fafc"}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + 13}
                  textAnchor="middle"
                  fill={isActive ? "#ffe4d6" : "#94a3b8"}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="bp-card flex flex-col justify-between p-6 lg:col-span-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
              NODE SPEC
            </span>
            {activeNode.id === "guardloop" && <Shield className="h-4 w-4 text-[var(--zolf-accent)]" />}
            {activeNode.id === "chromadb" && <Database className="h-4 w-4 text-[var(--zolf-accent)]" />}
            {activeNode.id === "mitre" && <Shield className="h-4 w-4 text-[var(--zolf-accent)]" />}
            {activeNode.id === "ezo" && <Terminal className="h-4 w-4 text-[var(--zolf-accent)]" />}
            {activeNode.id === "tailscale" && <Lock className="h-4 w-4 text-[var(--zolf-accent)]" />}
            {activeNode.id === "ollama" && <Cpu className="h-4 w-4 text-[var(--zolf-accent)]" />}
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight text-[#0f172a] dark:text-slate-100">
              {activeNode.label}
            </h3>
            <p className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {activeNode.role}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {activeNode.detail}
          </p>
        </div>

        <div className="mt-6 space-y-2 border-t border-slate-200 dark:border-slate-700 pt-4">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Server className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
            Components
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeNode.stack.map((item) => (
              <span
                key={item}
                className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0f172a] dark:text-slate-100"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
