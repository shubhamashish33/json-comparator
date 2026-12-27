import { useCallback, useEffect, useRef, useState } from "react";
import { processTask } from "../engine/processing";
import { EMPTY_WORKER_PARSE, WORKER_TIMEOUT_MS } from "../workbenchConfig";

export function useJsonWorker(debouncedLeftText, debouncedRightText) {
  const workerRef = useRef(null);
  const taskIdRef = useRef(0);
  const activeTasksRef = useRef(new Map());
  const [workerStatus, setWorkerStatus] = useState({ busy: false, label: "Idle", progress: 0 });
  const [leftParsed, setLeftParsed] = useState(EMPTY_WORKER_PARSE);
  const [rightParsed, setRightParsed] = useState(EMPTY_WORKER_PARSE);
  const createWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker(new URL("../jsonWorker.js", import.meta.url), { type: "module" });
    worker.onmessage = (event) => {
      const { id, type, result, error, label, progress } = event.data;
      const task = activeTasksRef.current.get(id);
      if (!task) return;

      if (type === "progress") {
        task.onProgress?.({ label, progress });
        setWorkerStatus({ busy: true, label, progress });
        return;
      }

      activeTasksRef.current.delete(id);
      setWorkerStatus(activeTasksRef.current.size ? { busy: true, label: "Finishing work", progress: 90 } : { busy: false, label: "Idle", progress: 0 });
      if (type === "result") task.resolve(result);
      else task.reject(new Error(error?.message || "Worker task failed"));
    };
    worker.onerror = (error) => {
      if (workerRef.current !== worker) return;
      worker.terminate();
      workerRef.current = null;
      activeTasksRef.current.forEach((task) => task.reject(new Error(error.message || "Worker failed")));
      activeTasksRef.current.clear();
      setWorkerStatus({ busy: false, label: "Worker failed", progress: 0 });
    };
    workerRef.current = worker;
    return worker;
  }, []);

  const runWorkerTask = useCallback((task, payload, onProgress, timeoutMs = WORKER_TIMEOUT_MS) => {
    let worker;
    try { worker = createWorker(); }
    catch { return Promise.resolve().then(() => processTask(task,payload)); }
    const id = `${task}-${Date.now()}-${taskIdRef.current += 1}`;
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        activeTasksRef.current.delete(id);
        reject(new Error("Worker timed out"));
        setWorkerStatus(activeTasksRef.current.size ? { busy: true, label: "Finishing work", progress: 90 } : { busy: false, label: "Idle", progress: 0 });
      }, timeoutMs);
      activeTasksRef.current.set(id, {
        resolve: (result) => {
          window.clearTimeout(timer);
          resolve(result);
        },
        reject: (error) => {
          window.clearTimeout(timer);
          reject(error);
        },
        onProgress,
      });
      setWorkerStatus({ busy: true, label: "Queued work", progress: 5 });
      try { worker.postMessage({ id, task, payload }); }
      catch (error) {
        window.clearTimeout(timer);
        activeTasksRef.current.delete(id);
        setWorkerStatus({busy:false,label:"Worker failed",progress:0});
        reject(error);
      }
    });
  }, [createWorker]);

  const cancelWorkerWork = useCallback(() => {
    activeTasksRef.current.forEach((task) => task.reject(new Error("Canceled")));
    activeTasksRef.current.clear();
    workerRef.current?.terminate();
    workerRef.current = null;
    setWorkerStatus({ busy: false, label: "Canceled", progress: 0 });
    setLeftParsed((current) => ({ ...current, status: "idle", label: "Canceled", progress: 0 }));
    setRightParsed((current) => ({ ...current, status: "idle", label: "Canceled", progress: 0 }));
  }, []);

  const parseInWorker = useCallback((text, setParsed) => {
    let stale = false;
    if (!text.trim()) {
      setParsed({ ...EMPTY_WORKER_PARSE, sourceText: text, status: "done", label: "Ready", progress: 100 });
      return () => {
        stale = true;
      };
    }
    setParsed((current) => ({ ...current, status: "queued", label: "Queued parse", progress: 5 }));
    runWorkerTask("parse", { text }, (progress) => {
      if (!stale) setParsed((current) => ({ ...current, status: "working", ...progress }));
    })
      .then((result) => {
        if (!stale) setParsed({ ...result, sourceText: text, status: "done", label: "Ready", progress: 100 });
      })
      .catch((error) => {
        if (stale || error.message === "Canceled") return;
        const parsed = processTask("parse",{text});
        setParsed({ ...parsed, sourceText:text, status:parsed.error ? "error" : "done",
          label:parsed.error ? "Invalid JSON" : "Ready", progress:100 });
      });
    return () => {
      stale = true;
    };
  }, [runWorkerTask]);

  useEffect(() => parseInWorker(debouncedLeftText, setLeftParsed), [debouncedLeftText, parseInWorker]);
  useEffect(() => parseInWorker(debouncedRightText, setRightParsed), [debouncedRightText, parseInWorker]);

  useEffect(() => {
    const tasks = activeTasksRef.current;
    return () => {
      tasks.forEach(task => task.reject(new Error("Canceled")));
      tasks.clear();
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);
  return { leftParsed, rightParsed, workerStatus, runWorkerTask, cancel: cancelWorkerWork };
}
