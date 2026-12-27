import { useState } from "react";
import { defaultSettings } from "../workbenchConfig";
import { useComparison } from "./useComparison";

export function useWorkspaceComparison({ docs, processing, view, selection }) {
  const { leftText, rightText, commitText, setRightDocumentId, setRightText } = docs;
  const { leftParsed, rightParsed, isParsingPending, useLightweightCompareEditor, runWorkerTask } = processing;
  const { setCompareMode, setWorkspaceTab } = view;
  const { setSelectedPath } = selection;
  const [settings, setSettings] = useState(defaultSettings);
  const {
    navigation, comparison, compareStatus, filterType, setFilterType, filteredComparison, activeDiff,
    activeDiffIndex, leftMatches, rightMatches, runCompare, isCompareReady,
    selectComparisonView, moveDiff, clearComparisonResult, cancelComparison
  } = useComparison({
    leftText, rightText, leftParsed, rightParsed, settings, isParsingPending,
    useLightweightCompareEditor, runWorkerTask, setCompareMode, setWorkspaceTab, setSelectedPath
  });
  const clearLeftComparison = () => {
    commitText("");
    clearComparisonResult();
    setCompareMode("text");
  };

  const clearRightComparison = () => {
    setRightDocumentId("");
    setRightText("");
    clearComparisonResult();
    setCompareMode("text");
  };
  function resetCompare() {
    setSettings(defaultSettings);
    clearComparisonResult();
    setFilterType("all");
  }

  return { settings, setSettings, navigation, comparison, compareStatus, filterType, setFilterType,
    filteredComparison, activeDiff, activeDiffIndex, leftMatches, rightMatches, runCompare,
    isCompareReady, selectComparisonView, moveDiff, cancelComparison, clearLeftComparison,
    clearRightComparison, resetCompare };
}
