import { useEffect, useMemo, useState } from 'react';
import { Download, Moon, Sun } from 'lucide-react';
import { DatasetView } from './components/DatasetView';
import { ModelsView } from './components/ModelsView';
import { OverviewView } from './components/OverviewView';
import { ReadmeStudioView } from './components/ReadmeStudioView';
import { StructureView } from './components/StructureView';
import { DEFAULT_README_CONFIG } from './data/snappiPaperData';
import type { ReadmeConfig, ViewTab } from './types/snappi';
import { downloadTextFile } from './utils/clipboard';
import { generateReadmeMarkdown } from './utils/snappiLogic';

const CONFIG_STORAGE_KEY = 'snappi_readme_config_v1';
const THEME_STORAGE_KEY = 'snappi_theme_v1';

const NAV_ITEMS: { id: ViewTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'structure', label: 'Structure' },
  { id: 'dataset', label: 'Dataset' },
  { id: 'models', label: 'Models' },
  { id: 'readme', label: 'README' },
];

function loadInitialConfig(): ReadmeConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_README_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ReadmeConfig>;
    return {
      ...DEFAULT_README_CONFIG,
      ...parsed,
      sections: {
        ...DEFAULT_README_CONFIG.sections,
        ...(parsed.sections ?? {}),
      },
    };
  } catch {
    return DEFAULT_README_CONFIG;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('overview');
  const [config, setConfig] = useState<ReadmeConfig>(loadInitialConfig);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const readmeMarkdown = useMemo(() => generateReadmeMarkdown(config), [config]);

  const handleDownloadReadme = () => {
    downloadTextFile('README.md', readmeMarkdown, 'text/markdown;charset=utf-8');
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_README_CONFIG);
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa] text-[#1f2328] transition-colors dark:bg-[#0d1117] dark:text-[#e6edf3]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#d0d7de] bg-white/95 backdrop-blur-sm dark:border-[#30363d] dark:bg-[#161b22]/95">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="font-display text-lg font-bold tracking-tight text-[#1f2328] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] dark:text-[#e6edf3]"
          >
            SNAPPI
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary sections" className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`border-b-2 py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] ${
                    active
                      ? 'border-[#0969da] text-[#1f2328] dark:border-[#58a6ff] dark:text-[#e6edf3]'
                      : 'border-transparent text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadReadme}
              className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#0969da] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0860ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da] whitespace-nowrap shrink-0 dark:bg-[#2f81f7] dark:hover:bg-[#388bfd]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download README
            </button>
          </div>
        </div>
      </header>

      {/* Mobile tab strip (all 5 tabs fit comfortably on 390px) */}
      <div className="border-b border-[#d0d7de] bg-white px-3 dark:border-[#30363d] dark:bg-[#161b22] md:hidden">
        <nav aria-label="Mobile sections" className="flex items-center justify-between gap-1 overflow-x-auto py-2">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#ddf4ff] text-[#0969da] dark:bg-[#1f6feb]/20 dark:text-[#58a6ff]'
                    : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sub-toolbar with context breadcrumb + theme switch */}
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 pt-5 sm:px-6">
        <p className="min-w-0 truncate font-mono text-xs text-[#57606a] dark:text-[#8b949e]">
          <span className="hidden sm:inline">
            {config.githubOwner || 'your-username'}/{config.repoName || 'snappi-tcp-analysis'} /{' '}
          </span>
          <span className="sm:hidden">{config.repoName || 'snappi-tcp-analysis'} / </span>
          <span className="capitalize text-[#1f2328] dark:text-[#e6edf3]">{activeTab}</span>
        </p>

        <button
          type="button"
          onClick={() => setIsDark((prev) => !prev)}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-[#d0d7de] bg-white px-2.5 py-1 text-xs font-medium text-[#57606a] transition-colors hover:bg-[#f6f8fa] hover:text-[#1f2328] whitespace-nowrap shrink-0 dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
        >
          {isDark ? (
            <>
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              Light
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              Dark
            </>
          )}
        </button>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-[1280px] px-4 pb-16 pt-6 sm:px-6">
        {activeTab === 'overview' && (
          <OverviewView
            config={config}
            readmeMarkdown={readmeMarkdown}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'structure' && (
          <StructureView config={config} readmeMarkdown={readmeMarkdown} />
        )}
        {activeTab === 'dataset' && <DatasetView />}
        {activeTab === 'models' && <ModelsView />}
        {activeTab === 'readme' && (
          <ReadmeStudioView
            config={config}
            readmeMarkdown={readmeMarkdown}
            onChangeConfig={setConfig}
            onResetConfig={handleResetConfig}
          />
        )}
      </main>

      <footer className="border-t border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-[#57606a] sm:flex-row sm:items-center sm:px-6 dark:text-[#8b949e]">
          <p>SNAPPI GitHub Repository Organizer · Figures &amp; tables sourced directly from the submitted manuscript.</p>
          <button
            type="button"
            onClick={() => setActiveTab('readme')}
            className="font-medium text-[#0969da] hover:underline dark:text-[#58a6ff]"
          >
            Export README.md
          </button>
        </div>
      </footer>
    </div>
  );
}
