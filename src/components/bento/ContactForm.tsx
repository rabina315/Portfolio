"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { CheckCircle2 } from "lucide-react";
import { portfolioData } from "@/data/portfolioData";

interface ContactFormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
}

const INITIAL_FORM: ContactFormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  message: "",
};

export function ContactForm() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      form.firstName.trim().length === 0 ||
      form.email.trim().length === 0 ||
      form.message.trim().length === 0
    ) {
      setError("please fill in your first name, email, and message.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(form.email.trim())) {
      setError("please enter a valid email address.");
      return;
    }

    setError(null);
    const subject = `Portfolio message from ${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    const body = [
      `Name: ${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
      `Reply to: ${form.email.trim()}`,
      ...(form.phone.trim() ? [`Phone: ${form.phone.trim()}`] : []),
      "",
      form.message.trim(),
    ].join("\n");
    window.location.href = `mailto:${portfolioData.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setSubmitted(false);
    setError(null);
  };

  return (
    <SpotlightCard><motion.section
      id="contact"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass h-full flex flex-col justify-between rounded-3xl p-6 sm:p-7 space-y-6"
    >
      <div className="space-y-1">
        <span className="font-mono text-xs text-[#34d399]">• 04 · contact</span>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50">
          drop a message
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          have a role, system challenge, or chiya invite? let&apos;s connect.
        </p>
      </div>

      {submitted ? (
        <div className="my-auto py-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-[#34d399]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-zinc-50">
              email draft ready, {form.firstName}!
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto">
              your email app should open with your message addressed to Rabina. Review it and press send. If it did not open, email{" "}
              <span className="font-mono text-[#34d399]">{form.email}</span>{" "}
              shortly.
            </p>
          </div>
          <button
            type="button"
            onClick={resetForm}
            className="glass-tight cursor-pointer rounded-xl px-4 py-2 font-mono text-xs text-zinc-300 hover:border-[#34d399]/50 hover:text-[#34d399] transition-colors"
          >
            send another note
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between space-y-4"
          noValidate
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-xs text-zinc-400">
                  first name
                </span>
                <input
                  type="text"
                  required
                  value={form.firstName}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      firstName: event.target.value,
                    }))
                  }
                  placeholder="ada"
                  className="glass-tight w-full rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#34d399]/70 focus:outline-none transition-colors"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-xs text-zinc-400">
                  last name
                </span>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      lastName: event.target.value,
                    }))
                  }
                  placeholder="lovelace"
                  className="glass-tight w-full rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#34d399]/70 focus:outline-none transition-colors"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-xs text-zinc-400">email</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, email: event.target.value }))
                  }
                  placeholder="ada@analytical.engine"
                  className="glass-tight w-full rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#34d399]/70 focus:outline-none transition-colors"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-xs text-zinc-400">
                  phone · optional
                </span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, phone: event.target.value }))
                  }
                  placeholder="+977 98..."
                  className="glass-tight w-full rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#34d399]/70 focus:outline-none transition-colors"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="font-mono text-xs text-zinc-400">
                what&apos;s on your mind
              </span>
              <textarea
                rows={5}
                required
                value={form.message}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, message: event.target.value }))
                }
                placeholder="tell me about the system, role, or problem we should build together..."
                className="glass-tight w-full resize-none rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#34d399]/70 focus:outline-none transition-colors"
              />
            </label>

            {error !== null && (
              <p className="font-mono text-xs text-rose-400">{error}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="font-mono text-xs text-zinc-400">
              or just say hi at{" "}
              <a
                href={`mailto:${portfolioData.profile.email}`}
                className="text-[#34d399] underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-300 transition-colors"
              >
                {portfolioData.profile.email}
              </a>
            </p>

            <button
              type="submit"
              className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-[#34d399] px-5 py-2.5 text-sm font-semibold text-[#09090b] shadow-[0_0_24px_rgba(52,211,153,0.3)] transition-all hover:bg-emerald-300 hover:shadow-[0_0_32px_rgba(52,211,153,0.5)] active:scale-[0.98]"
            >
              send it <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      )}
    </motion.section></SpotlightCard>
  );
}
