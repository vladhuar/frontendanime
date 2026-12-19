import { AlertIcon, CheckIcon } from "@/components/icons";

interface Props {
  ok?: string;
  error?: string | null;
}

export default function AdminAlert({ ok, error }: Props) {
  if (error) {
    return (
      <div
        role="alert"
        className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-200"
      >
        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }
  if (ok) {
    return (
      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-3 text-sm text-emerald-200">
        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{ok}</span>
      </div>
    );
  }
  return null;
}
