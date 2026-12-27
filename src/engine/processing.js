import { formatPath } from "./paths.js";
import { parseJSONDetailed } from "./parser.js";
import { compareJSONValues } from "./compare.js";

// Retain one iterator per level instead of allocating a stack entry for every sibling.
function* children(node,path) {
  if (Array.isArray(node)) {
    for (let i=0;i<node.length;i++) yield {node:node[i],key:String(i),path:formatPath(path,i)};
  } else {
    for (const key of Object.keys(node)) yield {node:node[key],key,path:formatPath(path,key)};
  }
}

function* walk(value) {
  const stack = [[{node:value,key:"",path:""}].values()];
  while (stack.length) {
    const step = stack.at(-1).next();
    if (step.done) { stack.pop(); continue; }
    const {node,path} = step.value;
    yield step.value;
    if (node !== null && typeof node === "object") stack.push(children(node,path));
  }
}

function buildIndex(value,limit = 5000) {
  const rows = [];
  let visited = 0;
  for (const {node,path} of walk(value)) {
    visited++;
    if (rows.length >= limit) continue;
    const type = Array.isArray(node) ? "array" : node === null ? "null" : typeof node;
    const preview = type === "array" ? node.length + " items" :
      type === "object" ? Object.keys(node).length + " keys" :
      type === "string" && node.length > 250 ? node.slice(0,250) + "…" : node;
    rows.push({path:path || "root",type,value:preview});
  }
  return {rows,visited,truncated:visited > rows.length};
}

export function searchIndex(value,term = "",scope = "all",limit = 500) {
  const matches = [];
  let visited = 0;
  const needle = term.toLowerCase();
  if (needle.length < 2) return {matches,visited,truncated:false};
  const contains = v => String(v).toLowerCase().includes(needle);
  for (const {node,key,path} of walk(value)) {
    visited++;
    const scalar = node === null || typeof node !== "object";
    if (((scope === "key" || scope === "all") && contains(key)) ||
        ((scope === "value" || scope === "all") && scalar && contains(node)) ||
        (scope === "path" && contains(path || "root"))) {
      if (matches.length === limit) return {matches,visited,truncated:true};
      matches.push(path || "root");
    }
  }
  return {matches,visited,truncated:false};
}

export function processTask(task,payload,progress = () => {}) {
  switch (task) {
    case "parse": {
      progress("Parsing JSON",15);
      const text = payload.text || "";
      const parsed = parseJSONDetailed(text);
      progress("Indexing tree",70);
      const index = parsed.error || !text.trim() ? {rows:[],visited:0,truncated:false} : buildIndex(parsed.value);
      return {...parsed,index};
    }
    case "search":
      progress("Searching JSON",20);
      return searchIndex(payload.value,payload.term,payload.scope);
    case "diff":
      progress("Comparing documents",20);
      return compareJSONValues(payload.left,payload.right,payload.settings,"",true);
    default:
      throw new Error("Unknown document operation");
  }
}
