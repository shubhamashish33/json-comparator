import { Search } from "lucide-react";
import { SEARCH_RESULT_LIMIT } from "../workbenchConfig";

export function SearchSidebar({ search, processing }) {
  const { searchInputRef, searchTerm, setSearchTerm, handleSearchKeyDown, setSearchExpanded,
    searchExpanded, searchScope, setSearchScope, replaceText, setReplaceText, replaceAllMatches,
    replaceNotice, searchMatches, searchResult, jumpToSearchMatch, activeSearchIndex,
    debouncedSearchTerm } = search;
  const { isParsingPending, workerStatus, leftParsed } = processing;

  return (
    <aside className="rounded-lg border border-slate-800 bg-[#101419] p-3">
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          ref={searchInputRef}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          onFocus={() => setSearchExpanded(true)}
          placeholder="Search JSON"
          className="w-full rounded-md border border-slate-700 bg-[#0b0d10] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-cyan-500"
        />
      </div>
      {searchExpanded && (
        <div className="mb-3 grid gap-2 rounded-md border border-slate-800 bg-[#0b0d10] p-2">
          <select value={searchScope} onChange={(event) => setSearchScope(event.target.value)} className="rounded border border-slate-700 bg-[#101419] px-2 py-2 text-xs text-white">
            <option value="all">Keys and values</option>
            <option value="key">Keys only</option>
            <option value="value">Values only</option>
            <option value="path">Paths only</option>
          </select>
          <div className="flex gap-2">
            <input value={replaceText} onChange={(event) => setReplaceText(event.target.value)} placeholder="Replace with" className="min-w-0 flex-1 rounded border border-slate-700 bg-[#101419] px-2 py-2 text-xs text-white outline-none focus:border-cyan-500" />
            <button onClick={replaceAllMatches} disabled={!searchTerm.trim()} className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40">Replace all</button>
          </div>
          {replaceNotice && <div className="text-[11px] leading-4 text-slate-500">{replaceNotice}</div>}
        </div>
      )}
      {searchMatches.length > 0 && (
        <div className="mb-3 max-h-52 overflow-auto border border-slate-800 bg-[#0b0d10] text-xs">
          <div className="sticky top-0 border-b border-slate-800 bg-[#0b0d10] px-2 py-1.5 text-slate-400">
            {searchMatches.length}{searchResult.truncated ? "+" : ""} matches. Enter jumps.
          </div>
          {searchMatches.slice(0, 100).map((path, index) => (
            <button
              key={`${path}-${index}`}
              title={path}
              onClick={() => jumpToSearchMatch(index)}
              className={`block w-full truncate px-2 py-1.5 text-left hover:bg-slate-800 ${index === activeSearchIndex ? "bg-cyan-500/15 text-cyan-200" : "text-slate-300"}`}
            >
              {path}
            </button>
          ))}
        </div>
      )}
      <div className="space-y-2 text-xs text-slate-400">
        {isParsingPending && <div className="border border-cyan-900 p-2 text-cyan-200">{workerStatus.label} {workerStatus.progress ? `${workerStatus.progress}%` : ""}</div>}
        <div className="border border-slate-800 p-2">Click selects and shows path. Ctrl/Cmd/Shift click toggles multi-select.</div>
        <div className="border border-slate-800 p-2">Right-click any node for add, edit, duplicate, copy, and remove actions.</div>
        <div className={`border p-2 ${leftParsed.error ? "border-red-900 text-red-200" : "border-emerald-900 text-emerald-200"}`}>{leftParsed.error ? "Invalid JSON" : `${leftParsed.index?.visited || 0}${leftParsed.index?.truncated ? "+" : ""} indexed nodes`}</div>
        {debouncedSearchTerm.length === 1 && <div className="border border-yellow-900 p-2 text-yellow-200">Search starts after 2 characters.</div>}
        {searchResult.status === "working" && <div className="border border-cyan-900 p-2 text-cyan-200">Searching in worker...</div>}
        {searchResult.truncated && <div className="border border-yellow-900 p-2 text-yellow-200">Showing first {SEARCH_RESULT_LIMIT} search matches.</div>}
      </div>
    </aside>
  );
}
