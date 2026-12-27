import { applyDiffToLeft, toJsonPatch } from "./engine/patch";
import { compareJSONValues } from "./engine/compare";
import { parentPathOf } from "./engine/paths";
import { parseJSONDetailed, repairJSONish } from "./engine/parser";
import { redactSecrets } from "./engine/redaction";
import { compileSchema, validateDocument } from "./engine/schema";

test("reports JSON parse line and column", () => {
  const result = parseJSONDetailed('{\n  "name": "JSONEditor",\n}');
  expect(result.error.line).toBe(3);
  expect(result.error.column).toBeGreaterThan(0);
});

test("repairs common JSON-ish input", () => {
  const repaired = repairJSONish("{name: 'JSONEditor', trailing: true,}");
  expect(JSON.parse(repaired)).toEqual({ name: "JSONEditor", trailing: true });
});

test("repairs single quoted strings without unsafe manual escaping", () => {
  const repaired = repairJSONish(String.raw`{
    message: 'say "hi"',
    owner: 'Bob\'s account',
    path: 'C:\\tmp\\file.json',
    line: 'first\nsecond',
    unicode: '\u004aSONEditor'
  }`);

  expect(JSON.parse(repaired)).toEqual({
    message: 'say "hi"',
    owner: "Bob's account",
    path: "C:\\tmp\\file.json",
    line: "first\nsecond",
    unicode: "JSONEditor",
  });
});

describe("repair preserves string data (#10)", () => {
  test.each([
    "keep /* literal */ text",
    "keep // literal text",
    "https://example.com/a//b?q=/*literal*/",
    "commas , } and , ] are text",
    "{unquoted: text, other: text}",
    "Bob's account and 'quoted' words",
    'escaped "quotes" before /* text */',
    String.raw`backslashes \\ and literal \u0041`,
    "line one\n// line two\n/* line three */",
    "emoji 🧩 and unicode 雪",
  ])("leaves valid JSON unchanged: %s", (value) => {
    const source = JSON.stringify({ value, nested: [{ [value]: value }] }, null, 2);
    expect(repairJSONish(source)).toBe(source);
  });

  test("repairs syntax around protected strings and actual comments", () => {
    const source = String.raw`{
      // actual line comment
      message: 'keep /* literal */ and // text',
      url: "https://example.com/a//b",
      owner: 'Bob\'s account',
      punctuation: ', } and , ]',
      values: [1, /* actual block comment */ 2,],
      /* block comment across
         multiple lines */
      enabled: true,
    }`;
    expect(JSON.parse(repairJSONish(source))).toEqual({
      message: "keep /* literal */ and // text",
      url: "https://example.com/a//b",
      owner: "Bob's account",
      punctuation: ", } and , ]",
      values: [1, 2],
      enabled: true,
    });
  });

  test("single-quote conversion decodes escapes once", () => {
    const source = String.raw`{literal: '\\u0041', unicode: '\u0041', quote: '\u0022', slash: '\\'}`;
    expect(JSON.parse(repairJSONish(source))).toEqual({
      literal: String.raw`\u0041`, unicode: "A", quote: '"', slash: "\\",
    });
  });

  test("removing a comment does not join separate numeric tokens", () => {
    expect(() => JSON.parse(repairJSONish('{"value":1/* comment */2}'))).toThrow();
  });
});

test("returns path parents without ad hoc bracket cleanup", () => {
  let path = "users[1].profile.email";
  for (const expected of ["users[1].profile", "users[1]", "users", ""]) {
    path = parentPathOf(path);
    expect(path).toBe(expected);
  }
});

