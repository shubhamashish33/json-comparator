import { stringify } from "../workbenchOperations";

export function PathsView({ processing, selection, nodes }) {
  const { leftParsed } = processing;
  const { selectPath, openContext } = selection;
  const { editNode } = nodes;
  const flattened = leftParsed.index?.rows || [];
  return (
    <div className="h-[calc(100vh-14rem)] overflow-auto p-3 font-mono">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-[#101419] text-slate-500">
          <tr><th className="border-b border-slate-800 py-2">Path</th><th className="border-b border-slate-800 py-2">Type</th><th className="border-b border-slate-800 py-2">Value</th></tr>
        </thead>
        <tbody>
          {flattened.map((row) => (
            <tr
              key={row.path}
              onClick={(event) => selectPath(row.path === "root" ? "" : row.path, event)}
              onDoubleClick={() => editNode(row.path === "root" ? "" : row.path)}
              onContextMenu={(event) => openContext(row.path === "root" ? "" : row.path, event)}
              className="cursor-default hover:bg-slate-900"
            >
              <td className="border-b border-slate-900 py-2 pr-3 text-cyan-300">{row.path}</td>
              <td className="border-b border-slate-900 py-2 pr-3 text-slate-500">{row.type}</td>
              <td className="max-w-xl truncate border-b border-slate-900 py-2 text-slate-300">{typeof row.value === "object" ? stringify(row.value, 0) : String(row.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
