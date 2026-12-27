import React, { useRef, useState, useImperativeHandle } from "react";
import { conversions } from "../developerTools";
import { downloadText } from "../workbenchOperations";

export function Studio({ controller, text, history, closed, restore, reopen, copy }) {
  const dialog = useRef();
  const [tool, change] = useState("TypeScript");
  const [input, edit] = useState("");
  const [output, show] = useState("");
  const [error, report] = useState("");
  const [versions, browse] = useState(false);
  function launch(historyMode) {
    browse(historyMode);
    edit(tool.startsWith("JWT") ? "" : text);
    show("");
    report("");
    dialog.current.showModal();
  }
  function convert() {
    try { show(conversions[tool](input)); report(""); }
    catch (e) { report(e.message); show(""); }
  }
  useImperativeHandle(controller, () => launch);
  return (
    <dialog className="studio" ref={dialog} aria-label={versions ? "Document history" : "Developer utilities"}>
      <button className="float-right" onClick={() => dialog.current.close()}>Close</button>
      {versions ? <>
        <h2>Session history</h2>
        <p>Recent edits to this tab · newest first</p>
        {!history.length && <p>No earlier versions</p>}
        {history.map((value,i) => <button key={i} className="entry" onClick={() => {
          restore(value); dialog.current.close();
        }}>Restore #{history.length-i} · {value.slice(0,90) || "Empty document"}</button>)}
        <h2>Recently closed</h2>
        {!closed.length && <p>No closed tabs</p>}
        {closed.map((doc,i) => <button className="entry" key={i} onClick={() => {
          reopen(doc,i); dialog.current.close();
        }}>Reopen {doc.name} · {doc.text.slice(0,70)}</button>)}
      </> : <>
        <h2>Developer utilities</h2>
        <select aria-label="Conversion" value={tool} onChange={e => {
          change(e.target.value); show(""); report("");
        }}>{Object.keys(conversions).map(name => <option key={name}>{name}</option>)}</select>
        {tool.startsWith("JWT") && <p>Decoded locally. Signature and claims are not verified.</p>}
        <textarea aria-label="Input" placeholder="Paste input here" value={input} onChange={e => { edit(e.target.value); show(""); report(""); }}/>
        <button onClick={convert}>Run</button>
        {error && <p role="alert">{error}</p>}
        <textarea aria-label="Output" placeholder="Output" readOnly value={output}/>
        <button disabled={!output} onClick={() => copy(output,"utility")}>Copy output</button>
        <button disabled={!output} onClick={() => downloadText(tool === "TypeScript" ? "types.ts" : tool.endsWith("CSV") ? "data.csv" : "result.txt",output,"text/plain")}>Download</button>
        <button disabled={!output} onClick={() => { restore(output); dialog.current.close(); }}>Replace active document</button>
      </>}
    </dialog>
  );
}