test("redacts nested secrets by normalized key without mutating the source", () => {
  const source = {
    password: "correct horse battery staple",
    profile: {
      api_key: "key-value",
      displayName: "Ada",
    },
    sessions: [{ refreshToken: "refresh-value" }],
  };

  const result = redactSecrets(source);

  expect(result.value).toEqual({
    password: "[REDACTED]",
    profile: {
      api_key: "[REDACTED]",
      displayName: "Ada",
    },
    sessions: [{ refreshToken: "[REDACTED]" }],
  });
  expect(result.matches).toEqual([
    { path: "password", reason: "Sensitive key" },
    { path: "profile.api_key", reason: "Sensitive key" },
    { path: "sessions[0].refreshToken", reason: "Sensitive key" },
  ]);
  expect(source.profile.api_key).toBe("key-value");
});

test("redacts recognizable secret values and custom keys", () => {
  const result = redactSecrets(
    {
      headers: { value: "Bearer abc.def.ghi" },
      deployCode: 123456,
      publicId: "usr_123",
    },
    {
      customKeys: "deploy_code",
      replacement: "***",
    }
  );

  expect(result.value).toEqual({
    headers: { value: "***" },
    deployCode: "***",
    publicId: "usr_123",
  });
  expect(result.matches).toEqual([
    { path: "headers.value", reason: "Bearer token" },
    { path: "deployCode", reason: "Sensitive key" },
  ]);
});

test("can disable secret value pattern detection", () => {
  const token = "Bearer abc.def.ghi";
  expect(redactSecrets({ value: token }, { detectValuePatterns: false }).value).toEqual({ value: token });
});

test("supports ignored paths and numeric tolerance", () => {
  const diffs = compareJSONValues(
    { price: 10, metadata: { updatedAt: "old" } },
    { price: 10.001, metadata: { updatedAt: "new" } },
    { numberTolerance: 0.01, ignorePaths: "metadata.updatedAt" }
  );
  expect(diffs).toEqual([]);
});

test("compares arrays by object key", () => {
  const diffs = compareJSONValues(
    { users: [{ id: 1, name: "Ada" }, { id: 2, name: "Linus" }] },
    { users: [{ id: 2, name: "Linus" }, { id: 1, name: "Ada Lovelace" }] },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );
  expect(diffs).toEqual([
    {
      path: 'users[id="1"].name',
      type: "modified",
      oldValue: "Ada",
      newValue: "Ada Lovelace",
    },
  ]);
});

test("compares every entry when match keys repeat using stable occurrence index", () => {
  const diffs = compareJSONValues(
    { users: [{ id: 1, name: "before" }, { id: 1, name: "same" }] },
    { users: [{ id: 1, name: "after" }, { id: 1, name: "same" }] },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );

  expect(diffs).toEqual([
    {
      path: 'users[id="1"][0].name',
      type: "modified",
      oldValue: "before",
      newValue: "after",
    },
  ]);
});

test("reports extra repeated match-key entries with stable occurrence index", () => {
  const diffs = compareJSONValues(
    { users: [{ id: 1, name: "first" }, { id: 1, name: "second" }] },
    { users: [{ id: 1, name: "first" }] },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );

  expect(diffs).toEqual([
    {
      path: 'users[id="1"][1]',
      type: "removed",
      value: { id: 1, name: "second" },
    },
  ]);
});

test("handles duplicate entries occurring at different indices on each side unambiguously", () => {
  const diffs = compareJSONValues(
    {
      users: [
        { id: 99, name: "other" },
        { id: 1, name: "first-left" },
        { id: 1, name: "second-left" },
      ],
    },
    {
      users: [
        { id: 1, name: "first-right" },
        { id: 88, name: "other2" },
        { id: 1, name: "second-right" },
        { id: 1, name: "third-right" },
      ],
    },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );

  expect(diffs).toEqual([
    {
      path: 'users[id="99"]',
      type: "removed",
      value: { id: 99, name: "other" },
    },
    {
      path: 'users[id="1"][0].name',
      type: "modified",
      oldValue: "first-left",
      newValue: "first-right",
    },
    {
      path: 'users[id="1"][1].name',
      type: "modified",
      oldValue: "second-left",
      newValue: "second-right",
    },
    {
      path: 'users[id="1"][2]',
      type: "added",
      value: { id: 1, name: "third-right" },
    },
    {
      path: 'users[id="88"]',
      type: "added",
      value: { id: 88, name: "other2" },
    },
  ]);
});

