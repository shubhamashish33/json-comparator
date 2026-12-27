import { useState, useEffect } from "react";

export function useDocumentSelection() {
  const [selectedPath, setSelectedPath] = useState("");
  const [selectedPaths, setSelectedPaths] = useState(new Set());
  const [contextMenu, setContextMenu] = useState(null);
  useEffect(() => {
    const close = () => setContextMenu(null);
    window.addEventListener("click", close);
    const escape = event => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  const selectPath = (path, event) => {
    setSelectedPath(path);
    setContextMenu(null);
    setSelectedPaths((current) => {
      if (event?.ctrlKey || event?.metaKey || event?.shiftKey) {
        const next = new Set(current);
        if (next.has(path)) next.delete(path);
        else next.add(path);
        return next;
      }
      return new Set(path ? [path] : []);
    });
  };
  const openContext = (path, event) => {
    event.preventDefault();
    setSelectedPath(path);
    setSelectedPaths((current) => current.has(path) ? current : new Set(path ? [path] : []));
    setContextMenu({ path, x: event.clientX, y: event.clientY });
  };
  function resetSelection() {
    setSelectedPath("");
    setSelectedPaths(new Set());
    setContextMenu(null);
  }

  return { selectedPath, setSelectedPath, selectedPaths, setSelectedPaths, contextMenu, setContextMenu,
    selectPath, openContext, resetSelection };
}
