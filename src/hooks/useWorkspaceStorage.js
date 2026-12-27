import { useState, useEffect } from "react";
import { shouldRememberWorkspace } from "../workspacePrivacy";
import { STORAGE_KEYS, defaultSettings, STORAGE_TEXT_LIMIT } from "../workbenchConfig";
import { safeSetStorage, safeSetStorageJSON } from "../workbenchOperations";

export function useWorkspaceStorage({ docs, compare, schema }) {
  const { setDocuments, setActiveDocumentId, setLeftText, setRightText, activeDocumentId, leftText,
    rightText, documents } = docs;
  const { setSettings, settings } = compare;
  const { setSchemaText, setSchemaEnabled, schemaText, schemaEnabled } = schema;
  const [storageNotice, setStorageNotice] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [rememberWorkspace, setRemember] = useState(shouldRememberWorkspace);
  useEffect(() => {
    try {
      if (!shouldRememberWorkspace()) return;
      const storedDocuments = JSON.parse(localStorage.getItem(STORAGE_KEYS.documents) || "null");
      const storedActiveId = localStorage.getItem(STORAGE_KEYS.activeDocument);
      if (Array.isArray(storedDocuments) && storedDocuments.length) {
        const restoredActiveId = storedDocuments.some((document) => document.id === storedActiveId)
          ? storedActiveId
          : storedDocuments[0].id;
        setDocuments(storedDocuments);
        setActiveDocumentId(restoredActiveId);
        setLeftText(storedDocuments.find((document) => document.id === restoredActiveId)?.text || "");
      } else {
        const legacyText = localStorage.getItem(STORAGE_KEYS.left) || "";
        setLeftText(legacyText);
        setDocuments([{ id: "document-1", name: "Document 1.json", text: legacyText }]);
      }
      setRightText(localStorage.getItem(STORAGE_KEYS.right) || "");
      setSettings({ ...defaultSettings, ...JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || "{}") });
      setSchemaText(localStorage.getItem(STORAGE_KEYS.schema) || "");
      setSchemaEnabled(localStorage.getItem(STORAGE_KEYS.schemaEnabled) === "true");
    } catch {
      // Ignore corrupted local storage.
    } finally {
      setStorageReady(true);
    }
  }, [setLeftText, setDocuments, setActiveDocumentId, setRightText, setSettings, setSchemaText, setSchemaEnabled]);

  useEffect(() => {
    if (!storageReady) return;
    setDocuments((current) => current.map((document) => (
      document.id === activeDocumentId ? { ...document, text: leftText } : document
    )));
  }, [activeDocumentId, leftText, storageReady, setDocuments]);
  useEffect(() => {
    if (!storageReady) return;
    if (!rememberWorkspace) return;
    const leftStored = safeSetStorage(STORAGE_KEYS.left, leftText);
    const rightStored = safeSetStorage(STORAGE_KEYS.right, rightText);
    safeSetStorageJSON(STORAGE_KEYS.settings, settings);
    const documentsSize = documents.reduce((total, document) => total + document.text.length, 0);
    if (documentsSize <= STORAGE_TEXT_LIMIT) safeSetStorageJSON(STORAGE_KEYS.documents, documents);
    else { try { localStorage.removeItem(STORAGE_KEYS.documents); } catch { /* Storage unavailable. */ } }
    safeSetStorage(STORAGE_KEYS.activeDocument, activeDocumentId);
    safeSetStorage(STORAGE_KEYS.schema, schemaText);
    safeSetStorage(STORAGE_KEYS.schemaEnabled, String(schemaEnabled));
    if ((leftText && !leftStored) || (rightText && !rightStored)) {
      setStorageNotice(`Large JSON is kept in memory only and will not be restored after refresh. ${Date.now()}`);
    } else {
      setStorageNotice("");
    }
  }, [activeDocumentId, documents, leftText, rightText, schemaEnabled, schemaText, settings, storageReady, rememberWorkspace]);
  useEffect(() => {
    if (!storageNotice) return undefined;
    const timer = window.setTimeout(() => setStorageNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [storageNotice]);

  return { storageNotice, setStorageNotice, rememberWorkspace, setRemember };
}