test("uses positional fallback for entries missing the match key", () => {
  const diffs = compareJSONValues(
    { users: [{ name: "before" }] },
    { users: [{ name: "after" }] },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );

  expect(diffs).toEqual([
    {
      path: "users[0].name",
      type: "modified",
      oldValue: "before",
      newValue: "after",
    },
  ]);
});

test("preserves true positional fallback semantics when unkeyed item moves around keyed items", () => {
  const diffs = compareJSONValues(
    { users: [{ name: "unkeyed" }, { id: 1, name: "keyed" }] },
    { users: [{ id: 1, name: "keyed" }, { name: "unkeyed" }] },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );

  expect(diffs).toEqual([
    {
      path: "users[0]",
      type: "removed",
      value: { name: "unkeyed" },
    },
    {
      path: "users[1]",
      type: "added",
      value: { name: "unkeyed" },
    },
  ]);
});

test("keeps missing-key fallback separate from actual IDs to avoid collisions", () => {
  const diffs = compareJSONValues(
    { users: [{ id: "0", name: "has ID" }, { name: "no ID before" }] },
    { users: [{ id: "0", name: "has ID" }, { name: "no ID after" }] },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );

  expect(diffs).toEqual([
    {
      path: "users[1].name",
      type: "modified",
      oldValue: "no ID before",
      newValue: "no ID after",
    },
  ]);
});

test("matches numeric and string match-key values after normalization", () => {
  const diffs = compareJSONValues(
    { users: [{ id: 1, name: "before" }] },
    { users: [{ id: "1", name: "after" }] },
    { arrayMode: "match-key", arrayMatchKey: "id" }
  );

  expect(diffs).toEqual([
    {
      path: 'users[id="1"].id',
      type: "modified",
      oldValue: 1,
      newValue: "1",
    },
    {
      path: 'users[id="1"].name',
      type: "modified",
      oldValue: "before",
      newValue: "after",
    },
  ]);
});

test("respects stringNumberEquivalence for match-key property comparison", () => {
  const diffs = compareJSONValues(
    { users: [{ id: 1, name: "Ada" }] },
    { users: [{ id: "1", name: "Ada" }] },
    { arrayMode: "match-key", arrayMatchKey: "id", stringNumberEquivalence: true }
  );

  expect(diffs).toEqual([]);
});

test("handles a large nested difference set without spreading worker results", () => {
  const size = 130000;
  const left = { items: Array.from({ length: size }, (_, index) => index) };
  const right = { items: Array.from({ length: size }, (_, index) => index + 1) };

  const diffs = compareJSONValues(left, right);

  expect(diffs).toHaveLength(size);
  expect(diffs[0]).toMatchObject({ path: "items[0]", type: "modified", oldValue: 0, newValue: 1 });
  expect(diffs[size - 1]).toMatchObject({
    path: `items[${size - 1}]`,
    type: "modified",
    oldValue: size - 1,
    newValue: size,
  });
});

test("exports JSON Patch operations", () => {
  expect(
    toJsonPatch([
      { path: "user.name", type: "modified", oldValue: "Ada", newValue: "Grace" },
      { path: "user.age", type: "added", value: 37 },
      { path: "debug", type: "removed", value: true },
    ])
  ).toEqual([
    { op: "replace", path: "/user/name", value: "Grace" },
    { op: "add", path: "/user/age", value: 37 },
    { op: "remove", path: "/debug" },
  ]);
});

