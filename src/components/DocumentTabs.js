import React, { useState } from "react";
import { FileJson, Plus, X } from "lucide-react";

export function DocumentTabs({ documents, activeId, onSelect, onClose, onNew, onRename }) {
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  function rename(doc) {
    setEditing(doc.id);
    setName(doc.name);
  }
  function finish() {
    if (name.trim()) onRename(editing, name.trim());
    setEditing(null);
  }
  return (
    <div className="document-tabs mb-2 flex min-w-0 gap-1 overflow-x-auto border-b border-slate-800 text-xs">
      {documents.map(doc => (
        <div key={doc.id} className={`flex shrink-0 items-center gap-2 border-b-2 px-2 ${doc.id === activeId
          ? "border-cyan-400 bg-slate-900 text-white" : "border-transparent text-slate-400 hover:text-white"}`}>
          <FileJson size={14} className="text-cyan-400"/>
          {editing === doc.id ?
            <input autoFocus aria-label="Document name" value={name} onFocus={e => e.target.select()}
              className="my-1 rounded bg-slate-800 px-2 py-1"
              onChange={e => setName(e.target.value)} onBlur={finish}
              onKeyDown={e => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") setEditing(null);
              }}/> :
            <button className="max-w-48 truncate py-2" aria-current={doc.id === activeId ? "page" : undefined}
              title={doc.name + " · Double-click or press F2 to rename"}
              onDoubleClick={() => rename(doc)} onClick={() => onSelect(doc.id)}
              onKeyDown={e => { if (e.key === "F2") rename(doc); }}>
              {doc.name}
            </button>}
          <button onClick={() => onClose(doc.id)} className="rounded p-1 hover:bg-slate-700"
            aria-label={"Close " + doc.name}><X size={13}/></button>
        </div>
      ))}
      <button className="shrink-0 px-2 text-slate-400 hover:text-cyan-300" onClick={onNew}
        title="New document" aria-label="New document"><Plus size={16}/></button>
    </div>
  );
}
