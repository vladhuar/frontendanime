import { CONTACT_EMAIL } from "@/lib/site";

function adsTxtBody(): string {
  const override = (process.env.ADS_TXT_LINE ?? "").trim();
  if (override) {
    const lines = override
      .split(/\\n|\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    return `${lines.join("\n")}\n`;
  }

  const client = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim();
  const publisherId = client.replace(/^ca-/i, "");
  if (/^pub-\d+$/i.test(publisherId)) {
    // Línea oficial de Google AdSense (TAG ID f08c47fec0942fa0).
    return `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`;
  }

  return "# ads.txt de Animwhere: sin vendedores autorizados configurados.\n";
}

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(adsTxtBody(), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
