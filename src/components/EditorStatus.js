import { useMemo } from "react";
import { formatBytes } from "../workbenchUtils";

export function EditorStatus({ docs, processing, editor, schema, view }) {
  const { leftText } = docs;
  const { leftParsed } = processing;
  const { jumpToParseError, cursorPosition } = editor;
  const { schemaEnabled, setSchemaPanelOpen, schemaErrors, schemaInputError } = schema;
  const { sourceVisible } = view;
  const documentBytes = useMemo(() => new Blob([leftText]).size, [leftText]);
  const documentType = leftParsed.value === null
    ? "empty"
    : Array.isArray(leftParsed.value)
      ? "array"
      : typeof leftParsed.value;
  return (
    <div className="status-line flex min-h-8 flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-800 bg-[#0b0d10] px-3 py-1.5 font-mono text-[11px] text-slate-500">
      <button onClick={leftParsed.error ? jumpToParseError : undefined} className={leftParsed.error ? "text-red-300 hover:text-red-200" : leftText ? "text-emerald-300" : ""}>
        {leftText && leftParsed.sourceText !== leftText ? "Checking…" : leftParsed.error ? `Invalid JSON · ${leftParsed.error.line}:${leftParsed.error.column}` : leftText ? "Valid JSON" : "Ready"}
      </button>
      <span>{documentType}</span>
      <span>{leftParsed.index?.visited || 0} nodes</span>
      <span>{formatBytes(documentBytes)}</span>
      {schemaEnabled && <button onClick={() => setSchemaPanelOpen(true)} className={schemaErrors.length || schemaInputError ? "text-red-300" : "text-emerald-300"}>{schemaErrors.length || schemaInputError ? `${schemaErrors.length || 1} schema problem${schemaErrors.length === 1 ? "" : "s"}` : "Schema valid"}</button>}
      {sourceVisible && <span className="ml-auto">Ln {cursorPosition.lineNumber}, Col {cursorPosition.column}</span>}
      <span className={sourceVisible ? "" : "ml-auto"}>Local only</span>
    </div>
  );
}
