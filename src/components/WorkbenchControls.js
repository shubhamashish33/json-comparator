import React from "react";
import { AlertCircle } from "lucide-react";

export const ErrorMessage = ({ error, onJump }) => {
  if (!error) return null;
  return (
    <button
      type="button"
      onClick={onJump}
      className={`flex w-full items-start gap-2 rounded-md border border-red-900/70 bg-red-950/30 p-2 text-left text-xs text-red-200 ${onJump ? "hover:border-red-700 hover:bg-red-950/50" : "cursor-default"}`}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
      <span className="flex-1">{error.message}{error.line ? ` at ${error.line}:${error.column}` : ""}</span>
      {onJump && <span className="shrink-0 text-red-300">Jump to error</span>}
    </button>
  );
};

export const ToolbarButton = ({ children, onClick, disabled, active, title }) => (
  <button
    type="button"
    aria-label={title}
    title={title}
    disabled={disabled}
    onClick={onClick}
    className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/60 disabled:cursor-not-allowed disabled:opacity-40 ${
      active ? "border-cyan-400 bg-cyan-400 text-slate-950" : "border-slate-700 bg-[#101419] text-slate-200 hover:border-slate-600 hover:bg-slate-900"
    }`}
  >
    {children}
  </button>
);
