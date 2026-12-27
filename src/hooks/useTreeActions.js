import { useState } from "react";
import { getValueAtPath, parentPathOf, keyOfPath, formatPath } from "../engine/paths";
import { valueType, stringify, removeAtPath, clearValuesAtPaths, addAtPath, setAtPath } from "../workbenchOperations";

export function useTreeActions({ selection, processing, docs }) {
  const { selectedPath, setContextMenu, setSelectedPath, setSelectedPaths } = selection;
  const { leftParsed } = processing;
  const { commitValue } = docs;
  const [dialog, setDialog] = useState(null);
  const editNode = (path = selectedPath) => {
    if (!leftParsed.value && leftParsed.value !== null) return;
    const value = path ? getValueAtPath(leftParsed.value, path) : leftParsed.value;
    setDialog({
      mode: "edit",
      path,
      parentPath: parentPathOf(path),
      node: {
        key: keyOfPath(path) || "root",
        type: valueType(value),
        raw: valueType(value) === "string" ? value : stringify(value, 2),
      },
    });
    setContextMenu(null);
  };

  const addNode = (parentPath = selectedPath) => {
    setDialog({
      mode: "add",
      parentPath,
      node: { key: "", type: "string", raw: "" },
    });
    setContextMenu(null);
  };

  const removePaths = (paths) => {
    if (!leftParsed.value) return;
    const next = [...paths].sort((a, b) => b.length - a.length).reduce((current, path) => removeAtPath(current, path), leftParsed.value);
    commitValue(next);
    setSelectedPath("");
    setSelectedPaths(new Set());
    setContextMenu(null);
  };

  const clearSelectedValues = (paths) => {
    const targetPaths = new Set([...paths].filter(Boolean));
    if (leftParsed.error || !targetPaths.size) return;
    commitValue(clearValuesAtPaths(leftParsed.value, targetPaths));
    setSelectedPaths(targetPaths);
    setContextMenu(null);
  };

  const saveDialog = ({ key, value, parentPath }) => {
    if (dialog.mode === "add") {
      commitValue(addAtPath(leftParsed.value || {}, parentPath, key, value));
    } else {
      commitValue(setAtPath(leftParsed.value, dialog.path, value, key));
      setSelectedPath(dialog.path ? formatPath(parentPath, key, Array.isArray(getValueAtPath(leftParsed.value, parentPath))) : "");
    }
    setDialog(null);
  };
  function resetDialog() {
    setDialog(null);
  }

  return { dialog, setDialog, editNode, addNode, removePaths, clearSelectedValues, saveDialog, resetDialog };
}
