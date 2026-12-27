function address(change) {
  if (change.address) return change.address;
  return change.path === "root" ? [] : change.path.match(/[^.[\]]+/g) || [];
}

const pointer = parts => parts.map(part => "/" + String(part).replaceAll("~","~0").replaceAll("/","~1")).join("");

// Apply edits before index shifts. Nested arrays finish before their parents.
export function toJsonPatch(changes) {
  const output = [], groups = new Map();
  for (const change of changes) {
    const parts = address(change);
    const op = {added:"add",removed:"remove",modified:"replace"}[change.type];
    const patch = {op,path:pointer(parts)};
    if (op !== "remove") patch.value = op === "add" ? change.value : change.newValue;
    const index = parts.at(-1);
    if (op === "replace" || typeof index !== "number") {
      output.push(patch);
      continue;
    }
    const parent = pointer(parts.slice(0,-1));
    if (!groups.has(parent)) groups.set(parent,{children:[],add:[],remove:[]});
    groups.get(parent)[op].push({index,patch});
  }
  const roots = [];
  for (const [path, group] of groups) {
    let prefix = path;
    while (prefix) {
      prefix = prefix.slice(0,prefix.lastIndexOf("/"));
      if (groups.has(prefix)) break;
    }
    const parent = path && groups.get(prefix);
    (parent ? parent.children : roots).push(group);
  }
  function flush(group) {
    group.children.forEach(flush);
    for (const entry of group.remove.sort((a,b) => b.index-a.index)) output.push(entry.patch);
    for (const entry of group.add.sort((a,b) => a.index-b.index)) output.push(entry.patch);
  }
  roots.forEach(flush);
  return output;
}

export function applyDiffToLeft(source,changes) {
  const copy = value => JSON.parse(JSON.stringify(value));
  let result = copy(source);
  for (const {op,path,value} of toJsonPatch(changes)) {
    if (!path) { result = copy(value); continue; }
    const parts = path.slice(1).split("/").map(k => k.replaceAll("~1","/").replaceAll("~0","~"));
    const key = parts.pop();
    let parent = result;
    for (const part of parts) {
      if (!Object.hasOwn(parent,part)) throw new Error("Missing patch parent " + path);
      parent = parent[part];
    }
    if (Array.isArray(parent) && op !== "replace") {
      if (op === "remove") parent.splice(Number(key),1);
      else parent.splice(Number(key),0,copy(value));
    } else if (op === "remove") delete parent[key];
    else Object.defineProperty(parent,key,{value:copy(value),enumerable:true,writable:true,configurable:true});
  }
  return result;
}