test("applies index-based array removals from highest index first", () => {
  const left = {
    items: [1, 2, 3],
    nested: [[1, 2, 3], [4, 5, 6]],
  };
  const right = {
    items: [1],
    nested: [[1], [4]],
  };
  const differences = compareJSONValues(left, right);
  const patch = toJsonPatch(differences);
  const applyPatchSequentially = (source, operations) => {
    const clone = JSON.parse(JSON.stringify(source));
    operations.forEach(({ op, path, value }) => {
      const tokens = path
        .split("/")
        .slice(1)
        .map((token) => token.replace(/~1/g, "/").replace(/~0/g, "~"));
      const last = tokens.pop();
      const parent = tokens.reduce((current, token) => current[token], clone);
      if (op === "remove") {
        if (Array.isArray(parent)) parent.splice(Number(last), 1);
        else delete parent[last];
      } else {
        parent[last] = value;
      }
    });
    return clone;
  };

  expect(applyDiffToLeft(left, differences)).toEqual(right);
  expect(patch).toEqual([
    { op: "remove", path: "/items/2" },
    { op: "remove", path: "/items/1" },
    { op: "remove", path: "/nested/0/2" },
    { op: "remove", path: "/nested/0/1" },
    { op: "remove", path: "/nested/1/2" },
    { op: "remove", path: "/nested/1/1" },
  ]);
  expect(applyPatchSequentially(left, patch)).toEqual(right);
});

test("preserves additions and modifications while applying sibling array differences", () => {
  const left = {
    users: [{ id: 1, name: "Ada" }],
    flags: ["old", "keep"],
  };
  const right = {
    users: [{ id: 1, name: "Ada Lovelace" }, { id: 2, name: "Linus" }],
    flags: ["old", "changed", "new"],
  };
  const differences = compareJSONValues(left, right);

  expect(applyDiffToLeft(left, differences)).toEqual(right);
});

test("keeps array-removal grouping structural when property names contain brackets", () => {
  const differences = compareJSONValues(
    { foo: { items: [1, 2], "items[1]": "property value" } },
    { foo: { items: [1] } }
  );

  expect(differences[0].arrayRemoval).toEqual({
    parentTokens: [
      { type: "property", value: "foo" },
      { type: "property", value: "items" },
    ],
    index: 1,
  });
  expect(differences[1]).not.toHaveProperty("arrayRemoval");
});

test("workspace schema validation returns all errors with document pointers", () => {
  const schema = compileSchema(JSON.stringify({
    type: "object", required: ["name"],
    properties: { id: { type: "string" }, tags: { type: "array", items: { type: "string" } } }
  }));
  const value = { id: 123, tags: ["ok", 12] };
  const sourceText = JSON.stringify(value);
  const { schemaErrors } = validateDocument(schema, {value,sourceText}, sourceText);
  expect(schemaErrors).toMatchObject([
    { instancePath: "", params: {missingProperty:"name"} },
    { instancePath: "/id", keyword:"type" },
    { instancePath: "/tags/1", keyword:"type" }
  ]);
});

test("validation distinguishes null, missing input, pending edits and invalid schemas", () => {
  const parsed = {value:null, sourceText:"null"};
  const schema = compileSchema('{"type":"object"}');
  expect(validateDocument(schema,parsed,"null").schemaErrors).toHaveLength(1);
  for (const text of ["", "{}"]) expect(validateDocument(schema,parsed,text).schemaInputError).toBeTruthy();
  expect(compileSchema("{").error).toBeTruthy();
  expect(compileSchema("").error).toBeTruthy();
});

describe("data fidelity safeguards", () => {
  test.each(['{"id":9007199254740993}', '{"id":1e400}', '{"id":9.007199254740993e15}', '{"id":1,"id":2}', '{"id":1,"\\u0069d":2}'])("blocks lossy processing of %s", source => {
    const result = parseJSONDetailed(source);
    expect(result.value).toBeNull();
    expect(result.error.kind).toBe("data-fidelity");
    expect(result.error.position).toBeGreaterThan(0);
  });
  test("accepts quoted IDs, repeated keys in different objects, and key-like strings", () => {
    const source = JSON.stringify({id:"9007199254740993", children:[{id:1},{id:2}], text:'"id":1', safe:9007199254740991});
    expect(parseJSONDetailed(source)).toEqual({ value: JSON.parse(source), error: null });
  });
});
