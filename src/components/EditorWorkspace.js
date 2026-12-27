import { SearchSidebar } from "./SearchSidebar";
import { ErrorMessage } from "./WorkbenchControls";
import { TreePanel } from "./TreePanel";
import { SourceWorkspace } from "./SourceWorkspace";
import { PathsView } from "./PathsView";
import { TableView } from "./TableView";
import { EditorStatus } from "./EditorStatus";

export function EditorWorkspace({ view, search, processing, editor, docs, selection, copyText, nodes, schema }) {
  const { sourceVisible, editorMode } = view;
  const { matches } = search;
  const { leftParsed } = processing;
  const { jumpToParseError } = editor;
  const { activeDocumentId } = docs;
  const { selectedPath, selectedPaths, selectPath, openContext } = selection;

  return (
    <section className={`grid  gap-3 ${sourceVisible ? "" : "xl:grid-cols-[280px_minmax(0,1fr)]"}`}>
      {!sourceVisible && (
      <SearchSidebar search={search} processing={processing}/>
      )}

      <div className="editor-frame relative min-w-0 overflow-hidden rounded-lg border border-slate-800 bg-[#101419]">
        {leftParsed.error && <div className="p-3"><ErrorMessage error={leftParsed.error} onJump={jumpToParseError} /></div>}
        {editorMode === "tree" && !leftParsed.error && (
          <TreePanel key={activeDocumentId} value={leftParsed.value} selectedPath={selectedPath} selectedPaths={selectedPaths} matches={matches} onSelect={selectPath} onContextMenu={openContext} />
        )}
        {sourceVisible && (
          <SourceWorkspace docs={docs} processing={processing} selection={selection} copyText={copyText} view={view} editor={editor} search={search}/>
        )}
        {editorMode === "text" && (
          <PathsView processing={processing} selection={selection} nodes={nodes}/>
        )}
        {editorMode === "table" && (
          <TableView selection={selection} processing={processing} nodes={nodes}/>
        )}
        <EditorStatus docs={docs} processing={processing} editor={editor} schema={schema} view={view}/>
      </div>
    </section>
  );
}
