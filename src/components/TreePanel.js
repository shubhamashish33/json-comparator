import React, { useState } from "react";
import { ChevronsUpDown, ChevronsDownUp, ListTree } from "lucide-react";
import { TreeView } from "./TreeView";

export function TreeControls({ disabled, onChange, label = "Linked tree" }) {
  return <div role="group" aria-label={label + " controls"} className="ml-auto flex shrink-0">
    {[[true, "Expand all", ChevronsUpDown], [false, "Collapse all", ChevronsDownUp]].map(([expand, title, Icon]) =>
      <button key={title} type="button" title={title} aria-label={title} disabled={disabled}
        className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-300 disabled:opacity-40"
        onClick={() => onChange(expand)}>
        <Icon size={16}/>
      </button>
    )}
  </div>;
}

export function TreePanel({ label = "Tree", navigation, ...props }) {
  const [tree, setTree] = useState({ revision: 0, expanded: false, navigation });
  const comparing = navigation !== undefined;
  function change(expanded) {
    if (!expanded && !comparing) props.onSelect("");
    setTree(previous => ({ revision: previous.revision + 1, expanded, navigation }));
  }
  // A highlighted difference should only open its ancestors on explicit navigation.
  const reveal = !comparing || tree.navigation !== navigation;
  return <section aria-label={label} className={comparing ? "flex h-full flex-col" : "flex h-[calc(100dvh-15rem)] min-h-80 flex-col"}>
    <header className="flex items-center gap-2 border-b border-slate-800 bg-[#101620] px-3 py-1 text-xs text-slate-300">
      <ListTree size={16} className="text-cyan-300"/>{label}
      <TreeControls label={label} disabled={!props.value || typeof props.value !== "object"} onChange={change}/>
    </header>
    <div className="min-h-0 flex-1">
      <TreeView {...props} key={tree.revision} expanded={tree.expanded} revealPath={reveal ? props.selectedPath : ""}/>
    </div>
  </section>;
}
