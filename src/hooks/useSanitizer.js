import { useState, useEffect } from "react";
import { redactSecrets } from "../engine/redaction";

export function useSanitizer({ docs, processing }) {
  const { leftText, commitValue, commitText } = docs;
  const { validJSON, leftParsed } = processing;
  const [redactionOptions, setRedactionOptions] = useState({
    replacement: "[REDACTED]",
    customKeys: "",
    detectValuePatterns: true,
  });
  const [redactionPreview, setRedactionPreview] = useState(null);
  const [redactionNotice, setRedactionNotice] = useState("");
  useEffect(() => {
    setRedactionPreview((current) => current && current.sourceText !== leftText ? null : current);
  }, [leftText]);
  const runRedaction = () => {
    if (!validJSON || leftParsed.value === null) return;
    const result = redactSecrets(leftParsed.value, redactionOptions);
    setRedactionPreview({
      ...result,
      sourceText: leftText,
    });
    setRedactionNotice(result.matches.length ? "" : "No secrets matched the current rules.");
  };

  const updateRedactionOptions = (nextOptions) => {
    setRedactionOptions((current) => ({ ...current, ...nextOptions }));
    setRedactionPreview(null);
    setRedactionNotice("");
  };

  const applyRedaction = () => {
    if (!redactionPreview || redactionPreview.sourceText !== leftText) return;
    commitValue(redactionPreview.value);
    setRedactionPreview(null);
    setRedactionNotice("The source JSON was replaced with the redacted result. Use Undo to restore it.");
  };

  const pasteRedactionJSON = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setRedactionNotice("Clipboard does not contain JSON text.");
        return;
      }
      commitText(text);
      setRedactionPreview(null);
      setRedactionNotice("");
    } catch {
      setRedactionNotice("Clipboard access was blocked. Paste directly into the source editor.");
    }
  };
  function resetSanitizer() {
    setRedactionOptions({
      replacement: "[REDACTED]",
      customKeys: "",
      detectValuePatterns: true,
    });
    setRedactionPreview(null);
    setRedactionNotice("");
  }

  return { redactionOptions, redactionPreview, setRedactionPreview, redactionNotice, setRedactionNotice,
    runRedaction, updateRedactionOptions, applyRedaction, pasteRedactionJSON, resetSanitizer };
}
