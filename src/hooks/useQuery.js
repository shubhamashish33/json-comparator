import { useEffect, useRef, useState } from "react";
import jmespath from "jmespath";
import { getValueAtPath } from "../engine/paths";
import { parseJSONDetailed } from "../engine/parser";
import { clone, stringify } from "../workbenchOperations";

export function useQuery({ active, documentId, ready, value, commitValue }) {
  const [query, setQuery] = useState("");
  const [queryLanguage, setQueryLanguage] = useState("jmespath");
  const [transformCode, setTransformCode] = useState("return value;");
  const [queryResult, setQueryResult] = useState("");
  const [fetchUrl, setFetchUrl] = useState("");
  const request = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => request.current?.abort(), [active, documentId, commitValue]);

  useEffect(() => {
    setQueryResult("");
    if (!active || !ready) return;
    timer.current = window.setTimeout(() => {
      try {
        const expression = query.trim();
        const result = !expression ? value : queryLanguage === "jmespath"
          ? jmespath.search(value, expression) : getValueAtPath(value, expression);
        setQueryResult(stringify(result ?? null));
      } catch (error) {
        setQueryResult("Query failed: " + error.message);
      }
    }, 120);
    return () => window.clearTimeout(timer.current);
  }, [active, ready, value, query, queryLanguage, documentId]);

  async function fetchRemote() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    window.clearTimeout(timer.current);
    try {
      const response = await fetch(fetchUrl, { signal: controller.signal });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const text = await response.text();
      if (controller.signal.aborted) return;
      const parsed = parseJSONDetailed(text);
      if (parsed.error || !text.trim()) throw new Error(parsed.error?.message || "Empty response");
      commitValue(parsed.value);
      setFetchUrl("");
    } catch (error) {
      if (!controller.signal.aborted) setQueryResult("Fetch failed: " + error.message);
    }
  }

  function runTransform() {
    if (!ready) return;
    window.clearTimeout(timer.current);
    try {
      // eslint-disable-next-line no-new-func
      const transform = new Function("value", "clone", transformCode);
      setQueryResult(stringify(transform(clone(value), clone)) ?? "");
    } catch (error) {
      setQueryResult("Transform failed: " + error.message);
    }
  }

  function resetQuery() {
    request.current?.abort();
    setQuery("");
    setQueryLanguage("jmespath");
    setTransformCode("return value;");
    setQueryResult("");
    setFetchUrl("");
  }

  return {
    resetQuery,
    panel: { query, setQuery, queryLanguage, setQueryLanguage, transformCode, setTransformCode,
      queryResult: ready || queryResult.startsWith("Fetch failed:") ? queryResult : "",
      fetchUrl, setFetchUrl, fetchRemote, runTransform, commitValue, ready }
  };
}
