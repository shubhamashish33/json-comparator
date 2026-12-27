import { useEffect } from "react";
import { downloadText, stringify } from "../workbenchOperations";

export function useWorkspaceShortcuts({ view, docs, processing }) {
  const { workspaceTab } = view;
  const { leftText, activeDocument, addDocument, commitText } = docs;
  const { leftParsed } = processing;
  useEffect(() => {
    const handleShortcut = (event) => {
      if (event.defaultPrevented || document.querySelector('[aria-modal="true"],dialog[open]')) return;
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === "s" && workspaceTab === "editor") {
        event.preventDefault();
        if (leftText) downloadText(activeDocument.name, leftText);
      } else if (key === "n") {
        event.preventDefault();
        addDocument();

      } else if (event.shiftKey && key === "f" && leftParsed.sourceText === leftText && !leftParsed.error && leftParsed.value !== null) {
        event.preventDefault();
        commitText(stringify(leftParsed.value, 2));
      } else if (event.shiftKey && key === "m" && leftParsed.sourceText === leftText && !leftParsed.error && leftParsed.value !== null) {
        event.preventDefault();
        commitText(stringify(leftParsed.value, 0));
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [workspaceTab, activeDocument.name, addDocument, commitText, leftParsed.error, leftParsed.value, leftParsed.sourceText, leftText]);
}
