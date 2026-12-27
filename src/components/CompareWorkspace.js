import { CompareToolbar } from "./CompareToolbar";
import { CompareDocuments } from "./CompareDocuments";
import { EditableDiff } from "./EditableDiff";
import { ErrorMessage } from "./WorkbenchControls";
import { ComparisonPane } from "./ComparisonPane";
import { DifferenceSummary } from "./DifferenceSummary";

export function CompareWorkspace({ compare, view, cancelWorkerWork, processing, docs, selection }) {
  const { leftMatches, activeDiff, navigation, rightMatches } = compare;
  const { compareMode } = view;
  const { useLightweightCompareEditor, leftParsed, rightParsed } = processing;
  const { leftText, rightText, updateLeftTextFromEditor, updateRightText, activeDocumentId,
    rightDocumentId } = docs;
  const { selectedPath, selectPath, openContext } = selection;

  return (
    <section className="grid min-w-0 gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <CompareToolbar compare={compare} view={view} cancelWorkerWork={cancelWorkerWork} processing={processing}/>
      <CompareDocuments docs={docs} compare={compare}/>
      {compareMode === "text" && !useLightweightCompareEditor && (
        <div className="min-w-0 overflow-hidden rounded-lg border border-slate-800 xl:col-span-2">
          <EditableDiff left={leftText} right={rightText}
            onLeftChange={updateLeftTextFromEditor}
            onRightChange={updateRightText} />
        </div>
      )}
      {compareMode === "text" && (
        <div className="flex flex-wrap items-start justify-between gap-2 text-xs text-slate-500 xl:col-span-2">
          <span>{useLightweightCompareEditor ? "Large file mode · Text highlighting paused. Use Compare values to inspect changes." : "Edit either side · Text changes highlight automatically. Compare values for structural changes."}</span>
          {leftParsed.error && <ErrorMessage error={{ ...leftParsed.error, message: `Left: ${leftParsed.error.message}` }} />}
          {rightParsed.error && <ErrorMessage error={{ ...rightParsed.error, message: `Right: ${rightParsed.error.message}` }} />}
        </div>
      )}
      {(compareMode === "tree" || useLightweightCompareEditor) && (
      <>
        <ComparisonPane side="Left" docId={activeDocumentId} parsed={leftParsed} text={leftText}
          onChange={updateLeftTextFromEditor} matches={leftMatches} selectedPath={activeDiff ? activeDiff.leftPath || "" : selectedPath}
          mode={compareMode} navigation={navigation} onSelect={selectPath} onContextMenu={openContext}/>
        <ComparisonPane side="Right" docId={rightDocumentId} parsed={rightParsed} text={rightText}
          onChange={updateRightText} matches={rightMatches} selectedPath={activeDiff ? activeDiff.rightPath || "" : selectedPath}
          mode={compareMode} navigation={navigation} onSelect={selectPath} onContextMenu={openContext}/>
      </>
      )}
      <DifferenceSummary compare={compare}/>
    </section>
  );
}
