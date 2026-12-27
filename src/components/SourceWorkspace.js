import SourcePane from "./SourcePane";
import { stringify } from "../workbenchOperations";
import { sampleLeft } from "../workbenchConfig";
import { TreeView } from "./TreeView";

export function SourceWorkspace({ docs, processing, selection, copyText, view, editor, search }) {
  const { dropActive, setDropActive, handleEditorDrop, activeDocumentId, rightText, updateRightText,
    leftText, updateLeftTextFromEditor, leftFileRef, commitText } = docs;
  const { leftParsed, rightParsed } = processing;
  const { selectPath, selectedPath, selectedPaths, openContext } = selection;
  const { setWorkspaceTab, editorMode, setEditorMode } = view;
  const { handleEditorMount, pasteJSON } = editor;
  const { matches } = search;

  return (
    <div
      className={`relative ${dropActive ? "ring-2 ring-inset ring-cyan-400" : ""}`}
      onDragEnter={(event) => { event.preventDefault(); setDropActive(true); }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDropActive(false)}
      onDrop={handleEditorDrop}
    >
      <SourcePane documentId={activeDocumentId} parsed={leftParsed.value} select={selectPath}
        second={{text:rightText, value:rightParsed.value, error:rightParsed.error,
          pending:rightParsed.sourceText !== rightText, copy:() => copyText(rightText,"right"),
          compare:() => setWorkspaceTab("compare"),
          update:updateRightText}}
        text={leftText} onChange={updateLeftTextFromEditor}
        onMount={handleEditorMount} onPaste={pasteJSON}
        onOpen={() => leftFileRef.current?.click()}
        onSample={() => commitText(stringify(sampleLeft, 2))}
        split={editorMode === "split"} path={selectedPath}
        onCopyPath={() => copyText(selectedPath, "path")}
        onInspect={() => setEditorMode("tree")}
        pending={leftParsed.sourceText !== leftText} error={leftParsed.error}
      >
        <TreeView key={activeDocumentId} value={leftParsed.value} selectedPath={selectedPath} selectedPaths={selectedPaths} matches={matches} onSelect={selectPath} onContextMenu={openContext} />
      </SourcePane>
    </div>
  );
}
