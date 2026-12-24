import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileCode2,
  Folder,
  FolderOpen,
  Search,
  Terminal,
} from 'lucide-react';
import { REPO_TREE } from '../data/snappiPaperData';
import type { ReadmeConfig, RepoNode } from '../types/snappi';
import { copyText, downloadTextFile } from '../utils/clipboard';
import { filterRepoTree, flattenRepoFiles, generateScaffoldScript } from '../utils/snappiLogic';

interface StructureViewProps {
  config: ReadmeConfig;
  readmeMarkdown: string;
}

export function StructureView({ config, readmeMarkdown }: StructureViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState('ebpf/trace_package.sh');
  const [expandedDirs, setExpandedDirs] = useState<Record<string, boolean>>({
    configs: true,
    data: true,
    'data/manifests': true,
    'data/raw_traces': true,
    'data/processed': true,
    ebpf: true,
    src: true,
    'src/preprocessing': true,
    'src/features': true,
    'src/models': true,
    models: true,
    notebooks: true,
    results: true,
    docs: true,
  });
  const [copiedFile, setCopiedFile] = useState(false);

  const filteredTree = useMemo(() => filterRepoTree(REPO_TREE, searchQuery), [searchQuery]);
  const allFiles = useMemo(() => flattenRepoFiles(REPO_TREE), []);
  const selectedFile = allFiles.find((f) => f.path === selectedPath) ?? allFiles[0];

  const displayContent =
    selectedFile?.path === 'README.md'
      ? readmeMarkdown
      : (selectedFile?.template ??
        `# ${selectedFile?.name}\n# ${selectedFile?.description ?? 'Placeholder file inside repository blueprint.'}`);

  const toggleDir = (path: string) => {
    setExpandedDirs((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const handleCopyFile = async () => {
    const ok = await copyText(displayContent);
    if (ok) {
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 2000);
    }
  };

  const handleDownloadFile = () => {
    if (!selectedFile) return;
    downloadTextFile(selectedFile.name, displayContent);
  };

  const handleDownloadScaffold = () => {
    const script = generateScaffoldScript(config);
    downloadTextFile('scaffold_snappi_repo.sh', script, 'application/x-sh');
  };

  const renderNode = (node: RepoNode, depth: number) => {
    const isExpanded = searchQuery.trim().length > 0 || expandedDirs[node.path] !== false;
    const isSelected = node.type === 'file' && node.path === selectedFile?.path;
    const paddingLeft = 12 + depth * 16;

    if (node.type === 'dir') {
      return (
        <div key={node.path}>
          <button
            type="button"
            onClick={() => toggleDir(node.path)}
            style={{ paddingLeft }}
            aria-expanded={isExpanded}
            className="flex w-full items-center gap-2 py-1.5 pr-3 text-left text-sm text-[#1f2328] transition-colors hover:bg-[#f6f8fa] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0969da] dark:text-[#e6edf3] dark:hover:bg-[#1f242c]"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#57606a] dark:text-[#8b949e]" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#57606a] dark:text-[#8b949e]" aria-hidden="true" />
            )}
            {isExpanded ? (
              <FolderOpen className="h-4 w-4 shrink-0 text-[#0969da] dark:text-[#58a6ff]" aria-hidden="true" />
            ) : (
              <Folder className="h-4 w-4 shrink-0 text-[#54aeff] dark:text-[#58a6ff]" aria-hidden="true" />
            )}
            <span className="truncate font-mono text-[13px] font-medium">{node.name}</span>
          </button>
          {isExpanded && node.children?.map((child) => renderNode(child, depth + 1))}
        </div>
      );
    }

    return (
      <button
        key={node.path}
        type="button"
        onClick={() => setSelectedPath(node.path)}
        style={{ paddingLeft: paddingLeft + 18 }}
        aria-current={isSelected ? 'true' : undefined}
        className={`flex w-full items-center gap-2 py-1.5 pr-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0969da] ${
          isSelected
            ? 'bg-[#ddf4ff]/70 font-medium text-[#0969da] dark:bg-[#1f6feb]/20 dark:text-[#58a6ff]'
            : 'text-[#57606a] hover:bg-[#f6f8fa] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:bg-[#1f242c] dark:hover:text-[#e6edf3]'
        }`}
      >
        <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate font-mono text-[13px]">{node.name}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
            GitHub Repository Structure
          </h1>
          <p className="mt-1 text-sm text-[#57606a] dark:text-[#8b949e]">
            Clean folder layout separating datasets, eBPF scripts, feature engineering, models, notebooks, and results.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadScaffold}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#0969da] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0860ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] whitespace-nowrap shrink-0 dark:bg-[#2f81f7] dark:hover:bg-[#388bfd]"
        >
          <Terminal className="h-4 w-4" aria-hidden="true" />
          Download Scaffold Script
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* File Tree Pane */}
        <aside className="flex flex-col overflow-hidden rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-4">
          <div className="border-b border-[#d0d7de] p-3 dark:border-[#30363d]">
            <label htmlFor="repo-search" className="sr-only">
              Search repository files
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57606a] dark:text-[#8b949e]"
                aria-hidden="true"
              />
              <input
                id="repo-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter files (e.g. tcp, shap, yaml)..."
                className="w-full rounded-md border border-[#d0d7de] bg-[#f6f8fa] py-1.5 pl-9 pr-3 text-sm text-[#1f2328] placeholder-[#57606a] focus:border-[#0969da] focus:bg-white focus:outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:placeholder-[#8b949e] dark:focus:border-[#58a6ff]"
              />
            </div>
          </div>

          <div className="code-scroll max-h-[560px] flex-1 overflow-y-auto py-2">
            {filteredTree.length > 0 ? (
              filteredTree.map((node) => renderNode(node, 0))
            ) : (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-[#57606a] dark:text-[#8b949e]">
                  No files match &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-xs font-medium text-[#0969da] hover:underline dark:text-[#58a6ff]"
                >
                  Clear filter
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* File Preview Pane */}
        <section className="flex flex-col overflow-hidden rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-3 dark:border-[#30363d] dark:bg-[#0d1117]">
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                {config.repoName || 'snappi-tcp-analysis'}/{selectedFile?.path}
              </p>
              <p className="mt-0.5 text-xs text-[#57606a] dark:text-[#8b949e]">
                {selectedFile?.format ?? 'File'} · {selectedFile?.description}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyFile}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#eaeef2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] whitespace-nowrap shrink-0 dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
              >
                {copiedFile ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1a7f37] dark:text-[#3fb950]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#d0d7de] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#eaeef2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] whitespace-nowrap shrink-0 dark:border-[#30363d] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
            </div>
          </div>

          <pre className="code-scroll max-h-[540px] flex-1 overflow-auto bg-white p-5 font-mono text-[13px] leading-relaxed text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
            <code>{displayContent}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
