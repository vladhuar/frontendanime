import type { Metadata } from "next";
import { redirect } from "next/navigation";

import SubmitButton from "@/components/admin/SubmitButton";
import { inputClass, labelClass } from "@/components/admin/ui";
import { loginAction } from "@/lib/admin-actions";
import { adminConfigured, hasAdminSession } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Acceso admin",
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const { error } = await searchParams;
  if (await hasAdminSession()) {
    redirect("/admin");
  }
  const configured = adminConfigured();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-20 sm:px-6">
      <div className="surface rounded-3xl p-6 sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
          Animwhere
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-white">
          Panel de administración
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-white/55">
          Ingresa tu contraseña para moderar reportes, editar fichas y publicar noticias.
        </p>

        {!configured && (
          <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-3 text-sm text-amber-200">
            Falta configurar <code className="font-mono">ADMIN_PASSWORD</code> en el entorno del
            frontend.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-200"
          >
            Contraseña incorrecta. Inténtalo de nuevo.
          </div>
        )}

        <form action={loginAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-password" className={labelClass}>
              Contraseña
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              autoFocus
              className={inputClass}
              disabled={!configured}
            />
          </div>
          <SubmitButton className="w-full" pendingText="Entrando…" disabled={!configured}>
            Entrar
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
