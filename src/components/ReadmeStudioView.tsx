import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import {
  ABLATION_ROWS,
  ALGORITHM_STEPS,
  DATASET_OUTCOMES,
  DYSEC_COMPARISON,
  HARDWARE_SPECS,
  LIMITATIONS,
  MODEL_BENCHMARKS,
  PAPER_META,
} from '../data/snappiPaperData';
import type { ReadmeConfig, ReadmeSectionsConfig } from '../types/snappi';
import { copyText, downloadTextFile } from '../utils/clipboard';
import {
  computeConfusionMetrics,
  computeDatasetTotals,
  generateCitationCff,
  generateScaffoldScript,
  renderAsciiTree,
} from '../utils/snappiLogic';

interface ReadmeStudioViewProps {
  config: ReadmeConfig;
  readmeMarkdown: string;
  onChangeConfig: (next: ReadmeConfig) => void;
  onResetConfig: () => void;
}

type StudioPane = 'preview' | 'raw' | 'companions';

const SECTION_LABELS: { key: keyof ReadmeSectionsConfig; label: string }[] = [
  { key: 'badges', label: 'Shields.io Badges' },
  { key: 'safetyNotice', label: 'Security & Ethics Notice' },
  { key: 'keyResults', label: 'Key Results Table' },
  { key: 'pipeline', label: 'Mermaid Pipeline Diagram' },
  { key: 'architecture', label: 'Testbed Architecture' },
  { key: 'dataset', label: 'Dataset & Feature Schema' },
  { key: 'algorithm', label: 'Algorithm 1 Protocol' },
  { key: 'ablation', label: 'Ablation Study Table' },
  { key: 'dysecComparison', label: 'DySec Comparison' },
  { key: 'repoStructure', label: 'Repository Tree' },
  { key: 'quickstart', label: 'Quickstart Commands' },
  { key: 'limitations', label: 'Limitations' },
  { key: 'citation', label: 'BibTeX Citation' },
];

