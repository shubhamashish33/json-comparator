import { ToolbarButton } from "./WorkbenchControls";
import { stringify, downloadText } from "../workbenchOperations";
import { Copy, Download, ShieldCheck } from "lucide-react";

export function SanitizerPreview({ sanitizer, copyText, copied, docs }) {
  const { redactionPreview, applyRedaction } = sanitizer;
  const { leftText } = docs;

  return (
    <div className="min-w-0 border border-slate-800 bg-[#0c0f13]">
      <div className="flex min-h-[4.15rem] flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-white">2. Safe JSON</h2>
          <p className="mt-1 text-xs text-slate-500">
            {redactionPreview ? `${redactionPreview.matches.length} secret${redactionPreview.matches.length === 1 ? "" : "s"} replaced` : "Your redacted result will appear here."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ToolbarButton onClick={() => copyText(stringify(redactionPreview?.value, 2), "redacted")} disabled={!redactionPreview}>
            <Copy className="h-4 w-4" />{copied === "redacted" ? "Copied" : "Copy"}
          </ToolbarButton>
          <ToolbarButton onClick={() => downloadText("redacted.json", stringify(redactionPreview?.value, 2))} disabled={!redactionPreview}>
            <Download className="h-4 w-4" />Download
          </ToolbarButton>
          <ToolbarButton onClick={applyRedaction} disabled={!redactionPreview || redactionPreview.sourceText !== leftText}>
            Replace source
          </ToolbarButton>
        </div>
      </div>
      {redactionPreview ? (
        <div className="grid h-[34rem] min-h-0 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <pre className="overflow-auto p-4 text-sm text-slate-200">{stringify(redactionPreview.value, 2)}</pre>
          <div className="overflow-auto border-t border-slate-800 p-3 lg:border-l lg:border-t-0">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">What changed</div>
            {redactionPreview.matches.length ? redactionPreview.matches.map((match, index) => (
              <div key={`${match.path}-${index}`} className="mb-2 border border-slate-800 bg-[#101419] p-2 text-xs">
                <code className="break-all text-cyan-300">{match.path}</code>
                <div className="mt-1 text-slate-500">{match.reason}</div>
              </div>
            )) : <div className="text-xs leading-5 text-slate-500">No secrets matched.</div>}
          </div>
        </div>
      ) : (
        <div className="flex h-[34rem] items-center justify-center p-8 text-center">
          <div>
            <ShieldCheck className="mx-auto h-8 w-8 text-slate-700" />
            <p className="mt-3 text-sm text-slate-400">Add valid JSON, then click Redact secrets.</p>
            <p className="mt-2 text-xs text-slate-600">Detected paths are listed without exposing original values.</p>
          </div>
        </div>
      )}
    </div>
  );
}
