import { useWorkspaceView } from "./hooks/useWorkspaceView";
import { useDocumentSelection } from "./hooks/useDocumentSelection";
import { useDocuments } from "./hooks/useDocuments";
import { useDocumentProcessing } from "./hooks/useDocumentProcessing";
import { useTreeActions } from "./hooks/useTreeActions";
import { useDocumentSearch } from "./hooks/useDocumentSearch";
import { useSchemaValidation } from "./hooks/useSchemaValidation";
import { useSourceEditor } from "./hooks/useSourceEditor";
import { useSanitizer } from "./hooks/useSanitizer";
import { useWorkspaceShortcuts } from "./hooks/useWorkspaceShortcuts";
import { useWorkspaceComparison } from "./hooks/useWorkspaceComparison";
import { useWorkspaceStorage } from "./hooks/useWorkspaceStorage";
import { useClipboard } from "./hooks/useClipboard";
import { useQuery } from "./hooks/useQuery";
import { STORAGE_KEYS } from "./workbenchConfig";
import { Analytics } from "@vercel/analytics/react";
import { WorkspaceCommands } from "./components/WorkspaceCommands";
import SiteHeader from "./components/SiteHeader";
import { StorageSettings } from "./components/StorageSettings";
import { ComparisonPresets } from "./components/ComparisonPresets";
import { DocumentTabs } from "./components/DocumentTabs";
import { EditorToolbar } from "./components/EditorToolbar";
import { SelectionActions } from "./components/SelectionActions";
import { SchemaPanel } from "./components/SchemaPanel";
import { EditorWorkspace } from "./components/EditorWorkspace";
import { QueryPanel } from "./components/QueryPanel";
import { SanitizerWorkspace } from "./components/SanitizerWorkspace";
import { CompareWorkspace } from "./components/CompareWorkspace";
import { CopyToast } from "./components/CopyToast";
import { NodeOverlays } from "./components/NodeOverlays";
import { ArrowUp } from "lucide-react";

export default function JSONCompare() {
  const view = useWorkspaceView();
  const selection = useDocumentSelection();
  const docs = useDocuments({ selection, view });
  const processing = useDocumentProcessing({ docs });
  const nodes = useTreeActions({ selection, processing, docs });
  const search = useDocumentSearch({ processing, view, selection, docs });
  const schema = useSchemaValidation({ processing, docs, view, selection });
  const editor = useSourceEditor({ processing, view, docs });
  const sanitizer = useSanitizer({ docs, processing });
  useWorkspaceShortcuts({ view, docs, processing });
  const compare = useWorkspaceComparison({ docs, processing, view, selection });
  const storage = useWorkspaceStorage({ docs, compare, schema });
  const { copied, notification: copyNotification, copyText, dismiss: dismissCopyNotification } = useClipboard();
  const { panel: queryPanel, resetQuery } = useQuery({
    active: view.workspaceTab === "query",
    documentId: docs.activeDocumentId,
    ready: processing.validJSON,
    value: processing.leftParsed.value,
    commitValue: docs.commitValue
  });

  function cancelWorkerWork() {
    processing.cancel();
    compare.cancelComparison();
    search.setSearchResult(current => ({ ...current, status: "idle" }));
  }

  function resetWorkspace() {
    docs.resetDocuments();
    view.resetView();
    selection.resetSelection();
    nodes.resetDialog();
    search.resetSearch();
    resetQuery();
    sanitizer.resetSanitizer();
    compare.resetCompare();
    dismissCopyNotification();
    storage.setStorageNotice("");
    schema.resetSchema();
    Object.values(STORAGE_KEYS).forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore unavailable storage.
      }
    });
  }

  return (
    <div className="workspace-shell">
      <Analytics />
      {view.paletteOpen && <WorkspaceCommands processing={processing} docs={docs} copyText={copyText} view={view} compare={compare} schema={schema} search={search} cancelWorkerWork={cancelWorkerWork} selection={selection}/>}
      <SiteHeader active={view.workspaceTab} change={view.setWorkspaceTab} commands={view.openPalette}/>

      <main id="workspace" className="mx-auto max-w-[120rem] px-3 py-2 sm:px-4">
        <h1 className="sr-only">JSON workspace</h1>
        <StorageSettings storage={storage}/>
        <div className={view.workspaceTab === "compare" ? "mb-3" : "hidden"}>
          <ComparisonPresets settings={compare.settings} onChange={compare.setSettings} remember={storage.rememberWorkspace} />
        </div>
        {view.workspaceTab !== "compare" && (
          <DocumentTabs documents={docs.documents} activeId={docs.activeDocumentId} onSelect={docs.switchDocument}
            onClose={docs.closeDocument} onNew={docs.addDocument}
            onRename={(id, name) => docs.setDocuments(current => current.map(doc => doc.id === id ? { ...doc, name } : doc))}/>
        )}
        {view.workspaceTab === "editor" && <EditorToolbar view={view} docs={docs} processing={processing} copyText={copyText} copied={copied} schema={schema} resetWorkspace={resetWorkspace} cancelWorkerWork={cancelWorkerWork}/>}
        <input ref={docs.leftFileRef} type="file" accept=".json,.jsonc,.txt" className="hidden" onChange={(event) => docs.readFile(event, "left")} />
        <input ref={docs.rightFileRef} type="file" accept=".json,.jsonc,.txt" className="hidden" onChange={(event) => docs.readFile(event, "right")} />
        {view.workspaceTab === "editor" && !view.sourceVisible && processing.leftParsed.value !== null && (
          <SelectionActions selection={selection} nodes={nodes}/>
        )}
        {storage.storageNotice && (
          <div role="status" className="mb-3 rounded-md border border-yellow-900 bg-yellow-950/20 px-3 py-2 text-xs text-yellow-200">
            {storage.storageNotice.replace(/\s\d+$/, "")}
          </div>
        )}
        {view.workspaceTab === "editor" && schema.schemaPanelOpen && <SchemaPanel schema={schema}/>}
        {view.workspaceTab === "editor" && <EditorWorkspace view={view} search={search} processing={processing} editor={editor} docs={docs} selection={selection} copyText={copyText} nodes={nodes} schema={schema}/>}
        {view.workspaceTab === "query" && <QueryPanel {...queryPanel} copyText={copyText} copied={copied}/>}
        {view.workspaceTab === "redact" && <SanitizerWorkspace sanitizer={sanitizer} docs={docs} processing={processing} copyText={copyText} copied={copied}/>}
        {view.workspaceTab === "compare" && <CompareWorkspace compare={compare} view={view} cancelWorkerWork={cancelWorkerWork} processing={processing} docs={docs} selection={selection}/>}
      </main>
      <CopyToast notification={copyNotification} onDismiss={dismissCopyNotification} />
      <NodeOverlays selection={selection} nodes={nodes} docs={docs} processing={processing} copyText={copyText} copied={copied}/>
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        title="Scroll to top"
        className="fixed bottom-4 right-4 z-50 inline-flex h-10 w-10 items-center justify-center border border-slate-700 bg-[#101419] text-slate-200 shadow-xl shadow-black/30 hover:border-cyan-500 hover:text-cyan-300"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}
