"use client";

/**
 * Suelte de imágenes locales en el creador de Top y Tier List.
 *
 * Todo se procesa en el navegador: los archivos nunca se suben a un servidor,
 * solo se comprimen a data URL y se guardan en el borrador (IndexedDB).
 * Los handlers ignoran arrastres que no traen archivos, así no interfieren con
 * el drag & drop interno de dnd-kit (que usa eventos de puntero).
 */

import { useEffect, useRef, useState } from "react";
import type { DragEvent as ReactDragEvent } from "react";

import type { CreatorAnime } from "@/lib/creator-canvas";
import { fileToCoverDataUrl } from "@/lib/creator-image";

export const MAX_DROP_FILES = 10;
export const MAX_CREATOR_TITLE = 80;

const IMAGE_MIME = /^image\/(?:jpeg|png|webp|gif|avif|bmp)$/i;

export function newCustomSlug(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function creatorTitleFromFileName(name: string): string {
  const base = name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return base.slice(0, MAX_CREATOR_TITLE) || "Mi imagen";
}

export function hasFileDrag(dataTransfer: DataTransfer | null | undefined): boolean {
  if (!dataTransfer) return false;
  return Array.from(dataTransfer.types ?? []).includes("Files");
}

export interface DroppedFiles {
  files: File[];
  rejected: number;
}

export function filesFromDataTransfer(dataTransfer: DataTransfer | null): DroppedFiles {
  const all = dataTransfer ? Array.from(dataTransfer.files ?? []) : [];
  const images = all.filter((file) => IMAGE_MIME.test(file.type));
  return {
    files: images.slice(0, MAX_DROP_FILES),
    rejected: all.length - Math.min(images.length, MAX_DROP_FILES),
  };
}

/** Comprime el archivo y lo convierte en un ítem propio del creador. */
export async function fileToCreatorAnime(file: File): Promise<CreatorAnime> {
  const cover = await fileToCoverDataUrl(file);
  return { slug: newCustomSlug(), title: creatorTitleFromFileName(file.name), cover };
}

interface UseFileDropOptions {
  disabled?: boolean;
  onFiles: (files: File[]) => void | Promise<void>;
}

/**
 * Handlers de suelte de archivos para cualquier elemento.
 * Devuelve `isOver` para pintar el resaltado y evita el parpadeo al pasar
 * sobre los hijos con un contador de profundidad.
 */
export function useFileDrop({ disabled = false, onFiles }: UseFileDropOptions) {
  const [isOver, setIsOver] = useState(false);
  const depth = useRef(0);
  const onFilesRef = useRef(onFiles);

  useEffect(() => {
    onFilesRef.current = onFiles;
  }, [onFiles]);

  const reset = () => {
    depth.current = 0;
    setIsOver(false);
  };

  const handlers = {
    onDragEnter: (event: ReactDragEvent<HTMLElement>) => {
      if (disabled || !hasFileDrag(event.dataTransfer)) return;
      event.preventDefault();
      event.stopPropagation();
      depth.current += 1;
      setIsOver(true);
    },
    onDragOver: (event: ReactDragEvent<HTMLElement>) => {
      if (disabled || !hasFileDrag(event.dataTransfer)) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = "copy";
      setIsOver(true);
    },
    onDragLeave: (event: ReactDragEvent<HTMLElement>) => {
      if (!hasFileDrag(event.dataTransfer)) return;
      event.stopPropagation();
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setIsOver(false);
    },
    onDrop: (event: ReactDragEvent<HTMLElement>) => {
      if (!hasFileDrag(event.dataTransfer)) return;
      event.preventDefault();
      event.stopPropagation();
      reset();
      if (disabled) return;
      const { files } = filesFromDataTransfer(event.dataTransfer);
      if (files.length > 0) void onFilesRef.current(files);
    },
  };

  return { isOver, handlers };
}

/**
 * Evita que soltar una imagen fuera de una zona haga que el navegador abra el
 * archivo y abandone el creador.
 */
export function useFileDropGuard(): void {
  useEffect(() => {
    const block = (event: DragEvent) => {
      if (hasFileDrag(event.dataTransfer)) event.preventDefault();
    };
    window.addEventListener("dragover", block);
    window.addEventListener("drop", block);
    return () => {
      window.removeEventListener("dragover", block);
      window.removeEventListener("drop", block);
    };
  }, []);
}
