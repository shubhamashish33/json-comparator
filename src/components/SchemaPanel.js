import { jsonPointerToPath } from "../workbenchUtils";
import { CheckCircle2 } from "lucide-react";

export function SchemaPanel({ schema }) {
  const { schemaEnabled, setSchemaEnabled, schemaText, setSchemaText, schemaInputError, schemaErrors,
    jumpToSchemaError } = schema;

  return (
    <section className="mb-3 grid gap-3 rounded-lg border border-slate-800 bg-[#101419] p-3 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">JSON Schema validation</h2>
            <p className="mt-1 text-xs text-slate-500">Paste a JSON Schema to validate the active document locally.</p>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={schemaEnabled} onChange={(event) => setSchemaEnabled(event.target.checked)} className="accent-cyan-400" />
            Enabled
          </label>
        </div>
        <textarea
          value={schemaText}
          onChange={(event) => setSchemaText(event.target.value)}
          placeholder={'{\n  "type": "object",\n  "required": ["id"]\n}'}
          rows={8}
          className="w-full rounded-md border border-slate-700 bg-[#0b0d10] p-3 font-mono text-xs text-slate-200 outline-none focus:border-cyan-500"
        />
      </div>
      <div className="max-h-64 overflow-auto rounded-md border border-slate-800 bg-[#0b0d10] p-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Problems</div>
        {schemaInputError ? (
          <div className="text-xs leading-5 text-red-300">{schemaInputError}</div>
        ) : !schemaEnabled ? (
          <div className="text-xs leading-5 text-slate-500">Enable validation after adding a schema.</div>
        ) : schemaErrors.length ? schemaErrors.map((error, index) => (
          <button key={`${error.instancePath}-${index}`} onClick={() => jumpToSchemaError(error)} className="mb-2 block w-full rounded border border-red-900/60 bg-red-950/20 p-2 text-left text-xs hover:border-red-700">
            <code className="text-red-200">{jsonPointerToPath(error.instancePath) || "root"}</code>
            <span className="mt-1 block text-red-300/80">{error.message}</span>
          </button>
        )) : (
          <div className="flex items-center gap-2 text-xs text-emerald-300"><CheckCircle2 className="h-4 w-4" />Document matches the schema.</div>
        )}
      </div>
    </section>
  );
}
