import { KeyboardMenu } from "./KeyboardMenu";
import { duplicateAtPath, stringify } from "../workbenchOperations";
import { keyOfPath, getValueAtPath } from "../engine/paths";
import { NodeDialog } from "./NodeDialog";

export function NodeOverlays({ selection, nodes, docs, processing, copyText, copied }) {
  const { contextMenu, setContextMenu, selectedPaths } = selection;
  const { addNode, editNode, clearSelectedValues, removePaths, dialog, setDialog, saveDialog } = nodes;
  const { commitValue } = docs;
  const { leftParsed } = processing;

  return (
    <>
        {contextMenu && (
          <KeyboardMenu onClose={() => setContextMenu(null)} className="fixed z-[60] w-56 border border-slate-700 bg-[#101419] p-1 text-xs shadow-2xl shadow-black/40" style={{ left: contextMenu.x, top: contextMenu.y }}>
            <button onClick={() => addNode(contextMenu.path)} className="block w-full px-3 py-2 text-left text-slate-200 hover:bg-slate-800">Add child</button>
            <button onClick={() => editNode(contextMenu.path)} className="block w-full px-3 py-2 text-left text-slate-200 hover:bg-slate-800">Edit node</button>
            <button onClick={() => { commitValue(duplicateAtPath(leftParsed.value, contextMenu.path)); setContextMenu(null); }} className="block w-full px-3 py-2 text-left text-slate-200 hover:bg-slate-800">Duplicate node</button>
            <button
              onClick={() => copyText(keyOfPath(contextMenu.path), "key")}
              disabled={!contextMenu.path}
              title={!contextMenu.path ? "The root document has no key" : "Copy this key or array index"}
              className="block w-full px-3 py-2 text-left text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >{copied === "key" ? "Copied key" : "Copy key"}</button>
            <button onClick={() => copyText(contextMenu.path || "root", "path")} className="block w-full px-3 py-2 text-left text-slate-200 hover:bg-slate-800">{copied === "path" ? "Copied path" : "Copy path"}</button>
            <button onClick={() => copyText(stringify(getValueAtPath(leftParsed.value, contextMenu.path), 2), "value")} className="block w-full px-3 py-2 text-left text-slate-200 hover:bg-slate-800">{copied === "value" ? "Copied value" : "Copy value"}</button>
            <button onClick={() => clearSelectedValues(selectedPaths.size ? selectedPaths : new Set([contextMenu.path]))} className="block w-full px-3 py-2 text-left text-yellow-100 hover:bg-yellow-950/40">Clear selected values</button>
            <button onClick={() => removePaths(selectedPaths.size ? selectedPaths : new Set([contextMenu.path]))} className="block w-full px-3 py-2 text-left text-red-200 hover:bg-red-950/50">Remove selected</button>
          </KeyboardMenu>
        )}
        {dialog && <NodeDialog mode={dialog.mode} node={dialog.node} parentPath={dialog.parentPath} onClose={() => setDialog(null)} onSave={saveDialog} />}
    </>
  );
}
