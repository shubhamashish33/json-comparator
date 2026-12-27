import { conversions, sourceRanges } from "./developerTools";

test("maps nested arrays and escaped quotes to exact offsets", () => {
  const source = JSON.stringify({ items:[{name:'a"b'},false] },null,2);
  const ranges = sourceRanges(source);
  expect(source.slice(...ranges.get("items[0].name"))).toBe('"name": ' + JSON.stringify('a"b'));
  expect(source.slice(...ranges.get("items[1]"))).toBe("false");
});

test("quoted multiline CSV round trip", () => {
  const rows = [{name:'a,"b"',note:"first\nsecond"},{name:"",note:"hello"}];
  expect(JSON.parse(conversions["CSV → JSON"](conversions["JSON → CSV"](JSON.stringify(rows))))).toEqual(rows);
});
test("strings and mixed type arrays", () => {
  expect(conversions.Unescape(conversions.Escape("x\ny"))).toBe("x\ny");
  expect(conversions.TypeScript('[1,"x",null]')).toContain("Array<number | string | null>");
});
test("inspects JWT data without verification", () => {
  expect(JSON.parse(conversions["JWT · unverified"]("e30.eyJhIjoxfQ.test")).payload.a).toBe(1);
});
