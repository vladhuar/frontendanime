function serverApiUrl(): string {
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080"
  ).replace(/\/+$/, "");
}

export class AdminApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
  }
}

/**
 * Cliente servidor-a-servidor para /api/v1/admin/*. El token nunca se expone al
 * navegador: solo lo usan Server Components y Server Actions.
 */
export async function adminFetch<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = process.env.ADMIN_API_TOKEN;
  if (!token) {
    throw new AdminApiError(
      "Falta ADMIN_API_TOKEN en el frontend (debe coincidir con el del backend).",
      500,
    );
  }

  const res = await fetch(`${serverApiUrl()}/api/v1${path}`, {
    method: options.method ?? "GET",
    headers: {
      Accept: "application/json",
      "X-Admin-Token": token,
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `La API respondió ${res.status}`;
    try {
      const body = (await res.json()) as { message?: string; error?: string };
      if (body?.message) message = body.message;
      else if (body?.error) message = body.error;
    } catch {
      // respuesta no JSON
    }
    throw new AdminApiError(message, res.status);
  }

  const body = (await res.json()) as { data: T };
  return body.data;
}

export function adminErrorMessage(err: unknown): string {
  if (err instanceof AdminApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Error inesperado.";
}
