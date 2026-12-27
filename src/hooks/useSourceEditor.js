import { useRef, useState, useCallback } from "react";

export function useSourceEditor({ processing, view, docs }) {
  const { leftParsed } = processing;
  const { setWorkspaceTab, setEditorMode } = view;
  const { commitText } = docs;
  const editorRef = useRef(null);
  const [cursorPosition, setCursorPosition] = useState({ lineNumber: 1, column: 1 });
  const handleEditorMount = useCallback((editor) => {
    editorRef.current = editor;
    editor.onDidDispose(() => { if (editorRef.current === editor) editorRef.current = null; });
    editor.focus();
    setCursorPosition(editor.getPosition() || { lineNumber: 1, column: 1 });
    editor.onDidChangeCursorPosition((event) => setCursorPosition(event.position));
  }, []);

  const jumpToParseError = useCallback(() => {
    if (!leftParsed.error?.line) return;
    setWorkspaceTab("editor");
    setEditorMode("code");
    window.setTimeout(() => {
      const position = {
        lineNumber: leftParsed.error.line,
        column: leftParsed.error.column || 1,
      };
      editorRef.current?.setPosition(position);
      editorRef.current?.revealPositionInCenter(position);
      editorRef.current?.focus();
    }, 0);
  }, [leftParsed.error, setWorkspaceTab, setEditorMode]);

  const pasteJSON = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) commitText(text);
    } catch {
      editorRef.current?.focus();
    }
  }, [commitText]);

  return { cursorPosition, handleEditorMount, jumpToParseError, pasteJSON };
}
