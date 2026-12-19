"use client";

import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

import { SpinnerIcon } from "@/components/icons";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  pendingText?: string;
  variant?: "primary" | "danger" | "ghost";
}

const VARIANTS: Record<NonNullable<Props["variant"]>, string> = {
  primary:
    "bg-gradient-to-r from-brand-400 to-brand-600 text-ink-950 shadow-glow hover:from-brand-300 hover:to-brand-500",
  danger:
    "border border-rose-400/30 bg-rose-500/10 text-rose-200 hover:border-rose-400/50 hover:bg-rose-500/20",
  ghost:
    "border border-white/10 bg-white/[0.04] text-white/75 hover:border-brand-400/40 hover:bg-white/[0.08] hover:text-white",
};

export default function SubmitButton({
  children,
  pendingText = "Guardando…",
  variant = "primary",
  className = "",
  ...rest
}: Props) {
  const { pending } = useFormStatus();
  return (
    <button
      {...rest}
      type="submit"
      disabled={pending || rest.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
      {pending && <SpinnerIcon className="h-4 w-4" />}
      {pending ? pendingText : children}
    </button>
  );
}
