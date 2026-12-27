import { stringify, sortKeysDeep, downloadText } from "../workbenchOperations";
import { repairJSONish } from "../engine/parser";
import { modeButtons } from "./editorModes";
import { sampleLeft, sampleRight } from "../workbenchConfig";
import { CommandPalette } from "./CommandPalette";

export function WorkspaceCommands({ processing, docs, copyText, view, compare, schema, search, cancelWorkerWork, selection }) {
  const { leftParsed, validJSON, workerStatus } = processing;
  const { addDocument, leftFileRef, commitText, commitValue, leftText, activeDocument, undo, history, redo,
    future, setRightDocumentId, setRightText, documents, activeDocumentId, switchDocument } = docs;
  const { setWorkspaceTab, setEditorMode, navigate, closePalette } = view;
  const { runCompare, isCompareReady, compareStatus, moveDiff, filteredComparison } = compare;
  const { setSchemaPanelOpen } = schema;
  const { setSearchExpanded, searchInputRef } = search;
  const { selectPath } = selection;
  const flattened = leftParsed.index?.rows || [];
  const command = (id, label, run, disabled = false, shortcut = "", description = "") => ({ id, label, run, disabled, shortcut, description, group: "Commands" });
  const paletteItems = [
    command("new", "New document", addDocument, false, "Ctrl/Cmd+N"),
    command("open", "Open JSON file", () => leftFileRef.current?.click()),
    command("format", "Format JSON", () => commitText(stringify(leftParsed.value, 2)), !validJSON, "Ctrl/Cmd+Shift+F"),
    command("minify", "Minify JSON", () => commitText(stringify(leftParsed.value, 0)), !validJSON, "Ctrl/Cmd+Shift+M"),
    command("sort", "Sort object keys", () => commitValue(sortKeysDeep(leftParsed.value)), !validJSON),
    command("repair", "Repair JSON", () => commitText(repairJSONish(leftText)), !leftText),
    command("copy", "Copy document", () => copyText(leftText, "left"), !leftText),
    command("download", "Download JSON", () => downloadText(activeDocument?.name || "data.json", leftText || "null")),
    command("undo", "Undo document change", undo, !history.length),
    command("redo", "Redo document change", redo, !future.length),
    ...modeButtons.map(([mode, label]) => command("view-" + mode, "Show " + label + " view", () => { setWorkspaceTab("editor"); setEditorMode(mode); })),
    ...[["compare", "Compare documents"], ["query", "Query and transform JSON"], ["redact", "Sanitize secrets"]].map(([tab, label]) => command(tab, label, () => setWorkspaceTab(tab))),
    command("compare-run", "Run structural comparison", () => { setWorkspaceTab("compare"); runCompare(); }, !isCompareReady || compareStatus.busy),
    command("diff-next", "Next difference", () => { setWorkspaceTab("compare"); moveDiff(1); }, !filteredComparison.length),
    command("diff-prev", "Previous difference", () => { setWorkspaceTab("compare"); moveDiff(-1); }, !filteredComparison.length),
    command("schema", "Open JSON Schema", () => { setWorkspaceTab("editor"); setSchemaPanelOpen(true); }),
    command("find", "Find and replace in JSON", () => { setWorkspaceTab("editor"); setEditorMode("tree"); setSearchExpanded(true); window.setTimeout(() => searchInputRef.current?.focus(), 0); }),
    command("sample", "Load sample documents", () => { commitText(stringify(sampleLeft, 2)); setRightDocumentId(""); setRightText(stringify(sampleRight, 2)); }, false, "", "Replaces current content; Undo restores the active document"),
    command("cancel", "Cancel background work", cancelWorkerWork, !workerStatus.busy),
    command("help", "Help and keyboard shortcuts", () => navigate("/help")),
    ...documents.map(doc => ({ id: "doc-" + doc.id, group: "Documents", label: doc.name, description: doc.id === activeDocumentId ? "Active document" : "Switch to this document", run: () => { switchDocument(doc.id); setWorkspaceTab("editor"); } })),
    ...(validJSON ? flattened.map((row, index) => ({ id: "json-" + index, group: "JSON", label: row.path, description: String(row.value).slice(0, 180), run: () => { setWorkspaceTab("editor"); setEditorMode("tree"); selectPath(row.path === "root" ? "" : row.path); } })) : []),
  ];
  return (
    <CommandPalette items={paletteItems} onClose={closePalette} jsonNotice={!validJSON ? "Load valid JSON to search data" : leftParsed.index?.truncated ? "JSON index limited; some paths may be omitted" : "JSON results from active document"} />
  );
}
