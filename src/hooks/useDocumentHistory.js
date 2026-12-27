import { useCallback, useEffect, useRef, useState } from "react";
import { HISTORY_TEXT_LIMIT } from "../workbenchConfig";
import { stringify } from "../workbenchOperations";

export function useDocumentHistory(activeDocumentId) {
  const [leftText, setLeftText] = useState("");
  const directEditActiveRef = useRef(false);
  const directEditTimerRef = useRef(null);
  const [history, setHistory] = useState([]);
  const [closed, setClosed] = useState([]);
  const versions = useRef(new Map());
  useEffect(() => {
    versions.current.set(activeDocumentId, history);
  }, [activeDocumentId, history]);
  useEffect(() => {
    directEditActiveRef.current = false;
  }, [activeDocumentId]);
  const [future, setFuture] = useState([]);
  useEffect(() => () => {
    if (directEditTimerRef.current) window.clearTimeout(directEditTimerRef.current);
  }, []);

  const commitText = useCallback((nextText, { recordHistory = true } = {}) => {
    if (nextText === leftText) return;
    if (recordHistory && leftText.length <= HISTORY_TEXT_LIMIT) setHistory((current) => [leftText, ...current].slice(0, 20));
    else if (recordHistory) setHistory([]);
    setFuture([]);
    setLeftText(nextText);
    directEditActiveRef.current = false;
    if (directEditTimerRef.current) window.clearTimeout(directEditTimerRef.current);
  }, [leftText]);

  const commitValue = useCallback((nextValue) => {
    commitText(stringify(nextValue, 2));
  }, [commitText]);

  const updateLeftTextFromEditor = useCallback((nextText) => {
    if (!directEditActiveRef.current) {
      if (leftText.length <= HISTORY_TEXT_LIMIT) setHistory((current) => [leftText, ...current].slice(0, 20));
      else setHistory([]);
      setFuture([]);
      directEditActiveRef.current = true;
    }
    setLeftText(nextText);
    if (directEditTimerRef.current) window.clearTimeout(directEditTimerRef.current);
    directEditTimerRef.current = window.setTimeout(() => {
      directEditActiveRef.current = false;
    }, 1000);
  }, [leftText]);

  const undo = () => {
    const [previous, ...rest] = history;
    if (previous === undefined) return;
    if (leftText.length <= HISTORY_TEXT_LIMIT) setFuture((current) => [leftText, ...current].slice(0, 20));
    else setFuture([]);
    setLeftText(previous);
    setHistory(rest);
    directEditActiveRef.current = false;
  };

  const redo = () => {
    const [next, ...rest] = future;
    if (next === undefined) return;
    if (leftText.length <= HISTORY_TEXT_LIMIT) setHistory((current) => [leftText, ...current].slice(0, 20));
    else setHistory([]);
    setLeftText(next);
    setFuture(rest);
    directEditActiveRef.current = false;
  };

  return { leftText, setLeftText, history, setHistory, future, setFuture, closed, setClosed, versions, commitText, commitValue, updateLeftTextFromEditor, undo, redo };
}
