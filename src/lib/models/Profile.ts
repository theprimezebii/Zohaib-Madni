import mongoose, { Schema, Model } from "mongoose";

export interface ISocialChannel {
  code: string;
  label: string;
  sub: string;
  href: string;
}

export interface INavLink {
  code: string;
  label: string;
  href: string;
}

export interface IUnitCard {
  code: string;
  tag: string;
  title: string;
  description: string;
  skills: string[];
}

export interface IProfile {
  key: string;
  fullName: string;
  brandTitle: string;
  handle: string;
  headline: string;
  subheadline: string;
  bio: string;
  location: string;
  email: string;
  availability: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  githubUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  resumeUrl: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  unitCards: IUnitCard[];
  socialChannels?: ISocialChannel[];
  navLinks?: INavLink[];
  snowConfig?: {
    enabled: boolean;
    count: number;
    speed: number;
    caps: boolean;
  };
  cyberConfig?: {
    enabled: boolean;
    count: number;
    speed: number;
  };
  embersConfig?: {
    enabled: boolean;
    count: number;
    speed: number;
  };
  flavorTheme?: "original" | "snow" | "cyber" | "embers" | "emerald" | "cad" | "eid-fitr" | "eid-adha" | "scanline" | "pcb" | "glass" | "forge";
  flavorSchedule?: {
    enabled: boolean;
    flavor: "snow" | "cyber" | "embers" | "eid-fitr" | "eid-adha" | "scanline" | "pcb" | "glass" | "forge";
    startDate: string;
    endDate: string;
  };
}

const SocialChannelSchema = new Schema<ISocialChannel>(
  {
    code: { type: String, default: "CH-01" },
    label: { type: String, default: "" },
    sub: { type: String, default: "" },
    href: { type: String, default: "" },
  },
  { _id: false }
);

const NavLinkSchema = new Schema<INavLink>(
  {
    code: { type: String, default: "00" },
    label: { type: String, default: "" },
    href: { type: String, default: "/" },
  },
  { _id: false }
);

const UnitCardSchema = new Schema<IUnitCard>(
  {
    code: { type: String, default: "UNIT // 01" },
    tag: { type: String, default: "SEC" },
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    skills: { type: [String], default: [] },
  },
  { _id: false }
);

const DEFAULT_UNITS: IUnitCard[] = [
  {
    code: "UNIT // 01",
    tag: "SEC",
    title: "Red Teaming & SOC Ops",
    description:
      "Reconnaissance, packet analysis, vulnerability assessments, and MITRE ATT&CK aligned defense.",
    skills: ["Nmap", "Burp", "Wireshark"],
  },
  {
    code: "UNIT // 02",
    tag: "AI / RAG",
    title: "MAPTA Agents & Local LLMs",
    description:
      "Multi-agent planning pipelines backed by ChromaDB vector playbooks and offline Ollama inference.",
    skills: ["MAPTA", "ChromaDB", "Ollama"],
  },
  {
    code: "UNIT // 03",
    tag: "FULL-STACK",
    title: "Next.js, Python & MongoDB",
    description:
      "Production web platforms, FastAPI telemetry consoles, and fast SEO-first architectures.",
    skills: ["Next.js", "FastAPI", "MongoDB"],
  },
];

const ProfileSchema = new Schema<IProfile>(
  {
    key: { type: String, default: "primary", unique: true },
    fullName: { type: String, required: true },
    brandTitle: { type: String, required: true },
    handle: { type: String, default: "theprimezebii" },
    headline: { type: String, required: true },
    subheadline: { type: String, default: "" },
    bio: { type: String, default: "" },
    location: { type: String, default: "Rawalpindi, Pakistan" },
    email: { type: String, required: true },
    availability: { type: String, default: "Open to Cybersecurity & Full-Stack Roles" },
    ctaPrimaryLabel: { type: String, default: "Explore Work" },
    ctaPrimaryHref: { type: String, default: "/projects" },
    ctaSecondaryLabel: { type: String, default: "Dossier / Resume" },
    ctaSecondaryHref: { type: String, default: "/about" },
    githubUrl: { type: String, default: "" },
    linkedinUrl: { type: String, default: "" },
    twitterUrl: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },
    seoTitle: { type: String, default: "ZOLF // NEXUS — Portfolio" },
    seoDescription: { type: String, default: "" },
    seoKeywords: { type: [String], default: [] },
    unitCards: { type: [UnitCardSchema], default: DEFAULT_UNITS },
    socialChannels: { type: [SocialChannelSchema], default: [] },
    navLinks: { type: [NavLinkSchema], default: [] },
    snowConfig: {
      enabled: { type: Boolean, default: true },
      count: { type: Number, default: 55 },
      speed: { type: Number, default: 1 },
      caps: { type: Boolean, default: true },
    },
    cyberConfig: {
      enabled: { type: Boolean, default: false },
      count: { type: Number, default: 32 },
      speed: { type: Number, default: 1 },
    },
    embersConfig: {
      enabled: { type: Boolean, default: false },
      count: { type: Number, default: 42 },
      speed: { type: Number, default: 1 },
    },
    flavorTheme: { type: String, enum: ["original", "snow", "cyber", "embers", "emerald", "cad", "eid-fitr", "eid-adha", "scanline", "pcb", "glass", "forge"], default: "original" },
    flavorSchedule: {
      enabled: { type: Boolean, default: false },
      flavor: { type: String, enum: ["snow", "cyber", "embers", "eid-fitr", "eid-adha", "scanline", "pcb", "glass", "forge"], default: "snow" },
      startDate: { type: String, default: "" },
      endDate: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export const Profile: Model<IProfile> =
  mongoose.models.Profile || mongoose.model<IProfile>("Profile", ProfileSchema);





