import { useRef, useState, useEffect, useCallback } from "react";
import { useDocumentHistory } from "./useDocumentHistory";
import { createDocument } from "../workbenchUtils";

export function useDocuments({ selection, view }) {
  const { setSelectedPath, setSelectedPaths } = selection;
  const { setWorkspaceTab, setEditorMode } = view;
  const leftFileRef = useRef(null);
  const rightFileRef = useRef(null);
  const [documents, setDocuments] = useState([{ id: "document-1", name: "Document 1.json", text: "" }]);
  const [activeDocumentId, setActiveDocumentId] = useState("document-1");
  const { leftText, setLeftText, history, setHistory, future, setFuture, closed, setClosed, versions, commitText, commitValue, updateLeftTextFromEditor, undo, redo } = useDocumentHistory(activeDocumentId);
  const [rightText, setRightText] = useState("");
  const [rightDocumentId, setRightDocumentId] = useState("");
  const activeDocument = documents.find((document) => document.id === activeDocumentId) || documents[0];
  useEffect(() => {
    if (!rightDocumentId) return;
    if (rightDocumentId === activeDocumentId) {
      setRightDocumentId("");
      return;
    }
    const selectedDocument = documents.find((document) => document.id === rightDocumentId);
    if (!selectedDocument) {
      setRightDocumentId("");
      return;
    }
    setRightText(selectedDocument.text);
  }, [activeDocumentId, documents, rightDocumentId]);
  const [dropActive, setDropActive] = useState(false);
  const handleEditorDrop = useCallback((event) => {
    event.preventDefault();
    setDropActive(false);
    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      commitText(String(readerEvent.target.result || ""));
      setDocuments((current) => current.map((document) => (
        document.id === activeDocumentId ? { ...document, name: file.name } : document
      )));
    };
    reader.readAsText(file);
  }, [activeDocumentId, commitText]);

  const switchDocument = useCallback((documentId) => {
    const nextDocument = documents.find((document) => document.id === documentId);
    if (!nextDocument || documentId === activeDocumentId) return;
    setDocuments((current) => current.map((document) => (
      document.id === activeDocumentId ? { ...document, text: leftText } : document
    )));
    setActiveDocumentId(documentId);
    setLeftText(nextDocument.text);
    setHistory(versions.current.get(nextDocument.id) || []);
    setFuture([]);
    setSelectedPath("");
    setSelectedPaths(new Set());
  }, [activeDocumentId, documents, leftText, versions, setHistory, setFuture, setLeftText, setSelectedPath, setSelectedPaths]);

  const selectCompareLeftDocument = useCallback((documentId) => {
    if (documentId === activeDocumentId) return;
    if (documentId === rightDocumentId) {
      setRightDocumentId(activeDocumentId);
      setRightText(leftText);
    }
    switchDocument(documentId);
  }, [activeDocumentId, leftText, rightDocumentId, switchDocument]);

  const selectCompareRightDocument = useCallback((documentId) => {
    setRightDocumentId(documentId);
    if (!documentId) return;
    const selectedDocument = documents.find((document) => document.id === documentId);
    if (selectedDocument) setRightText(selectedDocument.text);
  }, [documents]);

  const swapCompareSides = useCallback(() => {
    const previousLeftId = activeDocumentId;
    const previousLeftText = leftText;
    if (rightDocumentId) {
      switchDocument(rightDocumentId);
      setRightDocumentId(previousLeftId);
      setRightText(previousLeftText);
      return;
    }
    commitText(rightText);
    setRightText(previousLeftText);
    setRightDocumentId("");
  }, [activeDocumentId, commitText, leftText, rightDocumentId, rightText, switchDocument]);

  const addDocument = useCallback(() => {
    const nextDocument = createDocument(documents.length + 1);
    setDocuments((current) => [
      ...current.map((document) => (
        document.id === activeDocumentId ? { ...document, text: leftText } : document
      )),
      nextDocument,
    ]);
    setActiveDocumentId(nextDocument.id);
    setLeftText("");
    setHistory([]);
    setFuture([]);
    setWorkspaceTab("editor");
    setEditorMode(mode => mode === "split" ? mode : "code");
  }, [activeDocumentId, documents.length, leftText, setHistory, setFuture, setLeftText, setEditorMode, setWorkspaceTab]);

  const closeDocument = useCallback((documentId) => {
    const index = documents.findIndex((document) => document.id === documentId);
    if (index < 0) return;
    const removed = documents[index];
    setClosed(items => [removed, ...items].slice(0,10));
    versions.current.delete(documentId);
    if (documents.length === 1) {
      setHistory([]);
      setFuture([]);
      const freshDocument = createDocument(1);
      setDocuments([freshDocument]);
      setActiveDocumentId(freshDocument.id);
      setLeftText("");
      return;
    }
    const nextDocuments = documents.filter((document) => document.id !== documentId);
    setDocuments(nextDocuments);
    if (documentId === activeDocumentId) {
      const nextDocument = nextDocuments[Math.min(index, nextDocuments.length - 1)];
      setActiveDocumentId(nextDocument.id);
      setLeftText(nextDocument.text);
      setHistory(versions.current.get(nextDocument.id) || []);
      setFuture([]);
    }
  }, [activeDocumentId, documents, versions, setClosed, setHistory, setFuture, setLeftText]);

  const readFile = (event, target) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      if (target === "left") {
        commitText(String(readerEvent.target.result || ""));
        setDocuments((current) => current.map((document) => (
          document.id === activeDocumentId ? { ...document, name: file.name } : document
        )));
      } else {
        setRightDocumentId("");
        setRightText(String(readerEvent.target.result || ""));
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };
  function reopenDocument(doc, index) {
    setDocuments(items => [...items,doc]);
    setActiveDocumentId(doc.id);
    setLeftText(doc.text);
    setHistory([]);
    setFuture([]);
    setSelectedPath("");
    setClosed(items => items.filter((_,i) => i !== index));
  }
  function updateRightText(value) {
    setRightDocumentId("");
    setRightText(value);
  }
  function resetDocuments() {
    setClosed([]);
    versions.current.clear();
    const freshDocument = createDocument(1);
    setDocuments([freshDocument]);
    setActiveDocumentId(freshDocument.id);
    setLeftText("");
    setRightText("");
    setRightDocumentId("");
    setHistory([]);
    setFuture([]);
  }

  return { leftFileRef, rightFileRef, documents, setDocuments, activeDocumentId, setActiveDocumentId,
    leftText, setLeftText, history, future, closed, commitText, commitValue,
    updateLeftTextFromEditor, undo, redo, rightText, setRightText, rightDocumentId,
    setRightDocumentId, activeDocument, dropActive, setDropActive, handleEditorDrop,
    switchDocument, selectCompareLeftDocument, selectCompareRightDocument, swapCompareSides,
    addDocument, closeDocument, readFile, reopenDocument, updateRightText, resetDocuments };
}
