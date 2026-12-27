import { processTask, searchIndex } from "./processing";
import { applyDiffToLeft, toJsonPatch } from "./patch";

function compare(left,right,settings) {
  return JSON.parse(JSON.stringify(processTask("diff",{left,right,settings})));
}

test("record labels survive export while edits target original indexes", () => {
  const left = [{id:1},{id:2,x:0},{id:2,x:1}];
  const right = [{id:2,x:7},{id:3},{id:2,x:4}];
  const settings = {arrayMode:"match-key",arrayMatchKey:"id"};
  const changes = compare(left,right,settings);
  expect(changes.find(c => c.type === "modified")).toMatchObject({leftPath:"[1].x",rightPath:"[0].x"});
  expect(toJsonPatch(changes)[0].path).toBe("/1/x");
  expect(compare(applyDiffToLeft(left,changes),right,settings)).toEqual([]);
  expect(left[1].x).toBe(0);
});

test("supports root replacement and literal keys in JSON Pointer", () => {
  expect(applyDiffToLeft(null,compare(null,42))).toBe(42);
  const right = JSON.parse('{"root":2,"a.b[0]/~":1,"__proto__":3,"":4}');
  const changes = compare({},right);
  expect(toJsonPatch(changes).map(p => p.path)).toEqual(["/root","/a.b[0]~1~0","/__proto__","/"]);
  expect(applyDiffToLeft({},changes)).toEqual(right);
});

test("include paths traverse ancestors and filter siblings", () => {
  const changes = compare({a:{b:1,c:0}},{a:{b:2,c:3}},{includePaths:"a.b"});
  expect(toJsonPatch(changes)).toEqual([{op:"replace",path:"/a/b",value:2}]);
});

test("unordered duplicate removals and insertions preserve multiplicity", () => {
  const settings = {arrayMode:"ignore-order"};
  const a = [1,2,2,3], b = [4,2,5];
  expect(compare(applyDiffToLeft(a,compare(a,b,settings)),b,settings)).toEqual([]);
});

test("processing reports syntax errors, null, and real search truncation", () => {
  expect(processTask("parse",{text:"{"}).error).toBeTruthy();
  expect(processTask("parse",{text:"null"}).index.rows[0].type).toBe("null");
  expect(searchIndex({a:null},"null","value",1)).toEqual({matches:["a"],visited:2,truncated:false});
  expect(searchIndex(["test","test"],"test","value",1).truncated).toBe(true);
});
