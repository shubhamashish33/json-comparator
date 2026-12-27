import React from "react";
import SiteHeader from "./components/SiteHeader";
import { CheckCircle2, FilePlus2, FileSearch, GitCompare, Keyboard, ListTree, ShieldCheck, Table2, Wand2 } from "lucide-react";

const HelpSection = ({ icon: Icon, title, children }) => (
  <section className="rounded-lg border border-slate-800 bg-[#101419] p-5">
    <div className="mb-4 flex items-center gap-3 border-b border-slate-800 pb-3">
      <Icon className="h-5 w-5 text-cyan-400" />
      <h2 className="text-base font-semibold text-white">{title}</h2>
    </div>
    <div className="space-y-4 text-sm leading-6 text-slate-300">{children}</div>
  </section>
);

const CodeBlock = ({ children }) => (
  <pre className="overflow-auto border border-slate-800 bg-[#080a0d] p-3 text-xs leading-5 text-slate-200">
    <code>{children}</code>
  </pre>
);

const HelpPage = () => {


  return (
    <div className="public-site guide-page">
      <SiteHeader/>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <section className="mb-6 border border-slate-800 bg-[#101419] p-5">
          <div className="mb-2 text-xs uppercase text-cyan-300">JSONEditor / Help</div>
          <h1 className="text-3xl font-semibold text-white">Workspace guide</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">
            Paste, validate, explore, compare, query, and sanitize JSON without sending document contents to a server.
          </p>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <HelpSection icon={Table2} title="Table Mode">
            <p>Table mode is for arrays of objects. It can render a root array, or a nested array selected from the Tree view.</p>
            <CodeBlock>{`{
  "users": [
    { "id": 1, "name": "Ada", "active": true },
    { "id": 2, "name": "Linus", "active": false }
  ]
}`}</CodeBlock>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Open Editor and keep Tree mode selected.</li>
              <li>Click the `users` node.</li>
              <li>Switch to Table mode.</li>
              <li>Click or right-click cells to select, edit, or act on nested values.</li>
            </ol>
            <p className="text-slate-500">Large tables are capped for responsiveness: rows are limited and columns are sampled from early object rows.</p>
          </HelpSection>

          <HelpSection icon={FileSearch} title="Query">
            <p>Query provides live JMESPath results for filtering and projection. Switch to Simple path when you already know one exact location.</p>
            <CodeBlock>{`users[?active].{name: name, email: email}
[*].id
keys(@)`}</CodeBlock>
            <p>Advanced transforms run local JavaScript against a cloned JSON value. Use them only when a JMESPath expression is not enough.</p>
            <CodeBlock>{`value.users = value.users.filter((user) => user.active);
return value;`}</CodeBlock>
            <p className="text-slate-500">Transforms are local to your browser, but they are still code you author and run intentionally.</p>
          </HelpSection>

          <HelpSection icon={GitCompare} title="Compare">
            <p>Compare mode has two views: Text and Tree. Text lets you edit both sides and highlights text differences as you type.</p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Choose an open document for each side, or keep the right side as Temporary input.</li>
              <li>Use Text to paste or edit either side. Editing a selected right document turns it into temporary input so the original tab is not changed.</li>
              <li>Click Compare values.</li>
              <li>Filter structural results or download JSON Patch and merged JSON from Export. Edit either input and compare again to refresh the results.</li>
              <li>Switch to Tree to compare automatically, then use Previous or Next to review changes by JSON path.</li>
            </ol>
            <p>Diff paths are highlighted in both trees, and the active diff panel shows the focused left/right value preview.</p>
            <p>When using an object match key, duplicate keys are retained and compared in appearance order with stable occurrence identifiers so duplicate differences remain individually identifiable without index overlap. Extra duplicates are reported as added or removed. Items missing the key preserve true positional fallback semantics by comparing at their array index, and numeric and string key values are normalized while respecting comparison settings.</p>
          </HelpSection>

          <HelpSection icon={ShieldCheck} title="Sanitize Secrets">
            <p>Sanitize is a self-contained workflow for producing JSON that is safer to share. Detection and replacement happen locally in the browser.</p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Paste JSON into the Source JSON editor, import a file, or load the example.</li>
              <li>Click `Redact secrets`.</li>
              <li>Review the Safe JSON output and the paths that changed.</li>
              <li>Copy or download the result. Use `Replace source` only when you want to keep editing the sanitized document.</li>
            </ol>
            <ul className="list-disc space-y-2 pl-5">
              <li>Common keys such as `password`, `apiKey`, `clientSecret`, and `accessToken` are detected automatically.</li>
              <li>Key matching ignores case, underscores, and dashes.</li>
              <li>You can add project-specific key names such as `pin` or `signingKey`.</li>
              <li>Optional value detection recognizes authorization headers, JWTs, AWS and GitHub tokens, private keys, and credential URLs.</li>
            </ul>
            <p>The detection list shows paths and reasons only. It does not repeat the original secret values.</p>
            <p className="text-slate-500">Advanced rules are collapsed by default. Replacing the source uses the normal history flow, so the change can be undone.</p>
          </HelpSection>

          <HelpSection icon={FilePlus2} title="Document Tabs">
            <p>Use the plus button above the toolbar or press Ctrl/Cmd+N to create a document. Each tab keeps its own JSON while you switch between tasks.</p>
            <p>Small documents are restored in this browser. Large documents remain memory-only and show a notice before you leave.</p>
          </HelpSection>

          <HelpSection icon={CheckCircle2} title="JSON Schema">
            <p>Open More → JSON Schema, paste a schema, and enable validation. Problems list the affected JSON path; click one to reveal it in Tree mode.</p>
            <p className="text-slate-500">Schema compilation and document validation are local. Invalid schemas are reported separately from document problems.</p>
          </HelpSection>

          <HelpSection icon={Keyboard} title="Keyboard Shortcuts">
            <ul className="list-disc space-y-2 pl-5">
              <li>Ctrl/Cmd+N — new document</li>
              <li>Ctrl/Cmd+K — open Search everything (commands, documents, and JSON)</li>
              <li>Ctrl/Cmd+Shift+F — format the active document</li>
              <li>Ctrl/Cmd+Shift+M — minify the active document</li>
            </ul>
          </HelpSection>

          <HelpSection icon={ListTree} title="Large JSON Tips">
            <ul className="list-disc space-y-2 pl-5">
              <li>Use Tree mode for inspection because child nodes are paged.</li>
              <li>Use search results in the sidebar, then press Enter to jump between matches.</li>
              <li>Use the fixed scroll-to-top button after deep tree navigation.</li>
              <li>Large documents stay in memory only and are not restored from localStorage.</li>
            </ul>
          </HelpSection>

          <HelpSection icon={Wand2} title="Repair, Format, Minify">
            <p>Repair handles common JSON-ish input such as comments, trailing commas, unquoted keys, and single-quoted strings.</p>
            <p>Format expands valid JSON with indentation. Minify removes whitespace for smaller exports.</p>
            <p className="text-slate-500">For invalid JSON, check the parse error location before comparing or validating.</p>
          </HelpSection>
        </div>
      </main>
    </div>
  );
};

export default HelpPage;
