import { useState, useMemo } from "react";
import { compileSchema, validateDocument } from "../engine/schema";
import { jsonPointerToPath } from "../workbenchUtils";

export function useSchemaValidation({ processing, docs, view, selection }) {
  const { leftParsed } = processing;
  const { leftText } = docs;
  const { setWorkspaceTab, setEditorMode } = view;
  const { selectPath } = selection;
  const [schemaText, setSchemaText] = useState("");
  const [schemaEnabled, setSchemaEnabled] = useState(false);
  const [schemaPanelOpen, setSchemaPanelOpen] = useState(false);
  const schema = useMemo(() => schemaEnabled ? compileSchema(schemaText) : null, [schemaEnabled, schemaText]);
  const { schemaErrors, schemaInputError } = useMemo(
    () => validateDocument(schema, leftParsed, leftText),
    [schema, leftParsed, leftText]
  );
  const jumpToSchemaError = (error) => {
    const path = jsonPointerToPath(error.instancePath);
    setWorkspaceTab("editor");
    setEditorMode("tree");
    selectPath(path);
  };
  function resetSchema() {
    setSchemaText("");
    setSchemaEnabled(false);
    setSchemaPanelOpen(false);
  }

  return { schemaText, setSchemaText, schemaEnabled, setSchemaEnabled, schemaPanelOpen, setSchemaPanelOpen,
    schemaErrors, schemaInputError, jumpToSchemaError, resetSchema };
}
