import { setupTheme, editorOptions } from "../editorTheme";
import React, { useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { TreeView } from "./TreeView";
import { collectTable } from "../workbenchOperations";
import { getValueAtPath } from "../engine/paths";

export function Divider({ width, resize }) {
  const clamp = n => resize(Math.max(23, Math.min(77, n)));
  return <button className="divider" aria-label="Resize panels" title="Drag to resize or double-click to reset"
    onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
    onPointerMove={e => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const rect = e.currentTarget.parentElement.getBoundingClientRect();
      clamp(100 * (e.clientX - rect.left) / rect.width);
    }}
    onDoubleClick={() => resize(55)}
    onKeyDown={e => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        clamp(width + (e.key === "ArrowLeft" ? -2 : 2));
      }
    }}/>;
}

export function Mode({ value, change, label }) {
  return <select aria-label={label} value={value} onChange={e => change(e.target.value)}>
    {["Code","Tree","Table"].map(mode => <option key={mode}>{mode}</option>)}
  </select>;
}

export function DataView({ tree, mode, value, path, select, text, update, pending, error }) {
  const table = useMemo(() => {
    if (mode !== "Table") return null;
    const node = path ? getValueAtPath(value,path) : value;
    return collectTable(Array.isArray(node) ? node : value);
  }, [mode, path, value]);
  const [draft, setDraft] = useState("");
  const dialog = useRef();
  if (mode === "Code") return <Editor path="second.json" height="100%" defaultLanguage="json" theme="workspace" beforeMount={setupTheme}
    value={text} onChange={v => update(v ?? "")} options={{...editorOptions, ariaLabel:"Second JSON document"}}/>;
  if (!text || pending || error) return <div className="tree-note">{!text ? "Enter JSON in Code view" : pending ? "Checking JSON…" : error.message}</div>;
  if (mode === "Table") return table.rows.length ? <div className="p-2 text-xs">
    {table.truncated && <p>Showing {table.rows.length} of {table.total} rows</p>}
    <table><thead><tr>{table.columns.map(k => <th key={k}>{k}</th>)}</tr></thead>
    <tbody>{table.rows.map((row,i) => <tr key={i}>{table.columns.map(k =>
      <td key={k}>{Object.hasOwn(row,k) ? JSON.stringify(row[k]) : ""}</td>)}</tr>)}</tbody></table>
  </div> : <div className="tree-note">Select an array of objects in Tree view first.</div>;
  if (value === null) return <code>null</code>;
  return <>
    <TreeView key={tree.revision} expanded={tree.expanded} revealPath="" value={value} selectedPath={path} selectedPaths={new Set()} matches={new Set()} onSelect={select}
      onContextMenu={(key,e) => {
        e.preventDefault();
        select(key);
        setDraft(JSON.stringify(key ? getValueAtPath(value,key) : value,null,2));
        dialog.current.showModal();
      }}/>
    <dialog ref={dialog} className="studio">
      <h2>{path || "Root value"}</h2>
      <textarea aria-label="Selected JSON" readOnly value={draft}/>
      <button onClick={() => dialog.current.close()}>Close</button>
    </dialog>
  </>;
}

