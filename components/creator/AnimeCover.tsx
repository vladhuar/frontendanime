import { cn, isDisplayableImageUrl } from "@/lib/format";

interface AnimeCoverProps {
  src?: string | null;
  title: string;
  alt?: string;
  className?: string;
}

/**
 * Portada de anime para el creador. Usa la URL original de AniList (con
 * referrerPolicy="no-referrer") y cae a la inicial del título si falta.
 */
export default function AnimeCover({ src, title, alt = "", className }: AnimeCoverProps) {
  const url = isDisplayableImageUrl(src) ? (src as string) : undefined;
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        draggable={false}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-full w-full place-items-center bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 font-display text-lg font-extrabold text-white/25",
        className,
      )}
    >
      {title.slice(0, 1).toUpperCase()}
    </span>
  );
}
