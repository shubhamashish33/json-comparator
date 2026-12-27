// Inspect original tokens before parsed values can hide duplicate keys or round IDs.
const findDataFidelityIssue = (text) => {
  const tokens = /"(?:[^"\\]|\\[\s\S])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}[\]]/g;
  const containers = [];
  let match;
  while ((match = tokens.exec(text))) {
    const token = match[0];
    if (token === "{") containers.push(new Set());
    else if (token === "[") containers.push(null);
    else if (token === "}" || token === "]") containers.pop();
    else if (token[0] === '"') {
      if (/^\s*:/.test(text.slice(tokens.lastIndex))) {
        const keys = containers[containers.length - 1];
        const key = JSON.parse(token);
        if (keys?.has(key)) return { position: match.index, message: "Duplicate object key " + token + ". Rename or remove it before processing; the source text has been kept." };
        keys?.add(key);
      }
    } else {
      const number = Number(token);
      if (!Number.isFinite(number) || (Number.isInteger(number) && !Number.isSafeInteger(number))) {
        return { position: match.index, message: "Number " + token + " exceeds safe numeric precision. Quote large IDs as strings before processing; the source text has been kept." };
      }
    }
  }
  return null;
};

export const parseJSONDetailed = (text) => {
  if (!text.trim()) return { value: null, error: null };
  try {
    const value = JSON.parse(text);
    const issue = findDataFidelityIssue(text);
    if (issue) {
      const lines = text.slice(0, issue.position).split(/\r\n|\r|\n/);
      return { value: null, error: { ...issue, line: lines.length, column: lines[lines.length - 1].length + 1, kind: "data-fidelity" } };
    }
    return { value, error: null };
  } catch (error) {
    const positionMatch = /position (\d+)/i.exec(error.message);
    const position = positionMatch ? Number(positionMatch[1]) : -1;
    let line = 1;
    let column = 1;

    if (position >= 0) {
      const before = text.slice(0, position);
      const lines = before.split(/\r\n|\r|\n/);
      line = lines.length;
      column = lines[lines.length - 1].length + 1;
    }

    return {
      value: null,
      error: {
        message: error.message,
        position,
        line,
        column,
      },
    };
  }
};

const repairSyntax = (text) => text
  .replace(/,\s*([}\]])/g, "$1")
  .replace(/([{,]\s*)([A-Za-z_$][\w$-]*)(\s*:)/g, '$1"$2"$3');

const findQuotedEnd = (text, start) => {
  const quote = text[start];
  for (let index = start + 1; index < text.length; index += 1) {
    if (text[index] === "\\") index += 1;
    else if (text[index] === quote) return index + 1;
  }
  return -1;
};

const normalizeSingleQuotedString = (text) => {
  const escapes = { "'": "'", '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" };
  // Decode each escape once: an escaped backslash before "u0041" is literal.
  const value = text.slice(1, -1).replace(/\\(u[0-9a-fA-F]{4}|['"\\/bfnrt])/g, (_, escape) => (
    escape[0] === "u" ? String.fromCharCode(parseInt(escape.slice(1), 16)) : escapes[escape]
  ));
  return JSON.stringify(value);
};

export const repairJSONish = (text) => {
  const output = [];
  let syntax = [];
  let segmentStart = 0;
  let index = 0;

  while (index < text.length) {
    const character = text[index];
    if (character === '"' || character === "'") {
      syntax.push(text.slice(segmentStart, index));
      output.push(repairSyntax(syntax.join("")));
      syntax = [];
      const end = findQuotedEnd(text, index);
      if (end === -1) {
        // Keep incomplete strings intact rather than repairing their contents.
        output.push(text.slice(index));
        segmentStart = text.length;
        break;
      }
      const quoted = text.slice(index, end);
      output.push(character === "'" ? normalizeSingleQuotedString(quoted) : quoted);
      index = end;
      segmentStart = end;
      continue;
    }

    if (character === "/" && (text[index + 1] === "/" || text[index + 1] === "*")) {
      let end;
      if (text[index + 1] === "/") {
        end = index + 2;
        while (end < text.length && text[end] !== "\n" && text[end] !== "\r") end += 1;
      } else {
        const closing = text.indexOf("*/", index + 2);
        if (closing === -1) break;
        end = closing + 2;
      }
      syntax.push(text.slice(segmentStart, index), " ");
      // Whitespace prevents comments from joining otherwise separate tokens.
      index = end;
      segmentStart = end;
      continue;
    }
    index += 1;
  }

  syntax.push(text.slice(segmentStart));
  output.push(repairSyntax(syntax.join("")));
  return output.join("");
};
