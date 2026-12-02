import { AlertTriangle } from "lucide-react";
import type { ApiError } from "@/types";

const COPY: Record<Exclude<ApiError, null>, string> = {
  rate_limited: "The data provider is limiting requests right now. Showing what we have. Try again in a few minutes.",
  unavailable: "We couldn't reach the data provider. Check back shortly.",
};

export default function ApiNotice({ error }: { error: ApiError }) {
  if (!error) return null;
  return (
    <div role="status" className="mb-4 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
      <p>{COPY[error]}</p>
    </div>
  );
}
