import { compileRules, stableStringify } from "./rules.js";
import { formatPath } from "./paths.js";

const record = v => v !== null && typeof v === "object" && !Array.isArray(v);

// Pair occurrences in input order. Missing IDs share a bucket only at the same index.
function* pairs(left, right, key, unordered, path) {
  const groups = new Map(), positions = new Set();
  for (const [side, rows] of [left,right].entries()) {
    for (const [index,item] of rows.entries()) {
      if (!unordered && !(record(item) && Object.hasOwn(item,key) && item[key] != null)) {
        positions.add(index);
        continue;
      }
      const id = unordered ? stableStringify(item) : String(item[key]);
      if (!groups.has(id)) groups.set(id,[[],[]]);
      groups.get(id)[side].push(index);
    }
  }
  for (const [id,[a,b]] of groups) {
    const count = Math.max(a.length,b.length);
    for (let i=0;i<count;i++) {
      if (unordered && a[i] !== undefined && b[i] !== undefined) continue;
      const label = unordered ? formatPath(path,a[i] ?? b[i]) :
        (path || "root") + "[" + key + "=" + JSON.stringify(id) + "]" + (count > 1 ? "[" + i + "]" : "");
      yield [a[i],b[i],label];
    }
  }
  const missing = item => !record(item) || !Object.hasOwn(item,key) || item[key] == null;
  for (const i of [...positions].sort((a,b) => a-b)) {
    yield [i < left.length && missing(left[i]) ? i : undefined,
      i < right.length && missing(right[i]) ? i : undefined,formatPath(path,i)];
  }
}

export function compareJSONValues(left,right,settings = {},base = "",transport = false) {
  const rules = compileRules(settings);
  const changes = [];
  const key = settings.arrayMode === "match-key" && settings.arrayMatchKey?.trim();
  const unordered = settings.arrayMode === "ignore-order";
  const fold = k => settings.ignoreKeyCase ? k.toLowerCase() : k;

  function visit(a,b,path,tokens,indexed = false,rightTokens = tokens) {
    if (a === b) return;
    const arrays = Array.isArray(a) && Array.isArray(b);
    const objects = record(a) && record(b);
    if (rules.skip(path, arrays || objects)) return;
    if (arrays) {
      if (key || unordered) {
        for (const [i,j,label] of pairs(a,b,key,unordered,path)) {
          visit(i === undefined ? undefined : a[i],j === undefined ? undefined : b[j],label,[...tokens,i ?? j],false,[...rightTokens,j ?? i]);
        }
      } else {
        for (let i=0;i<Math.max(a.length,b.length);i++) {
          visit(a[i],b[i],formatPath(path,i),[...tokens,i],true,[...rightTokens,i]);
        }
      }
      return;
    }
    if (objects) {
      const keys = obj => new Map(Object.keys(obj).map(k => [fold(k),k]));
      const l = keys(a), r = keys(b);
      for (const name of new Set([...l.keys(),...r.keys()])) {
        const i = l.get(name), j = r.get(name);
        visit(i === undefined ? undefined : a[i],j === undefined ? undefined : b[j],
          formatPath(path,j ?? i),[...tokens,i ?? j],false,[...rightTokens,j ?? i]);
      }
      return;
    }
    if (rules.equal(a,b)) return;
    const change = { path: path || "root" };
    if (a === undefined) Object.assign(change,{type:"added",value:b});
    else if (b === undefined) {
      Object.assign(change,{type:"removed",value:a});
      if (indexed) change.arrayRemoval = {
        parentTokens: tokens.slice(0,-1).map(value => ({type:typeof value === "number" ? "index" : "property",value})),
        index:tokens.at(-1)
      };
    } else Object.assign(change,{type:"modified",oldValue:a,newValue:b});
    // Keep the legacy display API compact. Worker messages must clone the concrete address.
    Object.defineProperty(change,"address",{value:tokens,enumerable:transport});
    if (transport) {
      const treePath = parts => parts.reduce((path,key) => formatPath(path,key),"");
      change.leftPath = a === undefined ? null : treePath(tokens);
      change.rightPath = b === undefined ? null : treePath(rightTokens);
    }
    changes.push(change);
  }
  visit(left,right,base,base.match(/[^.[\]]+/g) || []);
  return changes;
}
