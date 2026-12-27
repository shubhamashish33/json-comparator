import Ajv from "ajv";

// Scope Ajv's schema cache to one compilation. Reusing an $id after edits is valid.
export function compileSchema(text) {
  if (!text.trim()) return { error: "Enter a JSON Schema to enable validation." };
  try {
    const schema = JSON.parse(text);
    const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);
    if (validate.$async) return { error: "Asynchronous schemas are unsupported." };
    return { validate };
  } catch (error) {
    return { error: error.message || "Invalid JSON Schema" };
  }
}

export function validateDocument(schema, parsed, text) {
  if (!schema) return { schemaErrors: [] };
  const unavailable = schema.error ||
    (!text.trim() && "Enter JSON to validate.") ||
    (parsed.sourceText !== text && "Waiting for JSON to finish parsing.") ||
    (parsed.error && "Fix the JSON error before validating.");
  if (unavailable) return { schemaErrors: [], schemaInputError: unavailable };
  const { validate } = schema;
  validate(parsed.value);
  return { schemaErrors: validate.errors || [] };
}
