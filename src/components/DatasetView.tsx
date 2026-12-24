import { useState } from 'react';
import { CheckSquare, Square, ShieldAlert } from 'lucide-react';
import {
  ALGORITHM_STEPS,
  DATASET_OUTCOMES,
  LOG_TYPES,
  SHAP_FEATURES,
  TRACE_SCHEMA_FIELDS,
} from '../data/snappiPaperData';
import { computeDatasetTotals } from '../utils/snappiLogic';

type OutcomeFilter = 'all' | 'success' | 'failure';

const RELEASE_CHECKLIST = [
  'Exclude raw malicious .whl / .tar.gz archives; share derived traces & feature CSVs only.',
  'Include SHA-256 package hashes and DySec_Registry label source reference.',
  'Publish full tcp.log archives on Zenodo or GitHub Releases (or track via Git LFS).',
  'Commit compact processed matrix (1,871 rows × 24 numeric features + label) directly in data/processed/.',
  'Provide exact feature_schema.json and execution_outcomes.csv alongside README.md.',
];

export function DatasetView() {
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>('all');
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({ 0: true, 1: true });

  const totals = computeDatasetTotals(DATASET_OUTCOMES);
  const visibleOutcomes = DATASET_OUTCOMES.filter((row) =>
    outcomeFilter === 'all' ? true : row.status === outcomeFilter,
  );
  const sefFeatures = SHAP_FEATURES.filter((f) => f.group === 'SEF');

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-10">
      {/* Header & Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
            Dataset &amp; Trace Acquisition Analysis
          </h1>
          <p className="mt-1 text-sm text-[#57606a] dark:text-[#8b949e]">
            Dynamic execution outcomes (Table II), BCC <code className="font-mono text-xs">tcpstates</code> schema,
            Algorithm 1 protocol, and GitHub release checklist.
          </p>
        </div>
        <div className="font-mono text-xs text-[#57606a] dark:text-[#8b949e]">
          {totals.attemptedTotal.toLocaleString()} attempted · {totals.successTotal.toLocaleString()} succeeded ·{' '}
          {totals.failedTotal} excluded
        </div>
      </div>

      {/* Table II Execution Outcomes */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              Execution Outcomes Breakdown (Table II)
            </h2>
            <p className="text-xs text-[#57606a] dark:text-[#8b949e]">
              Success rate: {((totals.successMalicious / totals.attemptedMalicious) * 100).toFixed(1)}% malicious ·{' '}
              {((totals.successBenign / totals.attemptedBenign) * 100).toFixed(1)}% benign
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-md bg-[#eaeef2] p-1 dark:bg-[#21262d]">
            {(['all', 'success', 'failure'] as OutcomeFilter[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setOutcomeFilter(key)}
                aria-pressed={outcomeFilter === key}
                className={`rounded px-3 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  outcomeFilter === key
                    ? 'bg-white text-[#1f2328] shadow-xs dark:bg-[#0d1117] dark:text-[#e6edf3]'
                    : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                }`}
              >
                {key === 'all' ? 'All Outcomes' : key === 'success' ? 'Succeeded' : 'Failures Only'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="border-b border-[#d0d7de] bg-[#f6f8fa] text-xs font-semibold text-[#57606a] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#8b949e]">
              <tr>
                <th className="px-4 py-3">Outcome Category</th>
                <th className="px-4 py-3 text-right">Malicious</th>
                <th className="px-4 py-3 text-right">Benign</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Class Split</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
              {visibleOutcomes.map((row) => {
                const rowTotal = row.malicious + row.benign;
                const malPct = rowTotal > 0 ? (row.malicious / rowTotal) * 100 : 0;
                return (
                  <tr key={row.category} className="hover:bg-[#f6f8fa] dark:hover:bg-[#1f242c]">
                    <td className="px-4 py-2.5 font-medium text-[#1f2328] dark:text-[#e6edf3]">
                      {row.category}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#cf222e] dark:text-[#ff7b72]">
                      {row.malicious}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#0969da] dark:text-[#58a6ff]">
                      {row.benign}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums font-medium text-[#1f2328] dark:text-[#e6edf3]">
                      {rowTotal}
                    </td>
                    <td className="w-44 px-4 py-2.5">
                      <div
                        className="flex h-2 w-full overflow-hidden rounded-sm bg-[#eaeef2] dark:bg-[#21262d]"
                        title={`${malPct.toFixed(0)}% malicious / ${(100 - malPct).toFixed(0)}% benign`}
                      >
                        <div className="bg-[#cf222e] dark:bg-[#f85149]" style={{ width: `${malPct}%` }} />
                        <div className="bg-[#0969da] dark:bg-[#58a6ff]" style={{ width: `${100 - malPct}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-[#d0d7de] bg-[#f6f8fa] font-semibold dark:border-[#30363d] dark:bg-[#0d1117]">
                <td className="px-4 py-3 text-[#1f2328] dark:text-[#e6edf3]">Total Attempted</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                  {totals.attemptedMalicious}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                  {totals.attemptedBenign}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                  {totals.attemptedTotal}
                </td>
                <td className="px-4 py-3 text-xs font-normal whitespace-nowrap text-[#57606a] dark:text-[#8b949e]">
                  <span className="text-[#cf222e] dark:text-[#ff7b72]">Malicious</span> ·{' '}
                  <span className="text-[#0969da] dark:text-[#58a6ff]">Benign</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Log Files & Schema */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
            Per-Package Log Files
          </h2>
          <div className="divide-y divide-[#d0d7de] rounded-lg border border-[#d0d7de] bg-white dark:divide-[#30363d] dark:border-[#30363d] dark:bg-[#161b22]">
            {LOG_TYPES.map((log) => (
              <div key={log.file} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-sm font-semibold text-[#0969da] dark:text-[#58a6ff]">
                    {log.file}
                  </code>
                  <span className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">{log.scope}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#57606a] dark:text-[#8b949e]">
                  {log.description}
                </p>
              </div>
            ))}
          </div>

          {/* 5 Selected Engineered Features Summary */}
          <h2 className="pt-2 text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
            Five Selected Aggregate Features (SEF)
          </h2>
          <div className="divide-y divide-[#d0d7de] rounded-lg border border-[#d0d7de] bg-white dark:divide-[#30363d] dark:border-[#30363d] dark:bg-[#161b22]">
            {sefFeatures.map((feat) => (
              <div key={feat.id} className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-xs font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    {feat.name}
                  </code>
                  <span className="font-mono text-[11px] text-[#57606a] dark:text-[#8b949e]">
                    SHAP #{feat.shapRank}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#57606a] dark:text-[#8b949e]">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
            Raw TCP Trace Schema (<code className="font-mono text-base">tcpstates</code>)
          </h2>
          <div className="overflow-x-auto rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22]">
            <table className="w-full min-w-[500px] border-collapse text-left text-sm">
              <thead className="border-b border-[#d0d7de] bg-[#f6f8fa] text-xs font-semibold text-[#57606a] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#8b949e]">
                <tr>
                  <th className="px-4 py-2.5">Attribute</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
                {TRACE_SCHEMA_FIELDS.map((field) => (
                  <tr key={field.field}>
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-[#1f2328] dark:text-[#e6edf3] whitespace-nowrap">
                      {field.field}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#57606a] dark:text-[#8b949e] whitespace-nowrap">
                      {field.type}
                    </td>
                    <td className="px-4 py-2.5 text-xs leading-relaxed text-[#57606a] dark:text-[#8b949e]">
                      {field.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Algorithm 1 Steps */}
          <h2 className="pt-2 text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
            Algorithm 1: Trace Collection Protocol
          </h2>
          <div className="rounded-lg border border-[#d0d7de] bg-white p-4 dark:border-[#30363d] dark:bg-[#161b22]">
            <ol className="space-y-2.5 text-sm">
              {ALGORITHM_STEPS.map((step) => (
                <li key={step.phase} className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:gap-3">
                  <span className="font-mono text-xs font-semibold text-[#0969da] dark:text-[#58a6ff] sm:col-span-2">
                    {step.phase}
                  </span>
                  <span className="text-xs leading-relaxed text-[#1f2328] dark:text-[#e6edf3] sm:col-span-10">
                    {step.line}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* GitHub Dataset Release Checklist */}
      <section className="rounded-lg border border-[#d0d7de] bg-white p-6 dark:border-[#30363d] dark:bg-[#161b22]">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#9a6700] dark:text-[#d29922]" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              Pre-Upload Checklist for GitHub Dataset Release
            </h2>
            <p className="mt-0.5 text-sm text-[#57606a] dark:text-[#8b949e]">
              Track what you have prepared before pushing the SNAPPI dataset publicly.
            </p>
            <div className="mt-4 divide-y divide-[#d0d7de] dark:divide-[#30363d]">
              {RELEASE_CHECKLIST.map((item, idx) => {
                const checked = Boolean(checkedItems[idx]);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleCheck(idx)}
                    aria-pressed={checked}
                    className="flex w-full items-start gap-3 py-3 text-left text-sm transition-colors hover:text-[#0969da] dark:hover:text-[#58a6ff]"
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#1a7f37] dark:text-[#3fb950]" aria-hidden="true" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#57606a] dark:text-[#8b949e]" aria-hidden="true" />
                    )}
                    <span
                      className={
                        checked
                          ? 'line-through text-[#57606a] dark:text-[#8b949e]'
                          : 'text-[#1f2328] dark:text-[#e6edf3]'
                      }
                    >
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
