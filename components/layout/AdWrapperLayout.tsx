import type { ReactNode } from "react";

import AdSenseScript from "@/components/ads/AdSenseScript";
import AdSlot from "@/components/ads/AdSlot";
import { shouldRenderAdSlot } from "@/lib/ads";
import { cn } from "@/lib/format";

interface AdWrapperLayoutProps {
  children: ReactNode;
  sidebarSlotId?: string;
  bannerSlotId?: string;
  className?: string;
  contentClassName?: string;
}

/**
 * Layout público de 3 columnas (xl+): sidebar de anuncio sticky a cada lado y
 * contenido central limitado a max-w-5xl. Por debajo de xl las sidebars se
 * ocultan y se muestra un único banner 320×100 debajo del contenido.
 *
 * En producción, si no hay anuncios configurados, no se reservan columnas
 * vacías. Los anuncios viven fuera del árbol de los builders de Tier List y
 * Top 3x3 para que la exportación PNG (canvas nativo) salga siempre limpia.
 */
export default function AdWrapperLayout({
  children,
  sidebarSlotId,
  bannerSlotId,
  className,
  contentClassName,
}: AdWrapperLayoutProps) {
  const showSidebars = shouldRenderAdSlot("vertical-sidebar", sidebarSlotId);
  const showBanner = shouldRenderAdSlot("horizontal-banner", bannerSlotId);

  return (
    <div className={cn("mx-auto w-full max-w-[1720px] px-4 sm:px-6", className)}>
      <div className="flex items-start gap-6">
        {showSidebars && (
          <aside
            aria-label="Publicidad"
            className="sticky top-20 hidden w-[160px] shrink-0 self-start xl:block 2xl:w-[300px]"
          >
            <AdSlot format="vertical-sidebar" slotId={sidebarSlotId} />
          </aside>
        )}

        <div className={cn("mx-auto w-full min-w-0 max-w-5xl flex-1", contentClassName)}>
          {children}
        </div>

        {showSidebars && (
          <aside
            aria-label="Publicidad"
            className="sticky top-20 hidden w-[160px] shrink-0 self-start xl:block 2xl:w-[300px]"
          >
            <AdSlot format="vertical-sidebar" slotId={sidebarSlotId} />
          </aside>
        )}
      </div>

      {showBanner && (
        <div className="mt-8 flex justify-center xl:hidden">
          <AdSlot format="horizontal-banner" slotId={bannerSlotId} />
        </div>
      )}

      <AdSenseScript />
    </div>
  );
}
