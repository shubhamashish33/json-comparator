import { ShieldCheck, Upload } from "lucide-react";
import { ToolbarButton, ErrorMessage } from "./WorkbenchControls";
import { redactionSample } from "../workbenchConfig";
import { SanitizerOptions } from "./SanitizerOptions";
import Editor from "@monaco-editor/react";
import { SanitizerPreview } from "./SanitizerPreview";

export function SanitizerWorkspace({ sanitizer, docs, processing, copyText, copied }) {
  const { pasteRedactionJSON, setRedactionPreview, setRedactionNotice, redactionNotice, runRedaction } = sanitizer;
  const { leftFileRef, commitValue, commitText, leftText, updateLeftTextFromEditor } = docs;
  const { validJSON, leftParsed } = processing;

  return (
    <section className="space-y-3">
      <div className="border border-slate-800 bg-[#101419] p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
              <h1 className="text-base font-semibold text-white">Remove secrets before sharing JSON</h1>
            </div>
            <p className="mt-2 max-w-3xl text-xs leading-5 text-slate-400">
              Paste or import JSON, redact detected credentials, then copy or download the safe result. Everything stays in this browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ToolbarButton onClick={pasteRedactionJSON}>Paste JSON</ToolbarButton>
            <ToolbarButton onClick={() => leftFileRef.current?.click()}><Upload className="h-4 w-4" />Import file</ToolbarButton>
            <ToolbarButton onClick={() => {
              commitValue(redactionSample);
              setRedactionPreview(null);
              setRedactionNotice("");
            }}>Use example</ToolbarButton>
            <ToolbarButton onClick={() => {
              commitText("");
              setRedactionPreview(null);
              setRedactionNotice("");
            }}>Clear</ToolbarButton>
          </div>
        </div>
      </div>

      <SanitizerOptions sanitizer={sanitizer}/>

      {redactionNotice && (
        <div className="border border-yellow-900 bg-yellow-950/20 px-3 py-2 text-xs text-yellow-200">{redactionNotice}</div>
      )}

      <div className="grid gap-3 xl:grid-cols-2">
        <div className="min-w-0 border border-slate-800 bg-[#101419]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-white">1. Source JSON</h2>
              <p className="mt-1 text-xs text-slate-500">Paste directly below or use Import file.</p>
            </div>
            <ToolbarButton onClick={runRedaction} active disabled={!validJSON || leftParsed.value === null}>
              <ShieldCheck className="h-4 w-4" />Redact secrets
            </ToolbarButton>
          </div>
          {leftParsed.error && <div className="p-3"><ErrorMessage error={leftParsed.error} /></div>}
          <div className="h-[34rem]">
            <Editor
              height="100%"
              defaultLanguage="json"
              theme="vs-dark"
              value={leftText}
              onChange={(value) => {
                updateLeftTextFromEditor(value || "");
                setRedactionPreview(null);
                setRedactionNotice("");
              }}
              options={{ minimap: { enabled: false }, fontSize: 13, tabSize: 2, wordWrap: "on", automaticLayout: true, scrollBeyondLastLine: false }}
            />
          </div>
        </div>

        <SanitizerPreview sanitizer={sanitizer} copyText={copyText} copied={copied} docs={docs}/>
      </div>
    </section>
  );
}
