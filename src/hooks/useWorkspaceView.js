import { useState, useCallback } from "react";
import { usePaletteShortcut } from "./usePaletteShortcut";
import { useNavigate, useSearchParams } from "react-router-dom";

export function useWorkspaceView() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  usePaletteShortcut(openPalette);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [workspaceTab, setWorkspaceTab] = useState(() => ["compare", "query", "redact"].includes(searchParams.get("tab")) ? searchParams.get("tab") : "editor");
  const [editorMode, setEditorMode] = useState(() => window.innerWidth >= 850 ? "split" : "code");
  const [compareMode, setCompareMode] = useState("text");
  const sourceVisible = editorMode === "code" || editorMode === "split";
  function resetView() {
    setWorkspaceTab("editor");

    setEditorMode("code");
    setCompareMode("text");
  }

  return { paletteOpen, closePalette, openPalette, navigate, workspaceTab, setWorkspaceTab, editorMode,
    setEditorMode, compareMode, setCompareMode, sourceVisible, resetView };
}
