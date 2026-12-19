export const inputClass =
  "w-full rounded-xl border border-white/10 bg-ink-900/90 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 transition focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/10";

export const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50";

export const cardClass = "surface rounded-2xl p-4 sm:p-5";

export const tabClass = (active: boolean) =>
  `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
    active
      ? "bg-brand-500/15 text-brand-200"
      : "text-white/55 hover:bg-white/[0.05] hover:text-white"
  }`;
