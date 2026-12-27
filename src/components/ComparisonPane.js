import { ErrorMessage } from "./WorkbenchControls";
import { TreePanel } from "./TreePanel";

export function ComparisonPane({
  side, docId, parsed, text, onChange, matches, selectedPath, mode, navigation, onSelect, onContextMenu
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#101419]">
      <div className="h-[34rem]">
        {mode === "text" ? (
            <textarea
              value={text}
              onChange={(event) => onChange(event.target.value)}
              spellCheck={false}
              aria-label={side + " JSON"}
              className="h-full w-full resize-none bg-[#0b0d10] p-3 font-mono text-xs leading-5 text-slate-200 outline-none focus:ring-1 focus:ring-inset focus:ring-cyan-500"
            />
        ) : parsed.error ? <div className="p-3"><ErrorMessage error={parsed.error} /></div> : (
          <TreePanel label={side + " tree"} navigation={navigation} key={docId}
            value={parsed.value}
            selectedPath={selectedPath}
            selectedPaths={new Set()}
            matches={matches}
            onSelect={onSelect}
            onContextMenu={onContextMenu}
          />
        )}
      </div>
    </div>
  );
}
