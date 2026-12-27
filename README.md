# JSONEditor

Edit, compare, and clean up JSON in your browser.

[Open JSONEditor](https://jsoneditor.shubhamashish.xyz/) · [Help](https://jsoneditor.shubhamashish.xyz/help) · [Report a bug](https://github.com/shubhamashish33/json-comparator/issues)

![JSONEditor workspace](https://github.com/user-attachments/assets/e05507c0-30a7-4b92-8192-facb7e29f752)

## What you can do

- **Edit:** Paste JSON or open a file. Format it, fix common errors, or explore it as a tree or table.
- **Compare:** Edit two documents side by side and see what changed.
- **Query:** Find the values you need or filter a list.
- **Sanitize:** Find and replace passwords, tokens, and other sensitive values before sharing.

Double-click a document tab or focus it and press F2 to rename it. Use Ctrl/Cmd+S to download the active document or Ctrl/Cmd+K to find commands.

The editor loads Monaco from the same origin. The prestart and prebuild scripts copy its assets into public/monaco. The product overview is available at /about.

## Get started

1. [Open the app](https://jsoneditor.shubhamashish.xyz/). The editor opens immediately.
2. Paste your JSON, open a file, or try an example. Split view shows the code and live tree together on wide screens. Select a node to copy its path.
3. Choose **Compare** to open both documents. Text changes appear as you type. Choose **Tree** to compare values and browse the changes.

Need more detail? Open **Help** in the app.

## Your data

JSON editing and comparison happen in your browser. Your document contents are not uploaded to a server for processing.

Small documents can be restored after a refresh. Large documents stay in memory, so download them before closing the page.

## Run locally

You'll need Node.js 22 and npm.

```bash
npm ci
npm start
```

Then open [localhost:3000](http://localhost:3000).

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) for the code layout, tests, and contribution steps.

## License

[MIT](LICENSE)

## Browser storage and privacy

Open **Privacy & storage** in the workspace to turn off **Remember workspace after refresh**. This clears the app's saved documents, schema, and settings and keeps the current workspace in memory only. Download anything you need before refreshing or closing the tab. The storage preference itself is remembered when browser storage is available.

Document processing is local. Site analytics and editor asset loading may make network requests; importing from a URL contacts that URL. Secret detection is a review aid and may miss sensitive values.

Tree keyboard controls: Up/Down move between visible nodes, Right expands or enters a node, Left collapses or returns to its parent, and Home/End move to the first/last visible node. Enter/Space selects and toggles a container. Shift+F10 opens node actions. Action menus support arrows, Home/End, Escape, and return focus to their trigger. Paged children remain available through the Show next button.

Comparison presets: use Strict, Match records by ID, or API responses in Compare. Expand Customize rules to edit array matching, path filters, case rules, and numeric tolerance, then save a named preset. Up to 20 presets are stored locally when workspace saving is enabled; memory-only mode keeps them only for the open workspace session.

Public tool pages are available at `/json-compare`, `/compare-json-arrays-by-id`, `/json-redactor`, and `/json-formatter`. `npm run build` prerenders the homepage, help, and tool pages and writes unique metadata for all routes. Vercel serves these HTML files directly; the editing workspace remains client-rendered. The public formatter keeps its input in memory.

## Performance

Run `npm run benchmark` for reproducible worker benchmarks. See [measurements and guardrails](docs/PERFORMANCE.md) for the recorded run, bounded views/storage/history, and what the measurements do and do not cover.

## Working with two documents

In Split view, use the right header to switch from Linked tree to Second document. The second document shares the right-hand buffer with Compare. Choose Code, Tree or Table independently on either side. Edit in Code, then select an array of objects in Tree to inspect it in Table. Drag the divider, use its arrow keys, or double-click to reset. Narrow layouts stack the panels.

In Linked tree, click a value in Code to select the corresponding node or select a tree node to highlight its source. Source mapping stops at two million characters. Keys containing dots or brackets use quoted bracket notation.

More → History keeps up to 20 recent edits per open tab within the snapshot size limit and the last 10 closed documents in memory. Reloading the page clears this history. The browser storage preference controls the current workspace separately.

More → Utilities accepts separate input for JSON string escaping and unescaping, TypeScript type inference, CSV import and export, and JWT inspection. CSV import preserves cells as strings. JWT inspection only decodes data. It does not verify signatures. Use Copy or Download to leave the document unchanged.

## Verification

Use npm test -- --watchAll=false --runInBand for the unit and component tests. Run npm run build before npm run smoke. The smoke script serves the production build on loopback and runs desktop Chrome with isolated sample data. Set CHROME_BIN to the browser executable outside the default Windows Chrome location. The export checks inspect generated blobs without saving files.

Use npm run benchmark with Node 24 to run the worker against reordered records, nested data and large change sets. The engine lives in src/engine. Structural comparisons retain both tree locations and the original document address separately from each display label. Matching by ID preserves the order of retained records when exporting edits.
