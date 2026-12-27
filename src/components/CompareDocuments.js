import { CompareDocumentSelector } from "./CompareDocumentSelector";
import { ArrowLeftRight } from "lucide-react";

export function CompareDocuments({ docs, compare }) {
  const { activeDocumentId, documents, selectCompareLeftDocument, leftFileRef, leftText, swapCompareSides,
    rightDocumentId, selectCompareRightDocument, rightFileRef, rightText } = docs;
  const { clearLeftComparison, clearRightComparison } = compare;

  return (
    <div className="grid items-end gap-2 rounded-lg border border-slate-800 bg-[#101419] p-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:col-span-2">
      <CompareDocumentSelector side="Left" value={activeDocumentId} documents={documents} onChange={selectCompareLeftDocument} onOpen={() => leftFileRef.current?.click()} onClear={clearLeftComparison} canClear={Boolean(leftText)} />
      <button
        onClick={swapCompareSides}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-700 px-3 text-xs text-slate-300 hover:border-cyan-700 hover:bg-slate-900 hover:text-cyan-200"
        title="Swap comparison sides"
      >
        <ArrowLeftRight className="h-4 w-4" /><span className="sm:hidden">Swap sides</span>
      </button>
      <CompareDocumentSelector side="Right" value={rightDocumentId} documents={documents.filter((document) => document.id !== activeDocumentId)} onChange={selectCompareRightDocument} onOpen={() => rightFileRef.current?.click()} onClear={clearRightComparison} canClear={Boolean(rightText)} temporary />
    </div>
  );
}
