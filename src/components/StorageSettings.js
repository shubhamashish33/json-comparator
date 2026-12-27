import { ShieldCheck } from "lucide-react";
import { setRememberWorkspace, clearSavedWorkspace } from "../workspacePrivacy";

export function StorageSettings({ storage }) {
  const { rememberWorkspace, setRemember, setStorageNotice } = storage;

  return (
    <details className="storage text-xs text-slate-400">
      <summary><ShieldCheck size={14}/>{rememberWorkspace ? "Local storage on" : "Memory only"}</summary>

      <div className="space-y-3 border-t border-slate-800 p-3">
        <label className="flex items-center gap-2 text-slate-200"><input type="checkbox" checked={rememberWorkspace} onChange={event => { const remember = event.target.checked; setRememberWorkspace(remember); setRemember(remember); setStorageNotice(remember ? "" : "Saved workspace cleared. Download documents before closing this tab."); }} />Remember workspace after refresh</label>
        <p>Turning this off removes this app's saved documents, schema, and settings from browser storage. Open documents remain available until you close or refresh this tab.</p>
        <p>Document processing happens in your browser. Site analytics and editor assets may use network requests. Loading a URL contacts that URL. Secret detection may miss sensitive values; review the output before sharing.</p>
        <button type="button" onClick={() => { clearSavedWorkspace(); setRememberWorkspace(false); setRemember(false); setStorageNotice("Saved workspace cleared. Open documents are kept in memory only."); }} className="rounded border border-slate-700 px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500">Clear saved workspace & stop saving</button>
      </div>
    </details>
  );
}
