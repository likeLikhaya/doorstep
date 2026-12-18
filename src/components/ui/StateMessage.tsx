import type { ReactNode } from "react";

type StateMessageProps = {
  title: string;
  description: string;
  tone?: "neutral" | "error";
  action?: ReactNode;
};

/** Used for empty results and error screens so they look the same everywhere. */
export function StateMessage({ title, description, tone = "neutral", action }: StateMessageProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center ${
        tone === "error" ? "border-red-300 bg-red-50" : "border-slate-300 bg-white"
      }`}
    >
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="max-w-sm text-sm text-slate-700">{description}</p>
      {action}
    </div>
  );
}
