import { isHttpUrl } from "@/lib/format";

interface Props {
  name: string;
  logo?: string | null;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: "h-9 w-9 rounded-lg text-sm",
  md: "h-12 w-12 rounded-xl text-base",
  lg: "h-16 w-16 rounded-2xl text-xl",
};

function paletteFor(name: string): string {
  const palettes = [
    "from-orange-500/80 to-rose-600/80",
    "from-violet-500/80 to-indigo-600/80",
    "from-sky-500/80 to-blue-600/80",
    "from-emerald-500/80 to-teal-600/80",
    "from-amber-500/80 to-orange-600/80",
    "from-fuchsia-500/80 to-purple-600/80",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return palettes[hash % palettes.length];
}

/**
 * Algunos logos pueden venir de TMDB (si está habilitado) o AniList; cualquier
 * otra URL (o un logo ausente) cae a un monograma con el color de la plataforma.
 */
export default function PlatformLogo({ name, logo, size = "md" }: Props) {
  const remoteImage =
    isHttpUrl(logo) && (logo!.includes("image.tmdb.org") || logo!.includes("anilist.co"));

  if (remoteImage) {
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-white/[0.06] ${SIZES[size]}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo!}
          alt={`Logo de ${name}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-white/10 bg-gradient-to-br font-display font-extrabold text-white ${paletteFor(name)} ${SIZES[size]}`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
