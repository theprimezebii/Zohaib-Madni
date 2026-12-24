export const SITE_CONFIG = {
  name: "ZOLF // NEXUS",
  title: "ZOLF // NEXUS â€” Zohaib Madni",
  description:
    "Offensive security tooling, SOC workflows, MAPTA agents, and full-stack Next.js systems.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  author: "Zohaib Madni",
  handle: "ZOLF",
  nav: [
    { label: "Overview", href: "/" },
    { label: "About", href: "/about" },
    { label: "Projects", href: "/projects" },
    { label: "Briefings", href: "/blog" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ],
  navLinks: [
    { label: "Overview", href: "/" },
    { label: "About", href: "/about" },
    { label: "Projects", href: "/projects" },
    { label: "Briefings", href: "/blog" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ],
  socials: {
    github: "https://github.com/theprimezebii",
    linkedin: "https://www.linkedin.com/in/zohaib-sec",
    tryhackme: "https://tryhackme.com/p/z0lf",
    htb: "https://profile.hackthebox.com/profile/019c5d50-87bd-73ed-9dd1-f65d52c10ea5",
    pingmynetwork: "https://pingmynetwork.com/profile/Z0lf",
  },
};

export const PUBLIC_NAV = [
  { code: "00", label: "Overview", href: "/" },
  { code: "01", label: "About Dossier", href: "/about" },
  { code: "02", label: "Projects", href: "/projects" },
  { code: "03", label: "Briefings", href: "/blog" },
  { code: "04", label: "Gallery", href: "/gallery" },
  { code: "05", label: "Contact", href: "/contact" },
];

export const ADMIN_NAV = [
  { label: "Overview", href: "/admin" },
  { label: "Profile", href: "/admin/profile" },
  { label: "Experience", href: "/admin/experience" },
  { label: "Certifications", href: "/admin/certifications" },
  { label: "Skills", href: "/admin/skills" },
  { label: "Projects", href: "/admin/projects" },
  { label: "Blogs", href: "/admin/blogs" },
  { label: "Gallery", href: "/admin/gallery" },
  { label: "Messages", href: "/admin/messages" },
];

export const SOCIAL_CHANNELS = [
  {
    code: "CH-01",
    label: "GitHub",
    sub: "@theprimezebii",
    href: "https://github.com/theprimezebii",
  },
  {
    code: "CH-02",
    label: "LinkedIn",
    sub: "in/zohaib-sec",
    href: "https://www.linkedin.com/in/zohaib-sec",
  },
  {
    code: "CH-03",
    label: "TryHackMe",
    sub: "p/z0lf",
    href: "https://tryhackme.com/p/z0lf",
  },
  {
    code: "CH-04",
    label: "Hack The Box",
    sub: "Zolf Profile",
    href: "https://profile.hackthebox.com/profile/019c5d50-87bd-73ed-9dd1-f65d52c10ea5",
  },
  {
    code: "CH-05",
    label: "PingMyNetwork",
    sub: "@Z0lf",
    href: "https://pingmynetwork.com/profile/Z0lf",
  },
];


