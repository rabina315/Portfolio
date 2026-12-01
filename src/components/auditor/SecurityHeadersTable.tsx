"use client";

import { ShieldCheck, ShieldAlert, Cookie, Info } from "lucide-react";
import type { CookieAudit, SecurityHeaderAudit } from "@/core/auditor/types";

interface SecurityHeadersTableProps {
  readonly headers: readonly SecurityHeaderAudit[];
  readonly cookies: readonly CookieAudit[];
}

export function SecurityHeadersTable({ headers, cookies }: SecurityHeadersTableProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Security Headers Card */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-800/80 mb-3">
            <div className="p-1.5 rounded-lg bg-violet-500/10 border border-violet-500/30 text-violet-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-zinc-100">
                HTTP Security Headers
              </h3>
              <p className="text-[11px] font-mono text-zinc-400">
                Defends against XSS, clickjacking, and MIME sniffing
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {headers.map((h) => (
              <div
                key={h.headerName}
                className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono font-semibold text-zinc-200">
                    {h.headerName}
                  </span>
                  {h.status === "secure" ? (
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                      SECURE
                    </span>
                  ) : (
                    <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] text-rose-400">
                      MISSING / VULNERABLE
                    </span>
                  )}
                </div>
                <p className="text-zinc-400 text-[11px]">{h.recommendation}</p>
                {h.value && (
                  <div className="mt-2 rounded bg-[#09090b] p-1.5 font-mono text-[10px] text-zinc-300 truncate">
                    <code>{h.value}</code>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-800/60 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-zinc-400" />
          <span>Inspect via Chrome DevTools &gt; Network &gt; Headers</span>
        </div>
      </div>

      {/* Cookie Hygiene Card */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-800/80 mb-3">
            <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Cookie className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-zinc-100">
                Cookie Hygiene & Privacy (CHIPS)
              </h3>
              <p className="text-[11px] font-mono text-zinc-400">
                SameSite, Secure flags and third-party isolation
              </p>
            </div>
          </div>

          {cookies.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-6 text-center">
              <ShieldCheck className="w-8 h-8 text-emerald-400/80 mx-auto mb-2" />
              <p className="text-xs font-semibold text-zinc-200">
                No third-party or tracking cookies detected
              </p>
              <p className="text-[11px] font-mono text-zinc-500 mt-1">
                Zero tracking cookies ensures compliance with privacy regulations (GDPR/ePrivacy).
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cookies.map((c) => (
                <div
                  key={c.cookieName}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono font-semibold text-zinc-200">
                      {c.cookieName}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[10px] ${
                        c.riskLevel === "low"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {c.riskLevel.toUpperCase()} RISK
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-zinc-400 pt-1">
                    <div>
                      Secure:{" "}
                      <span className={c.hasSecure ? "text-emerald-400" : "text-rose-400"}>
                        {c.hasSecure ? "Yes" : "No"}
                      </span>
                    </div>
                    <div>
                      HttpOnly:{" "}
                      <span className={c.hasHttpOnly ? "text-emerald-400" : "text-amber-400"}>
                        {c.hasHttpOnly ? "Yes" : "No"}
                      </span>
                    </div>
                    <div>
                      SameSite:{" "}
                      <span className={c.sameSite !== "Missing" ? "text-emerald-400" : "text-rose-400"}>
                        {c.sameSite}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-800/60 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-zinc-400" />
          <span>Inspect in Chrome DevTools &gt; Application &gt; Cookies</span>
        </div>
      </div>
    </div>
  );
}
