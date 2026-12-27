

export function SanitizerOptions({ sanitizer }) {
  const { redactionOptions, updateRedactionOptions } = sanitizer;

  return (
    <details className="border border-slate-800 bg-[#101419]">
      <summary className="cursor-pointer px-4 py-3 text-xs font-semibold text-slate-300 hover:text-white">
        Redaction rules
        <span className="ml-2 font-normal text-slate-500">Common credential keys and token formats are enabled</span>
      </summary>
      <div className="grid gap-4 border-t border-slate-800 p-4 lg:grid-cols-[16rem_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="block space-y-2 text-xs text-slate-300">
          <span>Replacement value</span>
          <input
            value={redactionOptions.replacement}
            onChange={(event) => updateRedactionOptions({ replacement: event.target.value })}
            className="w-full border border-slate-700 bg-[#0b0d10] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
          />
        </label>
        <label className="block space-y-2 text-xs text-slate-300">
          <span>Additional sensitive keys</span>
          <input
            value={redactionOptions.customKeys}
            onChange={(event) => updateRedactionOptions({ customKeys: event.target.value })}
            placeholder="pin, signingKey, connectionPassword"
            className="w-full border border-slate-700 bg-[#0b0d10] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
          />
          <span className="block leading-5 text-slate-500">Comma-separated. Matching ignores case, dashes, and underscores.</span>
        </label>
        <label className="flex items-start gap-3 border border-slate-800 bg-[#0c0f13] p-3 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={redactionOptions.detectValuePatterns}
            onChange={(event) => updateRedactionOptions({ detectValuePatterns: event.target.checked })}
            className="mt-0.5 accent-cyan-500"
          />
          <span>
            Detect token values
            <span className="mt-1 block leading-5 text-slate-500">Authorization values, JWTs, cloud tokens, private keys, and credential URLs.</span>
          </span>
        </label>
      </div>
    </details>
  );
}
