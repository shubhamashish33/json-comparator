import { Code2, ListTree, GitCompare, Download } from "lucide-react";
import { ToolbarButton } from "./WorkbenchControls";
import { ActionMenu } from "./KeyboardMenu";
import { downloadText, stringify } from "../workbenchOperations";
import { toJsonPatch, applyDiffToLeft } from "../engine/patch";

export function CompareToolbar({ compare, view, cancelWorkerWork, processing }) {
  const { selectComparisonView, compareStatus, runCompare, comparison } = compare;
  const { compareMode } = view;
  const { leftParsed } = processing;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 xl:col-span-2">
      <div className="inline-flex gap-1 rounded-lg bg-slate-900/70 p-1" aria-label="Comparison view">
        {[["text", "Text", Code2], ["tree", "Tree", ListTree]].map(([mode, label, Icon]) => (
          <button key={mode} onClick={() => selectComparisonView(mode)} aria-pressed={compareMode === mode}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs ${compareMode === mode ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {compareStatus.label !== "Idle" && compareStatus.label !== "Ready" && (
          <span role="status" className="text-xs text-slate-400">{compareStatus.label}</span>
        )}
        {compareStatus.busy && <ToolbarButton onClick={cancelWorkerWork}>Cancel</ToolbarButton>}
        <ToolbarButton onClick={runCompare} active disabled={compareStatus.busy}>
          <GitCompare className="h-4 w-4" />{compareStatus.busy ? "Comparing…" : "Compare values"}
        </ToolbarButton>
        <ActionMenu label={<><Download className="h-4 w-4" />Export</>}>
            <button onClick={() => downloadText("json-patch.json", stringify(toJsonPatch(comparison), 2))} disabled={compareStatus.progress !== 100 || compareStatus.busy} className="rounded px-3 py-2 text-left text-xs hover:bg-slate-800 disabled:opacity-40">Download JSON Patch</button>
            <button onClick={() => downloadText("merged-output.json", stringify(applyDiffToLeft(leftParsed.value, comparison), 2))} disabled={compareStatus.progress !== 100 || compareStatus.busy || Boolean(leftParsed.error)} className="rounded px-3 py-2 text-left text-xs hover:bg-slate-800 disabled:opacity-40">Download merged JSON</button>
        </ActionMenu>
      </div>
    </div>
  );
}
