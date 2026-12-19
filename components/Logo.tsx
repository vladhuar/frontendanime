import Link from "next/link";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-offset-4"
      aria-label="Animwhere — inicio"
    >
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-400 via-brand-600 to-grape-600 shadow-[0_10px_25px_-10px_rgba(255,122,69,0.8)] transition-transform duration-300 group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-[1px] text-white" aria-hidden="true">
          <path d="M8 5.6c0-1 1.1-1.6 2-1.1l9 5.5c.9.5.9 1.8 0 2.3l-9 5.5c-.9.5-2-.1-2-1.1V5.6Z" fill="currentColor" />
        </svg>
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 via-white/25 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      </span>
      {!compact && (
        <span className="font-display text-xl font-extrabold tracking-tight text-white sm:text-[1.35rem]">
          Anim<span className="text-gradient">where</span>
        </span>
      )}
    </Link>
  );
}
