import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useComparisonView } from "./useComparisonView";
import { COMPARE_WORKER_TIMEOUT_MS } from "../workbenchConfig";

export function useComparison({ leftText, rightText, leftParsed, rightParsed, settings, isParsingPending, useLightweightCompareEditor, runWorkerTask, setCompareMode, setWorkspaceTab, setSelectedPath }) {
  const [compareStatus, setCompareStatus] = useState({ busy: false, label: "Idle", progress: 0 });
  const [comparison, setComparison] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const compareInputsRef = useRef();
  compareInputsRef.current = { leftText, rightText, settings };
  const compareRequestRef = useRef(0);

  useEffect(() => {
    // Structural results belong to the exact inputs and settings compared.
    compareRequestRef.current += 1;
    setComparison([]);
    setActiveDiffIndex(0);
    setCompareStatus({ busy: false, label: "Idle", progress: 0 });
  }, [leftText, rightText, settings]);
  const [navigation, setNavigation] = useState(0);
  const [activeDiffIndex, setActiveDiffIndex] = useState(0);
  const isCompareReady =
    !isParsingPending &&
    !leftParsed.error &&
    !rightParsed.error &&
    Boolean(leftText.trim() && rightText.trim());
  const filteredComparison = useMemo(() => comparison.filter((diff) => filterType === "all" || diff.type === filterType), [comparison, filterType]);
  const leftMatches = useMemo(() => new Set(filteredComparison.map(d => d.leftPath).filter(Boolean)), [filteredComparison]);
  const rightMatches = useMemo(() => new Set(filteredComparison.map(d => d.rightPath).filter(Boolean)), [filteredComparison]);
  const activeDiff = filteredComparison[activeDiffIndex] || null;
  const clearComparisonResult = () => {
    compareRequestRef.current++;
    setComparison([]);
    setActiveDiffIndex(0);
    setSelectedPath("");
    setCompareStatus({ busy: false, label: "Idle", progress: 0 });
  };

  const runCompare = async () => {
    if (!isCompareReady) {
      setCompareStatus({
        busy: false,
        label: isParsingPending ? "Waiting for JSON parsing to finish" : "Add two valid JSON documents",
        progress: 0,
      });
      return;
    }
    const request = ++compareRequestRef.current;
    const inputs = compareInputsRef.current;
    const isCurrent = () => request === compareRequestRef.current &&
      inputs.leftText === compareInputsRef.current.leftText &&
      inputs.rightText === compareInputsRef.current.rightText &&
      inputs.settings === compareInputsRef.current.settings;
    setCompareStatus({ busy: true, label: "Queued compare", progress: 5 });
    setWorkspaceTab("compare");
    try {
      const diffs = await runWorkerTask("diff", { left: leftParsed.value, right: rightParsed.value, settings }, (progress) => {
        if (isCurrent()) setCompareStatus({ busy: true, ...progress });
      }, COMPARE_WORKER_TIMEOUT_MS);
      if (!isCurrent()) return;
      setComparison(diffs);
      setActiveDiffIndex(0);
      setCompareStatus({
        busy: false,
        label: useLightweightCompareEditor ? "Compared in large-file tree mode" : "Ready",
        progress: 100,
      });
    } catch (error) {
      if (isCurrent() && error.message !== "Canceled") setCompareStatus({ busy: false, label: error.message || "Compare failed", progress: 0 });
    }
  };

  const selectComparisonView = useComparisonView({
    setMode: setCompareMode,
    parsing: isParsingPending,
    busy: compareStatus.busy,
    complete: compareStatus.progress === 100,
    runCompare,
  });

  const moveDiff = (direction) => {
    if (!filteredComparison.length) return;
    const nextIndex = (activeDiffIndex + direction + filteredComparison.length) % filteredComparison.length;
    setNavigation(current => current + 1);
    setActiveDiffIndex(nextIndex);
  };

  useEffect(() => {
    setActiveDiffIndex(0);
  }, [filterType]);


  const cancelComparison = useCallback(() => {
    compareRequestRef.current++;
    setCompareStatus({busy:false,label:"Canceled",progress:0});
  }, []);
  return { navigation, comparison, compareStatus, filterType, setFilterType, filteredComparison, activeDiff, activeDiffIndex, leftMatches, rightMatches, runCompare, isCompareReady, selectComparisonView, moveDiff, clearComparisonResult, cancelComparison };
}
