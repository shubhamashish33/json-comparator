import { ToolbarButton } from "./WorkbenchControls";
import { Plus, Eraser, Trash2 } from "lucide-react";

export function SelectionActions({ selection, nodes }) {
  const { selectedPath, selectedPaths } = selection;
  const { addNode, editNode, clearSelectedValues, removePaths } = nodes;

  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-slate-800 bg-[#101419] px-3 py-2 text-xs">
      <span className="text-slate-500">Path</span>
      <code className="mr-auto truncate text-cyan-300">{selectedPath || "root"}</code>
      <ToolbarButton onClick={() => addNode(selectedPath)}><Plus className="h-4 w-4" />Add</ToolbarButton>
      {(selectedPath || selectedPaths.size) && (
        <>
          <ToolbarButton onClick={() => editNode(selectedPath)}>Edit</ToolbarButton>
          <ToolbarButton onClick={() => clearSelectedValues(selectedPaths.size ? selectedPaths : new Set([selectedPath]))}><Eraser className="h-4 w-4" />Clear</ToolbarButton>
          <ToolbarButton onClick={() => removePaths(selectedPaths.size ? selectedPaths : new Set([selectedPath]))}><Trash2 className="h-4 w-4" />Remove</ToolbarButton>
        </>
      )}
    </div>
  );
}
