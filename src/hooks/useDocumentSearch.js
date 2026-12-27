import { useRef, useState, useMemo, useEffect } from "react";
import { useDebounce } from "./useDebounce";
import { replaceJsonMatches } from "../workbenchUtils";

export function useDocumentSearch({ processing, view, selection, docs }) {
  const { leftParsed, runWorkerTask } = processing;
  const { setEditorMode } = view;
  const { selectPath, selectedPath } = selection;
  const { commitValue } = docs;
  const searchInputRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchScope, setSearchScope] = useState("all");
  const [replaceText, setReplaceText] = useState("");
  const [replaceNotice, setReplaceNotice] = useState("");
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [searchResult, setSearchResult] = useState({ matches: [], visited: 0, truncated: false, status: "idle" });
  const debouncedSearchTerm = useDebounce(searchTerm, 250);
  const matches = useMemo(() => new Set(searchResult.matches), [searchResult.matches]);
  const searchMatches = searchResult.matches || [];
  useEffect(() => {
    let stale = false;
    if (leftParsed.error || leftParsed.value === null || debouncedSearchTerm.length < 2) {
      setSearchResult({ matches: [], visited: 0, truncated: false, status: "idle" });
      return () => {
        stale = true;
      };
    }

    setSearchResult((current) => ({ ...current, status: "working" }));
    runWorkerTask("search", { value: leftParsed.value, term: debouncedSearchTerm, scope: searchScope }, () => {
      if (!stale) setSearchResult((current) => ({ ...current, status: "working" }));
    })
      .then((result) => {
        if (!stale) setSearchResult({ ...result, status: "done" });
      })
      .catch((error) => {
        if (!stale && error.message !== "Canceled") setSearchResult({ matches: [], visited: 0, truncated: false, status: "error" });
      });

    return () => {
      stale = true;
    };
  }, [debouncedSearchTerm, leftParsed.error, leftParsed.value, runWorkerTask, searchScope]);

  useEffect(() => {
    setActiveSearchIndex(0);
  }, [debouncedSearchTerm, searchMatches.length]);

  const jumpToSearchMatch = (index) => {
    if (!searchMatches.length) return;
    const nextIndex = (index + searchMatches.length) % searchMatches.length;
    const path = searchMatches[nextIndex] === "root" ? "" : searchMatches[nextIndex];
    setActiveSearchIndex(nextIndex);
    setEditorMode("tree");
    selectPath(path);
  };

  const handleSearchKeyDown = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const currentMatch = searchMatches[activeSearchIndex] === "root" ? "" : searchMatches[activeSearchIndex];
    const offset = selectedPath === currentMatch ? 1 : 0;
    jumpToSearchMatch(event.shiftKey ? activeSearchIndex - 1 : activeSearchIndex + offset);
  };

  const replaceAllMatches = () => {
    if (leftParsed.error || leftParsed.value === null || !searchTerm.trim()) return;
    const result = replaceJsonMatches(leftParsed.value, searchTerm, replaceText, searchScope);
    if (!result.count) {
      setReplaceNotice("No replaceable string or key matches.");
      return;
    }
    commitValue(result.value);
    setReplaceNotice(`${result.count} replacement${result.count === 1 ? "" : "s"} applied. Undo is available.`);
  };
  function resetSearch() {
    setSearchTerm("");
    setSearchScope("all");
    setReplaceText("");
    setReplaceNotice("");
    setSearchExpanded(false);
    setActiveSearchIndex(0);
  }

  return { searchInputRef, searchTerm, setSearchTerm, searchScope, setSearchScope, replaceText,
    setReplaceText, replaceNotice, searchExpanded, setSearchExpanded, activeSearchIndex,
    searchResult, setSearchResult, debouncedSearchTerm, matches, searchMatches,
    jumpToSearchMatch, handleSearchKeyDown, replaceAllMatches, resetSearch };
}