export function ReadmeStudioView({
  config,
  readmeMarkdown,
  onChangeConfig,
  onResetConfig,
}: ReadmeStudioViewProps) {
  const [pane, setPane] = useState<StudioPane>('preview');
  const [companionTab, setCompanionTab] = useState<'cff' | 'scaffold' | 'gitignore'>('cff');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const citationCff = useMemo(() => generateCitationCff(config), [config]);
  const scaffoldScript = useMemo(() => generateScaffoldScript(config), [config]);
  const gitignoreText = useMemo(
    () => `# Python
__pycache__/
*.py[cod]
.venv/
venv/

# Safety: never commit raw malicious archives
data/raw_packages/
*.whl
*.tar.gz
*.zip

# Large raw logs (use Git LFS or Zenodo)
data/raw_traces/*.log
!data/raw_traces/sample_tcp.log

# Model binaries
models/artifacts/*.pkl
models/artifacts/*.joblib
.ipynb_checkpoints/
.DS_Store
`,
    [],
  );

  const totals = useMemo(() => computeDatasetTotals(DATASET_OUTCOMES), []);
  const repoSlug = `${config.githubOwner.trim() || 'your-username'}/${config.repoName.trim() || 'snappi-tcp-analysis'}`;
  const citeKey = `snappi${config.year.replace(/\D/g, '') || '2026'}`;

  const activeCompanionContent =
    companionTab === 'cff' ? citationCff : companionTab === 'scaffold' ? scaffoldScript : gitignoreText;
  const activeCompanionName =
    companionTab === 'cff' ? 'CITATION.cff' : companionTab === 'scaffold' ? 'scaffold_repo.sh' : '.gitignore';

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const updateField = <K extends keyof ReadmeConfig>(field: K, value: ReadmeConfig[K]) => {
    onChangeConfig({ ...config, [field]: value });
  };

  const toggleSection = (key: keyof ReadmeSectionsConfig) => {
    onChangeConfig({
      ...config,
      sections: {
        ...config.sections,
        [key]: !config.sections[key],
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
            README.md Studio
          </h1>
          <p className="mt-1 text-sm text-[#57606a] dark:text-[#8b949e]">
            Customize repository metadata and sections, preview the rendered GitHub page, and copy or download your files.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetConfig}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#57606a] transition-colors hover:bg-[#f6f8fa] hover:text-[#1f2328] whitespace-nowrap shrink-0 dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Defaults
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Customization Controls */}
        <aside className="space-y-6 rounded-lg border border-[#d0d7de] bg-white p-5 dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-4">
          <div className="space-y-3.5">
            <h2 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              Repository Metadata
            </h2>

            <div>
              <label htmlFor="cfg-owner" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                GitHub Username / Org
              </label>
              <input
                id="cfg-owner"
                type="text"
                value={config.githubOwner}
                onChange={(e) => updateField('githubOwner', e.target.value)}
                className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 font-mono text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
              />
            </div>

            <div>
              <label htmlFor="cfg-repo" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                Repository Name
              </label>
              <input
                id="cfg-repo"
                type="text"
                value={config.repoName}
                onChange={(e) => updateField('repoName', e.target.value)}
                className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 font-mono text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
              />
            </div>

            <div>
              <label htmlFor="cfg-authors" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                Authors
              </label>
              <input
                id="cfg-authors"
                type="text"
                value={config.authors}
                onChange={(e) => updateField('authors', e.target.value)}
                className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cfg-year" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                  Year
                </label>
                <input
                  id="cfg-year"
                  type="text"
                  value={config.year}
                  onChange={(e) => updateField('year', e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 font-mono text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
                />
              </div>
              <div>
                <label htmlFor="cfg-license" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                  License
                </label>
                <select
                  id="cfg-license"
                  value={config.license}
                  onChange={(e) => updateField('license', e.target.value as ReadmeConfig['license'])}
                  className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-2.5 py-1.5 text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
                >
                  <option value="MIT">MIT</option>
                  <option value="Apache-2.0">Apache-2.0</option>
                  <option value="CC-BY-4.0">CC-BY-4.0</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="cfg-venue" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                Venue / Journal Status
              </label>
              <input
                id="cfg-venue"
                type="text"
                value={config.venue}
                onChange={(e) => updateField('venue', e.target.value)}
                className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
              />
            </div>

            <div>
              <label htmlFor="cfg-paper" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                Paper / Preprint URL
              </label>
              <input
                id="cfg-paper"
                type="url"
                value={config.paperUrl}
                onChange={(e) => updateField('paperUrl', e.target.value)}
                className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 font-mono text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
              />
            </div>

            <div>
              <label htmlFor="cfg-dataset" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                Dataset Download URL
              </label>
              <input
                id="cfg-dataset"
                type="url"
                value={config.datasetUrl}
                onChange={(e) => updateField('datasetUrl', e.target.value)}
                className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 font-mono text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
              />
            </div>

            <div>
              <label htmlFor="cfg-email" className="block text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                Contact Email
              </label>
              <input
                id="cfg-email"
                type="email"
                value={config.contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                className="mt-1 w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 font-mono text-xs text-[#1f2328] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:focus:border-[#58a6ff]"
              />
            </div>
          </div>

          <div className="border-t border-[#d0d7de] pt-5 dark:border-[#30363d]">
            <h2 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              Include Sections
            </h2>
            <div className="mt-3 space-y-2">
              {SECTION_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-[#1f2328] dark:text-[#e6edf3]"
                >
                  <input
                    type="checkbox"
                    checked={config.sections[item.key]}
                    onChange={() => toggleSection(item.key)}
                    className="h-4 w-4 rounded border-[#d0d7de] text-[#0969da] focus:ring-[#0969da] dark:border-[#30363d] dark:bg-[#0d1117]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Live Output Pane */}
        <section className="flex flex-col overflow-hidden rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="inline-flex items-center gap-1 rounded-md bg-[#eaeef2] p-1 dark:bg-[#21262d]">
              <button
                type="button"
                onClick={() => setPane('preview')}
                aria-pressed={pane === 'preview'}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pane === 'preview'
                    ? 'bg-white text-[#1f2328] shadow-xs dark:bg-[#0d1117] dark:text-[#e6edf3]'
                    : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                }`}
              >
                GitHub Preview
              </button>
              <button
                type="button"
                onClick={() => setPane('raw')}
                aria-pressed={pane === 'raw'}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pane === 'raw'
                    ? 'bg-white text-[#1f2328] shadow-xs dark:bg-[#0d1117] dark:text-[#e6edf3]'
                    : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                }`}
              >
                Raw Markdown
              </button>
              <button
                type="button"
                onClick={() => setPane('companions')}
                aria-pressed={pane === 'companions'}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pane === 'companions'
                    ? 'bg-white text-[#1f2328] shadow-xs dark:bg-[#0d1117] dark:text-[#e6edf3]'
                    : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                }`}
              >
                Companion Files
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    pane === 'companions' ? companionTab : 'readme',
                    pane === 'companions' ? activeCompanionContent : readmeMarkdown,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#eaeef2] whitespace-nowrap shrink-0 dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
              >
                {copiedId === (pane === 'companions' ? companionTab : 'readme') ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1a7f37] dark:text-[#3fb950]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy {pane === 'companions' ? activeCompanionName : 'README.md'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    pane === 'companions' ? activeCompanionName : 'README.md',
                    pane === 'companions' ? activeCompanionContent : readmeMarkdown,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0969da] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0860ca] whitespace-nowrap shrink-0 dark:bg-[#2f81f7] dark:hover:bg-[#388bfd]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
            </div>
          </div>

          {/* Preview Pane (Safe pure JSX rendering matching GitHub Markdown layout) */}
          {pane === 'preview' && (
            <div className="code-scroll max-h-[820px] overflow-y-auto p-6 sm:p-8">
              <article className="space-y-6 text-sm leading-relaxed text-[#1f2328] dark:text-[#e6edf3]">
                <header className="border-b border-[#d0d7de] pb-4 dark:border-[#30363d]">
                  <h2 className="text-2xl font-bold tracking-tight">
                    SNAPPI: Suspicious Network Analysis for Python Package Index
                  </h2>
                  <p className="mt-2 text-sm text-[#57606a] dark:text-[#8b949e]">
                    Dynamic TCP-only malicious PyPI package detection using kernel-level eBPF tracing and a compact
                    6-feature machine learning pipeline.
                  </p>
                  {config.sections.badges && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[#57606a] dark:text-[#8b949e]">
                      <span>Python 3.11.9</span>
                      <span aria-hidden="true">·</span>
                      <span>eBPF / tcpstates</span>
                      <span aria-hidden="true">·</span>
                      <span>1,871 packages</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0969da] dark:text-[#58a6ff]">RF 92.88%</span>
                      <span aria-hidden="true">·</span>
                      <span>ROC-AUC 0.9831</span>
                      <span aria-hidden="true">·</span>
                      <span>{config.license}</span>
                    </div>
                  )}
                </header>

                <section className="space-y-2">
                  <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                    Overview
                  </h3>
                  <p className="text-[#1f2328] dark:text-[#e6edf3]">{PAPER_META.abstract}</p>
                  <ul className="space-y-1 text-xs text-[#57606a] dark:text-[#8b949e]">
                    <li>
                      Repository: <code className="font-mono text-[#0969da] dark:text-[#58a6ff]">{repoSlug}</code>
                    </li>
                    <li>
                      Paper: <span className="font-mono break-all">{config.paperUrl}</span>
                    </li>
                    <li>
                      Dataset: <span className="font-mono break-all">{config.datasetUrl}</span>
                    </li>
                  </ul>
                </section>

                {config.sections.safetyNotice && (
                  <section className="rounded-md border border-[#d4a72c]/50 bg-[#fff8c5]/50 p-4 text-xs leading-relaxed text-[#1f2328] dark:border-[#9e6a03]/60 dark:bg-[#9e6a03]/15 dark:text-[#e6edf3]">
                    <p className="font-semibold">Security &amp; Ethics Notice</p>
                    <p className="mt-1">
                      This repository distributes derived TCP state-transition traces, feature matrices, and analysis
                      scripts only. Live malicious Python package archives are intentionally excluded. Always execute
                      dynamic tracing inside an isolated sandbox network.
                    </p>
                  </section>
                )}

                {config.sections.keyResults && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Key Results (6-Feature TCP Representation)
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[540px] border-collapse border border-[#d0d7de] text-xs dark:border-[#30363d]">
                        <thead className="bg-[#f6f8fa] dark:bg-[#0d1117]">
                          <tr>
                            <th className="border border-[#d0d7de] px-3 py-2 text-left dark:border-[#30363d]">Model</th>
                            <th className="border border-[#d0d7de] px-3 py-2 text-right dark:border-[#30363d]">5-Fold CV</th>
                            <th className="border border-[#d0d7de] px-3 py-2 text-right dark:border-[#30363d]">Val</th>
                            <th className="border border-[#d0d7de] px-3 py-2 text-right dark:border-[#30363d]">Test</th>
                            <th className="border border-[#d0d7de] px-3 py-2 text-right dark:border-[#30363d]">F1</th>
                            <th className="border border-[#d0d7de] px-3 py-2 text-right dark:border-[#30363d]">ROC-AUC</th>
                          </tr>
                        </thead>
                        <tbody>
                          {MODEL_BENCHMARKS.map((m) => {
                            const c = computeConfusionMetrics(m.confusion);
                            return (
                              <tr key={m.key}>
                                <td className="border border-[#d0d7de] px-3 py-1.5 font-medium dark:border-[#30363d]">{m.name}</td>
                                <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">
                                  {m.cvMean.toFixed(2)} ± {m.cvStd.toFixed(2)}%
                                </td>
                                <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">
                                  {m.valAccuracy.toFixed(2)}%
                                </td>
                                <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono font-semibold tabular-nums dark:border-[#30363d]">
                                  {m.testAccuracy.toFixed(2)}%
                                </td>
                                <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">
                                  {c.f1.toFixed(2)}%
                                </td>
                                <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">
                                  {m.auc.toFixed(4)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {config.sections.pipeline && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      SNAPPI Pipeline
                    </h3>
                    <div className="rounded-md border border-[#d0d7de] bg-[#f6f8fa] p-4 font-mono text-xs text-[#1f2328] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3]">
                      DySec_Registry → 9-Node Pi eBPF tcpstates → TCP Log Filtering (1,871) → 5 SEF + 19d TF-IDF → RF / DT / SVM / LR + SHAP
                    </div>
                  </section>
                )}

                {config.sections.architecture && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Testbed Architecture
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[460px] border-collapse border border-[#d0d7de] text-xs dark:border-[#30363d]">
                        <thead className="bg-[#f6f8fa] dark:bg-[#0d1117]">
                          <tr>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-left dark:border-[#30363d]">Component</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-left dark:border-[#30363d]">Specification</th>
                          </tr>
                        </thead>
                        <tbody>
                          {HARDWARE_SPECS.map((spec) => (
                            <tr key={spec.label}>
                              <td className="border border-[#d0d7de] px-3 py-1.5 font-medium whitespace-nowrap dark:border-[#30363d]">
                                {spec.label}
                              </td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 dark:border-[#30363d]">
                                {spec.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {config.sections.dataset && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Dataset Summary
                    </h3>
                    <p className="text-xs text-[#57606a] dark:text-[#8b949e]">
                      {totals.attemptedTotal.toLocaleString()} attempted ({totals.attemptedMalicious} malicious /{' '}
                      {totals.attemptedBenign} benign) → {totals.successTotal.toLocaleString()} executed cleanly (
                      {totals.successMalicious} malicious / {totals.successBenign} benign), {totals.failedTotal} excluded.
                    </p>
                  </section>
                )}

                {config.sections.algorithm && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Trace Acquisition Protocol (Algorithm 1)
                    </h3>
                    <ul className="list-disc space-y-1 pl-5 text-xs">
                      {ALGORITHM_STEPS.map((s) => (
                        <li key={s.phase}>
                          <strong>{s.phase}:</strong> {s.line}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {config.sections.ablation && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Feature-Set Ablation Study
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[460px] border-collapse border border-[#d0d7de] text-xs dark:border-[#30363d]">
                        <thead className="bg-[#f6f8fa] dark:bg-[#0d1117]">
                          <tr>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-left dark:border-[#30363d]">Feature Set</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-right dark:border-[#30363d]">RF</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-right dark:border-[#30363d]">DT</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-right dark:border-[#30363d]">SVM</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-right dark:border-[#30363d]">LR</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ABLATION_ROWS.map((r) => (
                            <tr key={r.label}>
                              <td className="border border-[#d0d7de] px-3 py-1.5 font-mono dark:border-[#30363d]">
                                {r.label}{r.selected ? ' (Selected)' : ''}
                              </td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">{r.rf.toFixed(2)}%</td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">{r.dt.toFixed(2)}%</td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">{r.svm.toFixed(2)}%</td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">{r.lr.toFixed(2)}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {config.sections.dysecComparison && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Comparison with DySec
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[460px] border-collapse border border-[#d0d7de] text-xs dark:border-[#30363d]">
                        <thead className="bg-[#f6f8fa] dark:bg-[#0d1117]">
                          <tr>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-left dark:border-[#30363d]">Method</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-left dark:border-[#30363d]">Traces</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-right dark:border-[#30363d]">Acc</th>
                            <th className="border border-[#d0d7de] px-3 py-1.5 text-right dark:border-[#30363d]">F1</th>
                          </tr>
                        </thead>
                        <tbody>
                          {DYSEC_COMPARISON.map((r) => (
                            <tr key={r.method}>
                              <td className="border border-[#d0d7de] px-3 py-1.5 font-medium dark:border-[#30363d]">{r.method}</td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 dark:border-[#30363d]">{r.traceTypes}</td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">{r.accuracy.toFixed(2)}%</td>
                              <td className="border border-[#d0d7de] px-3 py-1.5 text-right font-mono tabular-nums dark:border-[#30363d]">{r.f1.toFixed(2)}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {config.sections.repoStructure && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Repository Structure
                    </h3>
                    <pre className="code-scroll overflow-x-auto rounded-md border border-[#d0d7de] bg-[#f6f8fa] p-4 font-mono text-xs leading-relaxed dark:border-[#30363d] dark:bg-[#0d1117]">
                      <code>{renderAsciiTree(config.repoName || 'snappi-tcp-analysis')}</code>
                    </pre>
                  </section>
                )}

                {config.sections.quickstart && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Quickstart
                    </h3>
                    <pre className="code-scroll overflow-x-auto rounded-md border border-[#d0d7de] bg-[#f6f8fa] p-4 font-mono text-xs leading-relaxed dark:border-[#30363d] dark:bg-[#0d1117]">
                      <code>{`git clone https://github.com/${repoSlug}.git
cd ${config.repoName || 'snappi-tcp-analysis'}
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python src/models/train_evaluate.py`}</code>
                    </pre>
                  </section>
                )}

                {config.sections.limitations && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Limitations
                    </h3>
                    <ul className="list-disc space-y-1 pl-5 text-xs text-[#57606a] dark:text-[#8b949e]">
                      {LIMITATIONS.slice(0, 5).map((l) => (
                        <li key={l.title}>{l.detail}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {config.sections.citation && (
                  <section className="space-y-2">
                    <h3 className="border-b border-[#d0d7de] pb-1.5 text-lg font-semibold dark:border-[#30363d]">
                      Citation
                    </h3>
                    <pre className="code-scroll overflow-x-auto rounded-md border border-[#d0d7de] bg-[#f6f8fa] p-4 font-mono text-xs leading-relaxed dark:border-[#30363d] dark:bg-[#0d1117]">
                      <code>{`@article{${citeKey},
  title   = {${PAPER_META.title}},
  author  = {${config.authors}},
  journal = {${config.venue}},
  year    = {${config.year}},
  url     = {https://github.com/${repoSlug}}
}`}</code>
                    </pre>
                  </section>
                )}
              </article>
            </div>
          )}

          {/* Raw Markdown Pane */}
          {pane === 'raw' && (
            <pre className="code-scroll max-h-[820px] overflow-auto bg-white p-5 font-mono text-[13px] leading-relaxed text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
              <code>{readmeMarkdown}</code>
            </pre>
          )}

          {/* Companion Files Pane */}
          {pane === 'companions' && (
            <div className="flex flex-1 flex-col">
              <div className="flex items-center gap-4 border-b border-[#d0d7de] px-4 py-2 dark:border-[#30363d]">
                {([
                  { id: 'cff', label: 'CITATION.cff' },
                  { id: 'scaffold', label: 'scaffold_repo.sh' },
                  { id: 'gitignore', label: '.gitignore' },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCompanionTab(tab.id)}
                    aria-pressed={companionTab === tab.id}
                    className={`border-b-2 pb-1.5 pt-1 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      companionTab === tab.id
                        ? 'border-[#0969da] text-[#0969da] dark:border-[#58a6ff] dark:text-[#58a6ff]'
                        : 'border-transparent text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <pre className="code-scroll max-h-[760px] flex-1 overflow-auto bg-white p-5 font-mono text-[13px] leading-relaxed text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
                <code>{activeCompanionContent}</code>
              </pre>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
