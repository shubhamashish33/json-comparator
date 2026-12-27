import { formatPath, getValueAtPath, parentPathOf } from "./paths";
import { setAtPath, sortKeysDeep } from "../workbenchOperations";

test("paths preserve literal keys across reads and edits", () => {
  const source = { "a.b": [{ 'c[0]"': { "": 1 } }], a:{b:2} };
  const path = ["a.b",0,'c[0]"',""].reduce((base,key) => formatPath(base,key),"");
  expect(getValueAtPath(source,path)).toBe(1);
  expect(getValueAtPath(source,parentPathOf(path))).toEqual({"":1});
  expect(getValueAtPath(setAtPath(source,path,3),path)).toBe(3);
  expect(getValueAtPath(source,"a.b")).toBe(2);
});

test("sorting and renaming keep special keys as ordinary data", () => {
  const source = JSON.parse('{"__proto__":{"x":1},"value":2}');
  expect(sortKeysDeep(source)).toEqual(source);
  const renamed = setAtPath({name:42},"name",42,"__proto__");
  expect(Object.keys(renamed)).toEqual(["__proto__"]);
  expect(getValueAtPath(renamed,"__proto__")).toBe(42);
});
