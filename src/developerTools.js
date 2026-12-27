import { formatPath } from "./engine/paths";

// Token offsets use UTF-16, as do Monaco models.
export function sourceRanges(text) {
  const ranges = new Map();
  const tokens = text.matchAll(/"(?:\\.|[^"\\])*"|[^\s,:{}[\]"]+|[{}[\]]/g);
  const next = () => tokens.next().value;
  function read(token, path, start = token.index) {
    const array = token[0] === "[";
    if (array || token[0] === "{") {
      let i = 0;
      while (true) {
        token = next();
        if (token[0] === (array ? "]" : "}")) break;
        const key = array ? i++ : JSON.parse(token[0]);
        read(array ? token : next(), formatPath(path, key, array), token.index);
      }
    }
    ranges.set(path, [start, token.index + token[0].length]);
  }
  try { read(next(), ""); } catch { ranges.clear(); }
  return ranges;
}

function infer(value, indent = "") {
  if (value === null) return "null";
  if (Array.isArray(value)) {
    const types = new Set(value.map(item => infer(item, indent)));
    return "Array<" + ([...types].join(" | ") || "unknown") + ">";
  }
  if (typeof value !== "object") return typeof value;
  const lines = Object.entries(value).map(([key, item]) =>
    indent + "  " + JSON.stringify(key) + ": " + infer(item, indent + "  ") + ";");
  return "{\n" + lines.join("\n") + "\n" + indent + "}";
}

function csv(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.some(r => !r || typeof r !== "object" || Array.isArray(r)))
    throw new Error("Use a nonempty array of objects.");
  const keys = [...new Set(rows.flatMap(Object.keys))];
  const quote = v => '"' + String(typeof v === "object" ? JSON.stringify(v) : v).replaceAll('"','""') + '"';
  return [keys, ...rows.map(row => keys.map(k => Object.hasOwn(row,k) ? row[k] : ""))]
    .map(row => row.map(quote).join(",")).join("\r\n");
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i+1] === '"') { field += c; i++; }
      else quoted = !quoted;
    } else if (!quoted && [",","\r","\n"].includes(c)) {
      row.push(field);
      field = "";
      if (c !== ",") {
        if (c === "\r" && text[i+1] === "\n") i++;
        rows.push(row);
        row = [];
      }
    } else field += c;
  }
  if (quoted) throw new Error("Unclosed CSV quote.");
  if (field || row.length || text.endsWith('"')) rows.push([...row,field]);
  const keys = rows.shift();
  if (!keys || new Set(keys).size !== keys.length || rows.some(r => r.length !== keys.length))
    throw new Error("Provide unique headers and equal column counts.");
  return JSON.stringify(rows.map(r => Object.fromEntries(keys.map((k,i) => [k,r[i]]))),null,2);
}

function inspect(token) {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new Error("Expected header.payload.signature");
  const decode = part => JSON.parse(decodeURIComponent(Array.from(atob(part.replaceAll("-","+").replaceAll("_","/")),
    c => "%" + c.charCodeAt(0).toString(16).padStart(2,"0")).join("")));
  return JSON.stringify({header: decode(parts[0]), payload: decode(parts[1])},null,2);
}

export const conversions = {
  "Escape": text => JSON.stringify(text),
  "Unescape": text => {
    const result = JSON.parse(text);
    if (typeof result !== "string") throw new Error("Expected a quoted JSON string.");
    return result;
  },
  "TypeScript": text => "export type Root = " + infer(JSON.parse(text)) + ";",
  "JSON → CSV": text => csv(JSON.parse(text)),
  "CSV → JSON": parseCsv,
  "JWT · unverified": inspect
};
