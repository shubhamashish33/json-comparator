import { useRef } from "react";
import { modeButtons } from "./editorModes";
import { ToolbarButton } from "./WorkbenchControls";
import { Upload, AlignLeft, Minimize2, ArrowDownAZ, Copy, Download, Undo2, Redo2, Wand2, MoreHorizontal,
  X } from "lucide-react";
import { stringify, sortKeysDeep, downloadText } from "../workbenchOperations";
import { repairJSONish } from "../engine/parser";
import { Studio } from "./Studio";
import { ActionMenu } from "./KeyboardMenu";
import { sampleLeft } from "../workbenchConfig";

export function EditorToolbar({ view, docs, processing, copyText, copied, schema, resetWorkspace, cancelWorkerWork }) {
  const { editorMode, setEditorMode } = view;
  const { leftFileRef, commitText, commitValue, leftText, activeDocument, undo, history, redo, future,
    closed, reopenDocument } = docs;
  const { leftParsed, validJSON, workerStatus } = processing;
  const { setSchemaPanelOpen } = schema;
  const studioRef = useRef(null);
  return (
    <div className="tools mb-2 flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-[#101419] p-2">
      <div className="flex items-center gap-1 rounded-md bg-[#0b0d10] p-1">
        {modeButtons.map(([mode, label, Icon]) => (
          <button
            key={mode}
            aria-pressed={editorMode === mode}
            onClick={() => setEditorMode(mode)}
            className={`inline-flex min-h-8 items-center gap-2 rounded px-2.5 py-1.5 text-xs font-medium ${
              editorMode === mode ? "bg-cyan-400 text-slate-950" : "text-slate-400 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </div>
      <span className="hidden h-6 border-l border-slate-800 sm:block" />
      <ToolbarButton onClick={() => leftFileRef.current?.click()} title="Open JSON file"><Upload className="h-4 w-4" />Open</ToolbarButton>
      <ToolbarButton
        onClick={() => commitText(stringify(leftParsed.value, 2))}
        title="Format JSON (Ctrl/Cmd+Shift+F)"
        active
        disabled={!validJSON}
      >
        <AlignLeft size={15}/>Format
      </ToolbarButton>
      <ToolbarButton onClick={() => commitText(stringify(leftParsed.value, 0))} disabled={!validJSON} title="Minify JSON (Ctrl/Cmd+Shift+M)"><Minimize2 size={14}/>Minify</ToolbarButton>
      <ToolbarButton onClick={() => commitValue(sortKeysDeep(leftParsed.value))} disabled={!validJSON} title="Sort object keys"><ArrowDownAZ size={16}/>Sort</ToolbarButton>
      <ToolbarButton onClick={() => copyText(leftText, "left")} disabled={!leftText} title="Copy current JSON">
        <Copy className="h-4 w-4" />{copied === "left" ? "Copied" : "Copy"}
      </ToolbarButton>
      <ToolbarButton onClick={() => downloadText(activeDocument.name, leftText)} disabled={!leftText} title="Download JSON (Ctrl/Cmd+S)"><Download size={16}/></ToolbarButton>
      <ToolbarButton onClick={undo} disabled={!history.length} title="Undo"><Undo2 className="h-4 w-4" /></ToolbarButton>
      <ToolbarButton onClick={redo} disabled={!future.length} title="Redo"><Redo2 className="h-4 w-4" /></ToolbarButton>
      {leftParsed.error && (
        <ToolbarButton onClick={() => commitText(repairJSONish(leftText))} active title="Attempt to repair common JSON errors">
          <Wand2 className="h-4 w-4" />Repair
        </ToolbarButton>
      )}
      <Studio controller={studioRef} text={leftText} history={history} closed={closed} restore={commitText} copy={copyText}
        reopen={reopenDocument}/>
      <div className="relative ml-auto">
        <ActionMenu label={<><MoreHorizontal className="h-4 w-4" />More</>}>
            <button className="menu-command compact-only" disabled={!validJSON} onClick={() => commitText(stringify(leftParsed.value, 0))}>Minify</button>
            <button className="menu-command compact-only" disabled={!validJSON} onClick={() => commitValue(sortKeysDeep(leftParsed.value))}>Sort keys</button>
            <button className="menu-command compact-only" disabled={!leftText} onClick={() => downloadText(activeDocument.name,leftText)}>Download JSON</button>
            <button className="menu-command" onClick={() => studioRef.current(false)}>Utilities</button>
            <button className="menu-command" onClick={() => studioRef.current(true)}>History</button>
            <button onClick={() => { commitText(stringify(sampleLeft, 2));  }} className="rounded px-3 py-2 text-left text-xs hover:bg-slate-800">Load sample</button>

            <button onClick={() => setSchemaPanelOpen((current) => !current)} className="rounded px-3 py-2 text-left text-xs hover:bg-slate-800">JSON Schema</button>
            <div className="my-1 border-t border-slate-800" />
            <button onClick={resetWorkspace} className="rounded px-3 py-2 text-left text-xs text-red-200 hover:bg-red-950/40">Reset workspace</button>
        </ActionMenu>
      </div>
      {workerStatus.busy && <ToolbarButton onClick={cancelWorkerWork}><X className="h-4 w-4" />Cancel work</ToolbarButton>}
    </div>
  );
}
