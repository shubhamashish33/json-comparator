export const setupTheme = monaco => {
  monaco.editor.defineTheme("workspace", {
    base: "vs-dark", inherit: true, rules: [],
    colors: { "editor.background": "#0c1016", "editor.lineHighlightBackground": "#131c26",
      "editorLineNumber.foreground": "#536578", "editorCursor.foreground": "#22d3ee" }
  });
};

export const editorOptions = { minimap: { enabled: false }, fontSize: 14,
  fontFamily: '"JetBrains Mono Variable", monospace', lineHeight: 23, tabSize: 2,
  wordWrap: "on", automaticLayout: true, scrollBeyondLastLine: false,
  padding: { top: 12 }, lineNumbersMinChars: 3 };
