const fs = require("node:fs");
const path = require("node:path");
const root = path.dirname(require.resolve("monaco-editor/package.json"));
fs.cpSync(path.join(root, "min/vs"), "public/monaco/vs", { recursive: true });
fs.copyFileSync(path.join(root, "LICENSE"), "public/monaco/LICENSE");
