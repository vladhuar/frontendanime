"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon, ShareIcon } from "@/components/icons";
import { cn } from "@/lib/format";

interface ShareButtonsProps {
  /** URL absoluta que se comparte (canonical de la página). */
  url: string;
  /** Título para vistas previas y Reddit. */
  title: string;
  /** Texto descriptivo que acompaña al enlace (sin URL). */
  text: string;
  /** Hashtags opcionales separados por espacio. */
  hashtags?: string;
  className?: string;
}

type CopyTarget = "link" | "caption" | null;

function iconProps() {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "h-4 w-4 shrink-0",
  };
}

function WhatsAppIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z" />
      <path d="M9.2 8.4c.3-.1.7 0 .9.4l.7 1.5c.1.3.1.6-.1.8l-.5.6c.5 1 1.3 1.8 2.3 2.3l.6-.5c.2-.2.5-.2.8-.1l1.5.7c.4.2.5.6.4.9-.3 1-1.2 1.6-2.2 1.5-4-.5-7.2-3.7-7.7-7.7-.1-1 .5-1.9 1.5-2.2Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M14 8h2.5V5H14a4 4 0 0 0-4 4v2H8v3h2v7h3v-7h2.4l.6-3H13V9a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function XBrandIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M4 4h4.5l11.5 16h-4.5L4 4Z" />
      <path d="M19.5 4 5 20" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M21 4 3 11l6 2.5L18 7l-6.5 8.5L12 20l3-5 5-1.5L21 4Z" />
    </svg>
  );
}

function RedditIcon() {
  return (
    <svg {...iconProps()}>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 6.5c0-1.6.9-2.6 2.6-2.6" />
      <circle cx="16" cy="4.2" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="9.3" cy="13.2" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.7" cy="13.2" r="1" fill="currentColor" stroke="none" />
      <path d="M9.5 16.3c1.5 1 3.5 1 5 0" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M14 4v10.5a4 4 0 1 1-3.5-4" />
      <path d="M14 4c.6 2.4 2.4 4 5 4.2" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg {...iconProps()}>
      <rect x="8" y="8" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </svg>
  );
}

const chipBase =
  "inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition active:scale-[0.98]";

/**
 * Botones para compartir una página en redes (SEO/social).
 * WhatsApp, Facebook, X, Telegram y Reddit usan enlaces oficiales de
 * compartir; TikTok no permite publicar desde la web, así que copia el pie de
 * foto con enlace y hashtags para pegarlo al publicar la imagen descargada.
 */
export default function ShareButtons({
  url,
  title,
  text,
  hashtags,
  className,
}: ShareButtonsProps) {
  const [copied, setCopied] = useState<CopyTarget>(null);
  const [error, setError] = useState<string | null>(null);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const caption = [text.trim(), hashtags?.trim()].filter(Boolean).join(" ");
  const messageWithLink = `${caption} ${url}`.trim();

  const targets = [
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(messageWithLink)}`,
      icon: <WhatsAppIcon />,
      className:
        "border-[#25D366]/25 bg-[#25D366]/10 text-[#8bf0b8] hover:border-[#25D366]/60 hover:bg-[#25D366]/15",
    },
    {
      id: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      icon: <FacebookIcon />,
      className:
        "border-[#1877F2]/30 bg-[#1877F2]/10 text-[#9bc4ff] hover:border-[#1877F2]/60 hover:bg-[#1877F2]/15",
    },
    {
      id: "x",
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(url)}`,
      icon: <XBrandIcon />,
      className:
        "border-white/15 bg-white/[0.05] text-white/80 hover:border-white/35 hover:bg-white/10",
    },
    {
      id: "telegram",
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(caption)}`,
      icon: <TelegramIcon />,
      className:
        "border-[#229ED9]/30 bg-[#229ED9]/10 text-[#93dcff] hover:border-[#229ED9]/60 hover:bg-[#229ED9]/15",
    },
    {
      id: "reddit",
      label: "Reddit",
      href: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      icon: <RedditIcon />,
      className:
        "border-[#FF4500]/30 bg-[#FF4500]/10 text-[#ffb594] hover:border-[#FF4500]/60 hover:bg-[#FF4500]/15",
    },
  ];

  const copyText = async (target: Exclude<CopyTarget, null>, value: string) => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard no disponible");
      }
      await navigator.clipboard.writeText(value);
      setError(null);
      setCopied(target);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(null), 2600);
    } catch {
      setError(`No pudimos copiar automáticamente. Copia este enlace: ${url}`);
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text: caption, url });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setError("No se pudo abrir el menú de compartir. Usa los botones de abajo.");
      }
    }
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Compartir en redes sociales">
        {targets.map((target) => (
          <a
            key={target.id}
            href={target.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Compartir en ${target.label}`}
            className={cn(chipBase, target.className)}
          >
            {target.icon}
            {target.label}
          </a>
        ))}

        <button
          type="button"
          onClick={() => copyText("caption", messageWithLink)}
          aria-label="Copiar texto con enlace y hashtags para TikTok"
          className={cn(
            chipBase,
            "border-fuchsia-400/30 bg-gradient-to-r from-cyan-500/10 to-fuchsia-500/15 text-white/85 hover:border-fuchsia-300/60 hover:from-cyan-500/15 hover:to-fuchsia-500/25",
          )}
        >
          {copied === "caption" ? <CheckIcon className="h-4 w-4 shrink-0" /> : <TikTokIcon />}
          {copied === "caption" ? "¡Texto copiado!" : "Copiar texto para TikTok"}
        </button>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className={cn(
              chipBase,
              "border-white/12 bg-white/[0.05] text-white/75 hover:border-brand-400/40 hover:bg-white/[0.09] hover:text-white",
            )}
          >
            <ShareIcon className="h-4 w-4 shrink-0" />
            Más redes
          </button>
        )}

        <button
          type="button"
          onClick={() => copyText("link", url)}
          className={cn(
            chipBase,
            "border-white/12 bg-white/[0.05] text-white/75 hover:border-brand-400/40 hover:bg-white/[0.09] hover:text-white",
          )}
        >
          {copied === "link" ? <CheckIcon className="h-4 w-4 shrink-0" /> : <CopyIcon />}
          {copied === "link" ? "¡Enlace copiado!" : "Copiar enlace"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 break-words text-xs font-semibold text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
