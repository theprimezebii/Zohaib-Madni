"use client";

import { useEffect, useState } from "react";
import { Award, Printer, ShieldCheck, X } from "lucide-react";

const STORAGE_KEY = "zolf_nexus_cert_claimed_v1";
const DISMISSED_KEY = "zolf_nexus_cert_dismissed_v1";

export function VisitorCertificate() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [serial, setSerial] = useState("ZN-PENDING-26");
  const [issuedOn, setIssuedOn] = useState("2026");
  const [step, setStep] = useState<"FORM" | "PREVIEW">("FORM");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);

    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.name) setName(parsed.name);
        if (parsed?.role) setRole(parsed.role);
        if (parsed?.serial) setSerial(parsed.serial);
        if (parsed?.issuedOn) setIssuedOn(parsed.issuedOn);
        setStep("PREVIEW");
      } catch {
        // ignore corrupt storage
      }
      return;
    }

    // If user previously clicked Skip, don't auto-pop again
    if (window.localStorage.getItem(DISMISSED_KEY) === "1") {
      return;
    }

    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    window.localStorage.setItem(DISMISSED_KEY, "1");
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
        body: JSON.stringify({ name: cleanName, role: role.trim(), email: cleanEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not issue credential. Please try again.");
        return;
      }

      const cert = data.certificate;
      setName(cert.name);
      setRole(cert.role);
      setSerial(cert.serial);
      setIssuedOn(cert.issuedOn);

      // Email is intentionally NOT stored in localStorage or rendered on the certificate
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cert));
      window.localStorage.removeItem(DISMISSED_KEY);

      if (data.alreadyIssued) {
        setNotice("A credential was already issued for this email â€” restored your original record.");
      }
      setStep("PREVIEW");
    } catch {
      setError("Network error while verifying credential.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrint = () => {
    const el = document.getElementById("zolf-printable-cert");
    if (!el) return;

    const win = window.open("", "_blank", "width=1100,height=780");
    if (!win) {
      window.print();
      return;
    }

    win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ZOLF // NEXUS â€” Credential ${serial}</title>
  <style>
    @page { size: landscape; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      background: #ffffff;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .cert-sheet {
      width: 100%;
      max-width: 980px;
      border: 4px solid #0f172a;
      background: #ffffff;
      padding: 40px 48px;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 540px;
    }
    .corner { position: absolute; width: 22px; height: 22px; border-color: var(--zolf-accent); border-style: solid; }
    .tl { top: 12px; left: 12px; border-width: 3px 0 0 3px; }
    .tr { top: 12px; right: 12px; border-width: 3px 3px 0 0; }
    .bl { bottom: 12px; left: 12px; border-width: 0 0 3px 3px; }
    .br { bottom: 12px; right: 12px; border-width: 0 3px 3px 0; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 16px; }
    .brand { color: var(--zolf-accent); font-size: 13px; font-weight: 800; letter-spacing: 0.25em; }
    .subtitle { color: #0f172a; font-size: 12px; font-weight: 900; letter-spacing: 0.1em; margin-top: 4px; text-transform: uppercase; }
    .serial-wrap { text-align: right; font-size: 11px; color: #64748b; font-weight: 700; }
    .serial-val { color: #0f172a; font-size: 13px; margin-top: 2px; }
    .body { text-align: center; padding: 36px 0; }
    .intro { font-size: 12px; font-weight: 700; letter-spacing: 0.22em; color: #64748b; text-transform: uppercase; }
    .name { font-family: system-ui, -apple-system, sans-serif; font-size: 46px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: -0.02em; margin-top: 10px; }
    .role { display: inline-block; background: #0f172a; color: var(--zolf-accent); font-size: 12px; font-weight: 800; letter-spacing: 0.18em; padding: 5px 14px; margin-top: 12px; text-transform: uppercase; }
    .desc { font-family: system-ui, -apple-system, sans-serif; font-size: 14px; color: #334155; max-width: 540px; margin: 22px auto 0; line-height: 1.6; }
    .footer { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: end; border-top: 2px solid #0f172a; padding-top: 20px; }
    .meta-label { font-size: 10px; color: #94a3b8; font-weight: 700; letter-spacing: 0.12em; }
    .meta-val { font-size: 13px; color: #0f172a; font-weight: 800; margin-top: 3px; text-transform: uppercase; }
    .meta-sub { font-size: 10px; color: #64748b; margin-top: 3px; }
    .stamp-wrap { display: flex; justify-content: center; }
    .sig-wrap { text-align: right; }
    .sig-line { border-top: 1.5px solid #0f172a; padding-top: 6px; margin-top: 4px; display: inline-block; min-width: 190px; }
  </style>
</head>
<body>
  <div class="cert-sheet">
    <span class="corner tl"></span><span class="corner tr"></span>
    <span class="corner bl"></span><span class="corner br"></span>
    <div class="header">
      <div>
        <div class="brand">ZOLF // NEXUS</div>
        <div class="subtitle">First-Contact Access Credential</div>
      </div>
      <div class="serial-wrap">
        <div>SERIAL</div>
        <div class="serial-val">${serial}</div>
      </div>
    </div>
    <div class="body">
      <div class="intro">This certifies that</div>
      <div class="name">${name || "Guest Operator"}</div>
      <div class="role">${role || "Guest Operator"}</div>
      <p class="desc">has established verified first contact with the ZOLF // NEXUS offensive security &amp; full-stack engineering portfolio system.</p>
    </div>
    <div class="footer">
      <div>
        <div class="meta-label">ISSUED ON</div>
        <div class="meta-val">${issuedOn}</div>
        <div class="meta-sub">RWP // 33.6Â°N</div>
      </div>
      <div class="stamp-wrap">
        <svg viewBox="0 0 120 120" width="104" height="104" style="transform: rotate(-12deg);">
          <defs>
            <path id="stTop" d="M 18,60 A 42,42 0 1,1 102,60" />
            <path id="stBot" d="M 102,60 A 42,42 0 1,1 18,60" />
          </defs>
          <circle cx="60" cy="60" r="54" fill="#fff7ed" fill-opacity="0.45" stroke="var(--zolf-accent)" stroke-width="3.5" />
          <circle cx="60" cy="60" r="47" fill="none" stroke="var(--zolf-accent)" stroke-width="1.2" stroke-dasharray="3 2" />
          <circle cx="60" cy="60" r="31" fill="none" stroke="var(--zolf-accent)" stroke-width="1.5" />
          <text fill="var(--zolf-accent)" font-size="8.2" font-weight="800" letter-spacing="2.4" font-family="monospace">
            <textPath href="#stTop" startOffset="50%" text-anchor="middle">â€¢ VERIFIED CREDENTIAL â€¢</textPath>
          </text>
          <text fill="var(--zolf-accent)" font-size="8" font-weight="800" letter-spacing="2.2" font-family="monospace">
            <textPath href="#stBot" startOffset="50%" text-anchor="middle">â€¢ ZOLF // NEXUS 2026 â€¢</textPath>
          </text>
          <text x="60" y="58" text-anchor="middle" fill="#0f172a" font-size="14" font-weight="900" letter-spacing="1.8" font-family="monospace">ZOLF</text>
          <line x1="38" y1="63" x2="82" y2="63" stroke="var(--zolf-accent)" stroke-width="1.2" />
          <text x="60" y="73" text-anchor="middle" fill="var(--zolf-accent)" font-size="6.5" font-weight="700" letter-spacing="1.6" font-family="monospace">OFFICIAL SEAL</text>
        </svg>
      </div>
      <div class="sig-wrap">
        <svg viewBox="0 0 240 64" width="175" height="46" fill="none">
          <path d="M12 18 C22 10, 44 8, 52 12 C56 14, 34 30, 18 44 C14 48, 22 49, 44 43" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M44 43 C50 32, 56 31, 56 38 C56 44, 48 45, 52 37 C56 29, 64 14, 65 13 C66 12, 60 35, 62 42 C63 45, 68 35, 73 34 C76 34, 75 42, 79 42 C84 42, 87 34, 91 34 C93 34, 92 42, 96 42 C100 42, 105 34, 109 34 C112 34, 111 41, 114 42 C117 43, 121 37, 123 34 C124 32, 122 42, 126 42 C131 42, 136 19, 138 15 C139 13, 132 38, 135 42 C138 45, 145 35, 147 37 C148 39, 144 43, 148 42" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="123" cy="27" r="1.4" fill="#0f172a" />
          <path d="M158 44 C162 24, 168 14, 170 15 C172 17, 171 34, 173 35 C175 36, 182 18, 184 18 C186 18, 185 38, 189 40 C193 42, 198 34, 202 35 C205 36, 204 41, 209 40 C214 39, 222 33, 229 32" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M16 53 C68 48, 152 46, 226 44" stroke="var(--zolf-accent)" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <div class="sig-line">
          <div class="meta-val">Zohaib Madni</div>
          <div class="meta-sub">Authorized Issuer // ZOLF</div>
        </div>
      </div>
    </div>
  </div>
  <script>
    window.onload = () => {
      setTimeout(() => { window.print(); }, 200);
    };
  <\/script>
</body>
</html>`);
    win.document.close();
  };

  if (!mounted) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="print:hidden fixed bottom-5 left-5 z-40 flex items-center gap-2 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] shadow-[4px_4px_0_#0f172a] transition hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:shadow-[4px_4px_0_var(--zolf-accent)]"
      >
        <Award className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
        {step === "PREVIEW" ? "My Credential" : "Claim Credential"}
      </button>

      {open && (
        <div className="print:static print:bg-white print:p-0 fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0f172a]/80 p-3 backdrop-blur-sm sm:p-4">
          <div className="print:max-w-none print:border-0 print:shadow-none relative w-full max-w-2xl border-2 border-[#0f172a] bg-white shadow-[10px_10px_0_var(--zolf-accent)]">
            <div className="print:hidden flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-5 py-3 text-white">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest">
                <ShieldCheck className="h-4 w-4 text-[var(--zolf-accent)]" />
                <span>ZOLF // NEXUS â€” First-Contact Credential</span>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close certificate modal"
                className="p-1 text-slate-400 transition hover:text-[var(--zolf-accent)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {step === "FORM" ? (
              <form onSubmit={handleGenerate} className="print:hidden space-y-5 p-6 sm:p-8">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--zolf-accent)]">
                    CLEARANCE GRANTED // FIRST VISIT
                  </p>
                  <h2 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a]">
                    Claim Your Verified Visitor Credential
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Enter your details to generate a printable PDF certificate issued in your name. Your email is used strictly for duplicate prevention and is never printed on the certificate.
                  </p>
                </div>

                {error && (
                  <p className="border-2 border-red-500 bg-red-50 px-3 py-2 font-mono text-[11px] font-bold text-red-600">
                    {error}
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={48}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Mercer"
                      className="w-full border-2 border-[#0f172a] bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-[#0f172a] outline-none transition focus:border-[var(--zolf-accent)] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a]">
                      Role / Organization (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={48}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Security Analyst / Recruiter"
                      className="w-full border-2 border-[#0f172a] bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-[#0f172a] outline-none transition focus:border-[var(--zolf-accent)] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a]">
                    Email / Gmail * <span className="font-normal text-slate-400">(hidden on certificate)</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full border-2 border-[#0f172a] bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-[#0f172a] outline-none transition focus:border-[var(--zolf-accent)] focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    1 CREDENTIAL / EMAIL
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="border-2 border-slate-300 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600 transition hover:border-[#0f172a] hover:text-[#0f172a]"
                    >
                      Skip
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="border-2 border-[#0f172a] bg-[var(--zolf-accent)] px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-[#0f172a] disabled:opacity-60"
                    >
                      {submitting ? "Verifying..." : "Generate Certificate â†’"}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="p-6 sm:p-8 print:p-0">
                {notice && (
                  <p className="print:hidden mb-4 border-2 border-[var(--zolf-accent)] bg-[var(--zolf-accent-soft)] px-3 py-2 font-mono text-[10px] font-bold text-[#0f172a]">
                    {notice}
                  </p>
                )}

                <div
                  id="zolf-printable-cert"
                  className="relative overflow-hidden border-4 border-[#0f172a] bg-white p-6 sm:p-10"
                >
                  {/* Corner blueprint brackets */}
                  <span className="absolute left-2.5 top-2.5 h-5 w-5 border-l-2 border-t-2 border-[var(--zolf-accent)] sm:left-3 sm:top-3" />
                  <span className="absolute right-2.5 top-2.5 h-5 w-5 border-r-2 border-t-2 border-[var(--zolf-accent)] sm:right-3 sm:top-3" />
                  <span className="absolute bottom-2.5 left-2.5 h-5 w-5 border-b-2 border-l-2 border-[var(--zolf-accent)] sm:bottom-3 sm:left-3" />
                  <span className="absolute bottom-2.5 right-2.5 h-5 w-5 border-b-2 border-r-2 border-[var(--zolf-accent)] sm:bottom-3 sm:right-3" />

                  {/* Header */}
                  <div className="flex flex-col gap-2 border-b-2 border-[#0f172a] pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[var(--zolf-accent)] sm:text-[11px]">
                        ZOLF // NEXUS
                      </p>
                      <p className="mt-0.5 text-sm font-black uppercase tracking-wider text-[#0f172a] sm:text-xs">
                        First-Contact Access Credential
                      </p>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-500 sm:text-right sm:text-[11px]">
                      <span className="mr-1.5 text-slate-400 sm:mr-0 sm:block">SERIAL</span>
                      <span className="text-[#0f172a]">{serial}</span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="py-7 text-center sm:py-9">
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-slate-500 sm:text-[11px]">
                      This certifies that
                    </p>
                    <h3 className="mt-2.5 text-3xl font-black uppercase leading-tight tracking-tight text-[#0f172a] sm:text-4xl">
                      {name || "Guest Operator"}
                    </h3>
                    <p className="mt-3 inline-block border border-[#0f172a] bg-[#0f172a] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[var(--zolf-accent)] sm:text-[11px]">
                      {role || "Guest Operator"}
                    </p>
                    <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-slate-700 sm:text-xs">
                      has established verified first contact with the ZOLF // NEXUS offensive security &amp; full-stack engineering portfolio system.
                    </p>
                  </div>

                  {/* Footer: stacked neatly on phone, 3-column on tablet/desktop & print */}
                  <div className="grid grid-cols-1 items-center gap-6 border-t-2 border-[#0f172a] pt-5 font-mono text-xs sm:grid-cols-3 sm:items-end sm:gap-4 sm:text-[11px]">
                    {/* Left: Issue Date */}
                    <div className="text-center sm:text-left">
                      <p className="text-slate-400">ISSUED ON</p>
                      <p className="mt-0.5 text-sm font-bold uppercase text-[#0f172a] sm:text-xs">
                        {issuedOn}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-500">RWP // 33.6Â°N</p>
                    </div>

                    {/* Center: Authentic Double-Ring Ink Stamp SVG */}
                    <div className="flex justify-center">
                      <svg
                        viewBox="0 0 120 120"
                        className="h-24 w-24 -rotate-12 opacity-90 sm:h-24 sm:w-24"
                        aria-hidden="true"
                      >
                        <defs>
                          <path
                            id="zolfStampTop"
                            d="M 18,60 A 42,42 0 1,1 102,60"
                          />
                          <path
                            id="zolfStampBottom"
                            d="M 102,60 A 42,42 0 1,1 18,60"
                          />
                        </defs>
                        {/* Outer & inner ink rings */}
                        <circle
                          cx="60"
                          cy="60"
                          r="54"
                          fill="#fff7ed"
                          fillOpacity="0.45"
                          stroke="var(--zolf-accent)"
                          strokeWidth="3.5"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="47"
                          fill="none"
                          stroke="var(--zolf-accent)"
                          strokeWidth="1.2"
                          strokeDasharray="3 2"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="31"
                          fill="none"
                          stroke="var(--zolf-accent)"
                          strokeWidth="1.5"
                        />
                        {/* Curved seal text */}
                        <text
                          fill="var(--zolf-accent)"
                          fontSize="8.2"
                          fontWeight="800"
                          letterSpacing="2.4"
                          fontFamily="monospace"
                        >
                          <textPath href="#zolfStampTop" startOffset="50%" textAnchor="middle">
                            â€¢ VERIFIED CREDENTIAL â€¢
                          </textPath>
                        </text>
                        <text
                          fill="var(--zolf-accent)"
                          fontSize="8"
                          fontWeight="800"
                          letterSpacing="2.2"
                          fontFamily="monospace"
                        >
                          <textPath href="#zolfStampBottom" startOffset="50%" textAnchor="middle">
                            â€¢ ZOLF // NEXUS 2026 â€¢
                          </textPath>
                        </text>
                        {/* Center monogram */}
                        <text
                          x="60"
                          y="58"
                          textAnchor="middle"
                          fill="#0f172a"
                          fontSize="14"
                          fontWeight="900"
                          letterSpacing="1.8"
                          fontFamily="monospace"
                        >
                          ZOLF
                        </text>
                        <line x1="38" y1="63" x2="82" y2="63" stroke="var(--zolf-accent)" strokeWidth="1.2" />
                        <text
                          x="60"
                          y="73"
                          textAnchor="middle"
                          fill="var(--zolf-accent)"
                          fontSize="6.5"
                          fontWeight="700"
                          letterSpacing="1.6"
                          fontFamily="monospace"
                        >
                          OFFICIAL SEAL
                        </text>
                      </svg>
                    </div>

                    {/* Right: Consistent Authorized Signature */}
                    <div className="text-center sm:text-right">
                      <svg
                        viewBox="0 0 240 64"
                        className="mx-auto mb-1 h-12 w-44 text-[#0f172a] sm:ml-auto sm:mr-0"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 18 C22 10, 44 8, 52 12 C56 14, 34 30, 18 44 C14 48, 22 49, 44 43"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M44 43 C50 32, 56 31, 56 38 C56 44, 48 45, 52 37 C56 29, 64 14, 65 13 C66 12, 60 35, 62 42 C63 45, 68 35, 73 34 C76 34, 75 42, 79 42 C84 42, 87 34, 91 34 C93 34, 92 42, 96 42 C100 42, 105 34, 109 34 C112 34, 111 41, 114 42 C117 43, 121 37, 123 34 C124 32, 122 42, 126 42 C131 42, 136 19, 138 15 C139 13, 132 38, 135 42 C138 45, 145 35, 147 37 C148 39, 144 43, 148 42"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="123" cy="27" r="1.4" fill="currentColor" />
                        <path
                          d="M158 44 C162 24, 168 14, 170 15 C172 17, 171 34, 173 35 C175 36, 182 18, 184 18 C186 18, 185 38, 189 40 C193 42, 198 34, 202 35 C205 36, 204 41, 209 40 C214 39, 222 33, 229 32"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M16 53 C68 48, 152 46, 226 44"
                          stroke="var(--zolf-accent)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="border-t border-[#0f172a] pt-1">
                        <p className="text-sm font-bold uppercase text-[#0f172a] sm:text-xs">
                          Zohaib Madni
                        </p>
                        <p className="text-[9px] uppercase tracking-widest text-slate-500">
                          Authorized Issuer // ZOLF
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="print:hidden mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="flex items-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white transition hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print / Save PDF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
