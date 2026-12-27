import { ToolbarButton } from "./WorkbenchControls";
import { stringify } from "../workbenchOperations";

export function DifferenceSummary({ compare }) {
  const { comparison, filterType, setFilterType, moveDiff, filteredComparison, compareStatus,
    activeDiffIndex, activeDiff } = compare;

  return (
    <div className="min-w-0 rounded-lg border border-slate-800 bg-[#101419] p-3 xl:col-span-2">
      {comparison.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
          <h2 className="mr-auto text-sm font-medium text-white">Structural changes <span className="text-slate-500">({comparison.length})</span></h2>
          <select aria-label="Filter differences" value={filterType} onChange={(event) => setFilterType(event.target.value)} className="rounded-md border border-slate-700 bg-[#0b0d10] px-2 py-2 text-xs text-slate-300">
            <option value="all">All changes</option><option value="added">Added</option><option value="removed">Removed</option><option value="modified">Modified</option>
          </select>
          <ToolbarButton onClick={() => moveDiff(-1)} disabled={!filteredComparison.length}>Previous</ToolbarButton>
          <ToolbarButton onClick={() => moveDiff(1)} disabled={!filteredComparison.length}>Next</ToolbarButton>
        </div>
      )}
      {!comparison.length ? <div className="p-6 text-center text-sm text-slate-500">{compareStatus.progress === 100 ? "The documents match. No structural differences found." : compareStatus.busy ? "Comparing documents…" : "Ready when you are. Add two JSON documents, then compare their values."}</div> : (
        <div className="grid gap-3 xl:grid-cols-[320px_minmax(0,1fr)]">
          <div className="border border-slate-800 bg-[#0c0f13] p-3 text-xs">
            <div className="mb-2 text-slate-500">Difference</div>
            <div className="mb-3 text-lg text-white">{Math.min(activeDiffIndex + 1, filteredComparison.length)} / {filteredComparison.length}</div>
            <div className="space-y-2 text-slate-300">
              <div>Total: <span className="text-white">{comparison.length}</span></div>
              <div>Added: <span className="text-emerald-300">{comparison.filter((diff) => diff.type === "added").length}</span></div>
              <div>Removed: <span className="text-red-300">{comparison.filter((diff) => diff.type === "removed").length}</span></div>
              <div>Modified: <span className="text-yellow-300">{comparison.filter((diff) => diff.type === "modified").length}</span></div>
            </div>
          </div>
          {activeDiff && (
            <div className="border border-slate-800 bg-[#0c0f13] p-3 text-xs">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={`px-2 py-1 uppercase ${activeDiff.type === "added" ? "bg-emerald-950 text-emerald-200" : activeDiff.type === "removed" ? "bg-red-950 text-red-200" : "bg-yellow-950 text-yellow-200"}`}>{activeDiff.type}</span>
                <code className="break-all text-cyan-300">{activeDiff.path}</code>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                <div>
                  <div className="mb-2 text-slate-500">Left</div>
                  <pre className="max-h-64 overflow-auto border border-slate-800 bg-[#080a0d] p-3 text-slate-300">{stringify(activeDiff.type === "added" ? undefined : activeDiff.oldValue ?? activeDiff.value, 2)}</pre>
                </div>
                <div>
                  <div className="mb-2 text-slate-500">Right</div>
                  <pre className="max-h-64 overflow-auto border border-slate-800 bg-[#080a0d] p-3 text-slate-300">{stringify(activeDiff.type === "removed" ? undefined : activeDiff.newValue ?? activeDiff.value, 2)}</pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
