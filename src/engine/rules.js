export const stableStringify = (value) => {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
};


const descendant = (path, prefix) => path === prefix || path.startsWith(prefix + ".") || path.startsWith(prefix + "[");
function patterns(input) {
  return String(input || "").split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(s => {
    if (s.length > 2 && s.startsWith("/") && s.endsWith("/")) {
      try { return new RegExp(s.slice(1,-1)); } catch { return null; }
    }
    return s;
  }).filter(Boolean);
}

export function compileRules(settings) {
  const include = patterns(settings.includePaths);
  const ignore = patterns(settings.ignorePaths);
  const matches = (pattern, path) => typeof pattern === "string" ? descendant(path,pattern) : pattern.test(path);
  const tolerance = Math.max(0, Number(settings.numberTolerance) || 0);
  const numeric = x => typeof x === "number" || (settings.stringNumberEquivalence &&
    typeof x === "string" && x.trim() !== "" && Number.isFinite(Number(x)));
  return {
    skip(path, container = false) {
      if (ignore.some(p => matches(p,path))) return true;
      return include.length > 0 && !include.some(p => matches(p,path) ||
        (container && (!path || typeof p !== "string" || descendant(p,path))));
    },
    equal(a,b) {
      if (a === b) return true;
      if (numeric(a) && numeric(b)) return Math.abs(Number(a)-Number(b)) <= tolerance;
      return settings.ignoreCase && typeof a === "string" && typeof b === "string" &&
        a.toLowerCase() === b.toLowerCase();
    }
  };
}
