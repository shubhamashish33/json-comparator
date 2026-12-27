import { TreeControls } from "./TreePanel";
import { setupTheme, editorOptions } from "../editorTheme";
import { Mode, Divider, DataView } from "./PaneViews";
import { sourceRanges } from "../developerTools";
import React, { useState, useRef, useMemo } from "react";
import Editor from "@monaco-editor/react";
import { Braces, ClipboardPaste, Copy, FolderOpen, ListTree, WrapText } from "lucide-react";
import "./SourcePane.css";

function usePaneTree(active, value) {
  const [state, setState] = useState({ revision: 0, expanded: false });
  React.useEffect(() => {
    setState(previous => previous.expanded ? { ...previous, expanded: false } : previous);
  }, [active, value]);
  function change(expanded) {
    setState(previous => ({ revision: previous.revision + 1, expanded }));
  }
  return { ...state, change, disabled: !value || typeof value !== "object" };
}

export default function SourcePane({
  text, onChange, onMount, onPaste, onOpen, onSample, split, path,
  onCopyPath, onInspect, pending, error, children, second, parsed, select, documentId
}) {
  const [wrap, setWrap] = useState(true);
  const [width, resize] = useState(55);
  const [dual, setDual] = useState(false);
  const [leftMode, leftView] = useState("Code");
  const [rightMode, rightView] = useState("Code");
  const [rightPath, choose] = useState("");
  const editor = useRef(null);
  const linked = split && !dual;
  const [tree, setTree] = useState({ revision: 0, expanded: false });
  const canExpand = Boolean(parsed && typeof parsed === "object" && !pending && !error);
  React.useEffect(() => {
    if (!linked || pending) setTree(previous => previous.expanded ? { ...previous, expanded: false } : previous);
  }, [linked, pending, documentId]);
  function expandBranches(expanded) {
    if (!expanded && path) select("");
    setTree(previous => ({ revision: previous.revision + 1, expanded }));
  }
  const ranges = useMemo(() => linked && !pending && !error && text.length < 2000000
    ? sourceRanges(text) : new Map(), [linked, pending, error, text]);
  const current = useRef();
  current.current = { ranges, select, text };
  function mount(instance) {
    editor.current = instance;
    onMount(instance);
    instance.onMouseDown(event => {
      const position = event.target.position;
      const model = instance.getModel();
      if (!position || !model || !current.current.ranges.size) return;
      const offset = model.getOffsetAt(position);
      for (const [key,[start,end]] of current.current.ranges) {
        if (offset >= start && offset < end) { current.current.select(key); break; }
      }
    });
  }
  function highlight(key,event) {
    select(key,event);
    const model = editor.current?.getModel();
    const bounds = ranges.get(key);
    if (!model || !bounds) return;
    const start = model.getPositionAt(bounds[0]), end = model.getPositionAt(bounds[1]);
    editor.current.setSelection({startLineNumber:start.lineNumber,startColumn:start.column,
      endLineNumber:end.lineNumber,endColumn:end.column});
    editor.current.revealLineInCenterIfOutsideViewport(start.lineNumber);
  }
  const independent = split && dual;
  const leftTree = usePaneTree(independent && leftMode === "Tree", pending || error ? null : parsed);
  const rightTree = usePaneTree(independent && rightMode === "Tree", second?.pending || second?.error ? null : second?.value);
  return (
    <div style={{"--ratio": width + "%"}} className={split ? "source split" : "source"}>
      <section aria-label="JSON source">
        <header>
          <Braces size={15}/> {independent ? <Mode label="Left view" value={leftMode} change={leftView}/> : "Code"}
          {independent && leftMode === "Tree" &&
            <TreeControls label="Left tree" disabled={leftTree.disabled} onChange={leftTree.change}/>}
          {(!independent || leftMode === "Code") && <button className="ml-auto" aria-pressed={wrap} onClick={() => setWrap(!wrap)}>
            <WrapText size={15}/> Wrap
          </button>}
        </header>
        <div className="relative min-h-0">
          {independent && leftMode !== "Code" ?
            <div className="h-full overflow-auto"><DataView tree={leftTree} key={documentId} mode={leftMode} value={parsed} path={path} select={select}
              text={text} pending={pending} error={error}/></div> : <>
          <Editor key={documentId} height="100%" defaultLanguage="json" theme="workspace"
            value={text} onMount={mount} onChange={value => onChange(value ?? "")}
            loading={<textarea className="absolute inset-0 h-full w-full resize-none bg-[#101419] p-4 text-sm"
              aria-label="JSON source text" value={text} onChange={event => onChange(event.target.value)}/>}
            beforeMount={setupTheme}
            options={{...editorOptions, ariaLabel:"JSON source text", wordWrap: wrap ? "on" : "off"}}
          />
          {!text && <div className="start">
            <span className="file-emblem"><Braces size={29}/></span>
            <h2>Open a JSON document</h2>
            <p>Start typing or drop a file anywhere in this pane.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button onClick={onPaste}><ClipboardPaste size={15}/>Paste JSON</button>
              <button onClick={onOpen}><FolderOpen size={15}/>Open file</button>
            </div>
            <button onClick={onSample}>Load example JSON</button>
          </div>}
          </>}
        </div>
      </section>
      {split && <Divider width={width} resize={resize}/>}
      {split && <section aria-label="Structure">
        <header>
          <ListTree size={16}/>
          {second && <select aria-label="Right document" value={dual ? "second" : "linked"}
            onChange={e => setDual(e.target.value === "second")}>
            <option value="linked">Linked tree</option><option value="second">Second document</option>
          </select>}
          {dual ? <>
            <Mode label="Right view" value={rightMode} change={rightView}/>
            {rightMode === "Tree" &&
              <TreeControls label="Right tree" disabled={rightTree.disabled} onChange={rightTree.change}/>}
            <button className={rightMode === "Tree" ? "" : "ml-auto"} onClick={second.copy}>Copy</button>
            <button onClick={second.compare}>Compare</button>
          </> : <>
          {path && <button className="min-w-0" title="Copy selected path" onClick={onCopyPath}>
            <code className="truncate">{path}</code><Copy className="shrink-0" size={13}/>
          </button>}
          <TreeControls disabled={!canExpand} onChange={expandBranches}/>
          <button className="shrink-0" onClick={onInspect}>Inspect →</button></>}
        </header>
        <div className="min-h-0 overflow-auto">
          {dual ? <DataView {...second} tree={rightTree} mode={rightMode} path={rightPath} select={choose}/> : !text || pending || error ? <div className="tree-note">
            <div className="tree-sketch" aria-hidden="true"><i/><i/><i/><i/></div>
            {!text ? "Tree updates as you type" : pending ? "Checking JSON…" : "Fix the syntax error to update the tree"}
          </div> : text.trim() === "null" ? <code className="block p-4">null</code> : React.isValidElement(children) ? React.cloneElement(children, {key: documentId + ":" + tree.revision, expanded: tree.expanded, onSelect:highlight}) : children}
        </div>
      </section>}
    </div>
  );
}

