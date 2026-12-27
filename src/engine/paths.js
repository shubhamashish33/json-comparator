export function formatPath(base, key, array = typeof key === "number") {
  if (array) return base + "[" + key + "]";
  if (key === "" || /[.[\]"]/.test(key)) return base + "[" + JSON.stringify(key) + "]";
  return base ? base + "." + key : String(key);
}

// Preserve quoted keys as a single segment, including embedded dots and brackets.
function segments(path) {
  return (path || "").match(/\["(?:\\.|[^"\\])*"\]|\[\d+\]|[^.[\]]+/g) || [];
}

export function parsePath(path) {
  return segments(path).map(part => {
    if (part.startsWith('["')) return JSON.parse(part.slice(1,-1));
    return part.startsWith("[") ? part.slice(1,-1) : part;
  });
}

export function parentPathOf(path) {
  const last = segments(path).at(-1);
  if (!last) return "";
  return path.slice(0,-last.length).replace(/\.$/,"");
}

export const keyOfPath = path => parsePath(path).at(-1) ?? "";

export function getValueAtPath(source, path) {
  let value = source;
  for (const key of parsePath(path)) {
    if (value == null || !Object.hasOwn(value,key)) return undefined;
    value = value[key];
  }
  return value;
}
