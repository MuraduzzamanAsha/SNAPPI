import { useState } from 'react';
import { ArrowRight, Check, Copy, FolderTree, FileText, Server, ShieldAlert } from 'lucide-react';
import {
  CONTRIBUTIONS,
  HARDWARE_SPECS,
  LOG_TYPES,
  PAPER_META,
  PIPELINE_STAGES,
  PRIOR_WORK_COMPARISON,
} from '../data/snappiPaperData';
import type { ReadmeConfig, ViewTab } from '../types/snappi';
import { copyText } from '../utils/clipboard';

interface OverviewViewProps {
  config: ReadmeConfig;
  readmeMarkdown: string;
  onNavigate: (tab: ViewTab) => void;
}

export function OverviewView({ config, readmeMarkdown, onNavigate }: OverviewViewProps) {
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const [copiedReadme, setCopiedReadme] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const activeStage = PIPELINE_STAGES[selectedStageIdx];
  const repoSlug = `${config.githubOwner || 'your-username'}/${config.repoName || 'snappi-tcp-analysis'}`;

  const handleCopyReadme = async () => {
    const ok = await copyText(readmeMarkdown);
    if (ok) {
      setCopiedReadme(true);
      setTimeout(() => setCopiedReadme(false), 2000);
    }
  };

  return (
    <div className="space-y-10">
      {/* Hero Banner — Repository Identity & Abstract */}
      <section className="rounded-lg border border-[#d0d7de] bg-white p-6 dark:border-[#30363d] dark:bg-[#161b22] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
              <span className="font-mono text-[#1f2328] dark:text-[#e6edf3]">{repoSlug}</span>
              <span aria-hidden="true">·</span>
              <span>{config.venue} ({config.year})</span>
              <span aria-hidden="true">·</span>
              <span>{config.license} License</span>
              <span aria-hidden="true">·</span>
              <span>Python 3.11.9</span>
            </div>

            <h1 className="text-balance text-2xl font-bold tracking-tight text-[#1f2328] dark:text-[#e6edf3] sm:text-4xl">
              {PAPER_META.title}
            </h1>

            <p className="max-w-2xl text-[15px] leading-relaxed text-[#57606a] dark:text-[#8b949e]">
              {PAPER_META.abstract}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('readme')}
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#0969da] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0860ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] whitespace-nowrap shrink-0 dark:bg-[#2f81f7] dark:hover:bg-[#388bfd]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Open README Studio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('structure')}
                className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-4 py-2 text-sm font-medium text-[#1f2328] transition-colors hover:bg-[#eaeef2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] whitespace-nowrap shrink-0 dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
              >
                <FolderTree className="h-4 w-4" aria-hidden="true" />
                Browse Repo Structure
              </button>
              <button
                type="button"
                onClick={handleCopyReadme}
                className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#d0d7de] bg-white px-4 py-2 text-sm font-medium text-[#1f2328] transition-colors hover:bg-[#f6f8fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] whitespace-nowrap shrink-0 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:hover:bg-[#161b22]"
              >
                {copiedReadme ? (
                  <>
                    <Check className="h-4 w-4 text-[#1a7f37] dark:text-[#3fb950]" aria-hidden="true" />
                    Copied README.md
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy README.md
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="shrink-0 rounded-md border border-[#d0d7de] bg-[#f6f8fa] p-4 dark:border-[#30363d] dark:bg-[#0d1117] lg:w-72">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#57606a] dark:text-[#8b949e]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#9a6700] dark:text-[#d29922]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#1f2328] dark:text-[#e6edf3]">Safe GitHub Release Rule</p>
                <p className="mt-1">
                  Upload derived <code className="font-mono text-[11px]">tcp.log</code> traces and feature CSVs only.
                  Keep raw malicious wheels excluded via <code className="font-mono text-[11px]">.gitignore</code>.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Key Metrics Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#d0d7de] pt-6 dark:border-[#30363d] lg:grid-cols-4 lg:gap-8">
          <div>
            <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">Executed Packages</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
              {PAPER_META.totalExecuted.toLocaleString()}
            </p>
            <p className="mt-0.5 text-xs text-[#57606a] dark:text-[#8b949e]">
              {PAPER_META.maliciousExecuted} malicious · {PAPER_META.benignExecuted} benign
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">Best Test Accuracy (RF)</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0969da] dark:text-[#58a6ff]">
              92.88%
            </p>
            <p className="mt-0.5 text-xs text-[#57606a] dark:text-[#8b949e]">
              5-fold CV 91.14 ± 1.58%
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">Random Forest ROC-AUC</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
              0.9831
            </p>
            <p className="mt-0.5 text-xs text-[#57606a] dark:text-[#8b949e]">
              Held-out test set n = {PAPER_META.testSplitCount}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">Feature Components</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
              {PAPER_META.totalComponents}
            </p>
            <p className="mt-0.5 text-xs text-[#57606a] dark:text-[#8b949e]">
              5 aggregate SEF · 1 TF-IDF (19d)
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 5-Stage Pipeline */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
              End-to-End SNAPPI Pipeline
            </h2>
            <p className="text-sm text-[#57606a] dark:text-[#8b949e]">
              Select any stage to inspect its inputs, outputs, parameters, and mapped GitHub path.
            </p>
          </div>
          <span className="font-mono text-xs text-[#57606a] dark:text-[#8b949e]">
            Stage {activeStage.number} of 05
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {PIPELINE_STAGES.map((stage, idx) => {
            const isActive = idx === selectedStageIdx;
            return (
              <button
                key={stage.number}
                type="button"
                onClick={() => setSelectedStageIdx(idx)}
                aria-pressed={isActive}
                className={`group flex flex-col items-start rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] ${
                  isActive
                    ? 'border-[#0969da] bg-[#ddf4ff]/40 dark:border-[#58a6ff] dark:bg-[#1f6feb]/15'
                    : 'border-[#d0d7de] bg-white hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#161b22] dark:hover:bg-[#1f242c]'
                }`}
              >
                <span
                  className={`font-mono text-xs font-medium ${
                    isActive ? 'text-[#0969da] dark:text-[#58a6ff]' : 'text-[#57606a] dark:text-[#8b949e]'
                  }`}
                >
                  {stage.number}
                </span>
                <span className="mt-1.5 text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  {stage.shortTitle}
                </span>
                <span
                  title={stage.repoPath}
                  className="mt-1 w-full truncate font-mono text-[11px] text-[#57606a] dark:text-[#8b949e]"
                >
                  {stage.repoPath.split('/').slice(-2).filter(Boolean).join('/') || stage.repoPath}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-[#d0d7de] bg-white p-6 dark:border-[#30363d] dark:bg-[#161b22]">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-2 lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57606a] dark:text-[#8b949e]">
                <span className="font-mono font-medium text-[#0969da] dark:text-[#58a6ff]">
                  Stage {activeStage.number}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{activeStage.repoPath}</span>
              </div>
              <h3 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                {activeStage.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#57606a] dark:text-[#8b949e]">
                {activeStage.summary}
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-[#1f2328] dark:text-[#e6edf3]">
                {activeStage.keyDetails.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#0969da] dark:text-[#58a6ff]" aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 border-t border-[#d0d7de] pt-4 dark:border-[#30363d] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div>
                <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">Inputs</p>
                <p className="mt-1 text-sm text-[#1f2328] dark:text-[#e6edf3]">{activeStage.inputs}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">Outputs</p>
                <p className="mt-1 text-sm text-[#1f2328] dark:text-[#e6edf3]">{activeStage.outputs}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('structure')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0969da] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] dark:text-[#58a6ff]"
              >
                Inspect folder in Structure
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Isolated Raspberry Pi Cluster Showcase */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-6">
          {!imgFailed ? (
            <img
              src={PAPER_META.clusterImagePath}
              alt="Dual-cluster isolated Raspberry Pi rack architecture representing the nine-node SNAPPI dynamic tracing environment"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full min-h-[260px] w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-[#f6f8fa] p-8 text-center dark:bg-[#0d1117]">
              <Server className="h-10 w-10 text-[#0969da] dark:text-[#58a6ff]" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                Isolated 9-Node Dual-Cluster Testbed
              </p>
              <p className="mt-1 text-xs text-[#57606a] dark:text-[#8b949e]">
                Cluster-1 (pi-2..5) · Cluster-2 (pi-6..9) · Master pi-1
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[#d0d7de] bg-white p-6 dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-6">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
              Isolated Testbed &amp; Trace Outputs
            </h2>
            <p className="mt-1 text-sm text-[#57606a] dark:text-[#8b949e]">
              Hardware and kernel instrumentation specifications from Section IV.A–B.
            </p>
            <dl className="mt-5 divide-y divide-[#d0d7de] text-sm dark:divide-[#30363d]">
              {HARDWARE_SPECS.map((spec) => (
                <div key={spec.label} className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="font-medium text-[#57606a] dark:text-[#8b949e]">{spec.label}</dt>
                  <dd className="text-[#1f2328] dark:text-[#e6edf3] sm:col-span-2">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#d0d7de] pt-4 dark:border-[#30363d] sm:grid-cols-3">
            {LOG_TYPES.map((log) => (
              <div key={log.file}>
                <p className="font-mono text-xs font-semibold text-[#0969da] dark:text-[#58a6ff]">{log.file}</p>
                <p className="mt-0.5 text-xs font-medium text-[#1f2328] dark:text-[#e6edf3]">{log.scope}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Contributions */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
          Core Contributions
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CONTRIBUTIONS.map((item) => (
            <article
              key={item.code}
              className="rounded-lg border border-[#d0d7de] bg-white p-5 dark:border-[#30363d] dark:bg-[#161b22]"
            >
              <p className="font-mono text-xs font-semibold text-[#0969da] dark:text-[#58a6ff]">{item.code}</p>
              <h3 className="mt-1.5 text-base font-semibold text-[#1f2328] dark:text-[#e6edf3]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57606a] dark:text-[#8b949e]">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Comparative Positioning Table (Table I) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
            Positioning vs. Existing Approaches (Table I)
          </h2>
          <p className="text-sm text-[#57606a] dark:text-[#8b949e]">
            SNAPPI is the only framework relying exclusively on kernel-level TCP behavioral signals.
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22]">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead className="border-b border-[#d0d7de] bg-[#f6f8fa] text-xs font-semibold text-[#57606a] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#8b949e]">
              <tr>
                <th className="px-4 py-3">Approach</th>
                <th className="px-4 py-3">Paradigm</th>
                <th className="px-4 py-3">Packages (M / B)</th>
                <th className="px-4 py-3">TCP-Specific</th>
                <th className="px-4 py-3">Only TCP</th>
                <th className="px-4 py-3">Features</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
              {PRIOR_WORK_COMPARISON.map((row) => (
                <tr
                  key={row.approach}
                  className={
                    row.highlight
                      ? 'bg-[#ddf4ff]/40 font-medium dark:bg-[#1f6feb]/15'
                      : 'hover:bg-[#f6f8fa] dark:hover:bg-[#1f242c]'
                  }
                >
                  <td className="px-4 py-3 text-[#1f2328] dark:text-[#e6edf3]">
                    {row.approach}{' '}
                    <span className="font-mono text-xs text-[#57606a] dark:text-[#8b949e]">{row.ref}</span>
                  </td>
                  <td className="px-4 py-3 text-[#57606a] dark:text-[#8b949e]">{row.paradigm}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                    {row.packages}
                  </td>
                  <td className="px-4 py-3 text-[#1f2328] dark:text-[#e6edf3]">{row.tcpSpecific}</td>
                  <td className="px-4 py-3 text-[#1f2328] dark:text-[#e6edf3]">
                    {row.onlyTcp ? (
                      <span className="font-semibold text-[#1a7f37] dark:text-[#3fb950]">Yes</span>
                    ) : (
                      <span className="text-[#57606a] dark:text-[#8b949e]">No</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#1f2328] dark:text-[#e6edf3]">
                    {row.featureCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
