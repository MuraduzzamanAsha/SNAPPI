import { useMemo, useState } from 'react';
import {
  ABLATION_ROWS,
  DYSEC_COMPARISON,
  LIMITATIONS,
  MODEL_BENCHMARKS,
  SHAP_FEATURES,
} from '../data/snappiPaperData';
import type { ModelKey } from '../types/snappi';
import { computeConfusionMetrics } from '../utils/snappiLogic';

type ShapFilter = 'all' | 'TF-IDF' | 'SEF';

export function ModelsView() {
  const [selectedModelKey, setSelectedModelKey] = useState<ModelKey>('rf');
  const [shapFilter, setShapFilter] = useState<ShapFilter>('all');
  const [selectedAblationIdx, setSelectedAblationIdx] = useState(1);

  const selectedModel = MODEL_BENCHMARKS.find((m) => m.key === selectedModelKey) ?? MODEL_BENCHMARKS[0];
  const cmMetrics = useMemo(
    () => computeConfusionMetrics(selectedModel.confusion),
    [selectedModel.confusion],
  );
  const filteredShap = useMemo(
    () => SHAP_FEATURES.filter((f) => (shapFilter === 'all' ? true : f.group === shapFilter)),
    [shapFilter],
  );
  const selectedAblation = ABLATION_ROWS[selectedAblationIdx];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
          Models, Ablation &amp; SHAP Interpretability
        </h1>
        <p className="mt-1 text-sm text-[#57606a] dark:text-[#8b949e]">
          Empirical results across 1,871 packages (held-out test set n = 281, stratified 5-fold cross-validation).
        </p>
      </div>

      {/* Table IV Model Comparison + Visual Bar Chart */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
          Classifier Performance Comparison (Table IV &amp; Fig. 4)
        </h2>

        <div className="overflow-x-auto rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22]">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="border-b border-[#d0d7de] bg-[#f6f8fa] text-xs font-semibold text-[#57606a] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#8b949e]">
              <tr>
                <th className="px-4 py-3">Model</th>
                <th className="px-4 py-3 text-right">Train Acc</th>
                <th className="px-4 py-3 text-right">CV (5-Fold)</th>
                <th className="px-4 py-3 text-right">Val Acc</th>
                <th className="px-4 py-3 text-right">Test Acc</th>
                <th className="px-4 py-3 text-right">Precision</th>
                <th className="px-4 py-3 text-right">Recall</th>
                <th className="px-4 py-3 text-right">F1</th>
                <th className="px-4 py-3 text-right">ROC-AUC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
              {MODEL_BENCHMARKS.map((m) => {
                const derived = computeConfusionMetrics(m.confusion);
                const isSelected = m.key === selectedModelKey;
                return (
                  <tr
                    key={m.key}
                    onClick={() => setSelectedModelKey(m.key)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#ddf4ff]/50 dark:bg-[#1f6feb]/15'
                        : 'hover:bg-[#f6f8fa] dark:hover:bg-[#1f242c]'
                    }`}
                  >
                    <td className="px-4 py-3 font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                      {m.name}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#57606a] dark:text-[#8b949e]">
                      {m.trainAccuracy.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#57606a] dark:text-[#8b949e]">
                      {m.cvMean.toFixed(2)} ± {m.cvStd.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#57606a] dark:text-[#8b949e]">
                      {m.valAccuracy.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#0969da] dark:text-[#58a6ff]">
                      {m.testAccuracy.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                      {derived.precision.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                      {derived.recall.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                      {derived.f1.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                      {m.auc.toFixed(4)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Confusion Matrix Inspector + DySec Benchmark */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Confusion Matrix */}
        <div className="rounded-lg border border-[#d0d7de] bg-white p-6 dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                Confusion Matrix (Fig. 5)
              </h2>
              <p className="text-xs text-[#57606a] dark:text-[#8b949e]">
                Held-out test set · Class 0 = Benign · Class 1 = Malicious (n = {cmMetrics.total})
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-md bg-[#eaeef2] p-1 dark:bg-[#21262d]">
              {MODEL_BENCHMARKS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setSelectedModelKey(m.key)}
                  aria-pressed={selectedModelKey === m.key}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedModelKey === m.key
                      ? 'bg-white text-[#1f2328] shadow-xs dark:bg-[#0d1117] dark:text-[#e6edf3]'
                      : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                  }`}
                >
                  {m.shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-md border border-[#d0d7de] bg-[#ddf4ff]/50 p-5 dark:border-[#30363d] dark:bg-[#1f6feb]/15">
              <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">True Negative (TN)</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                {selectedModel.confusion.tn}
              </p>
              <p className="mt-1 text-[11px] text-[#57606a] dark:text-[#8b949e]">Benign → Benign</p>
            </div>
            <div className="rounded-md border border-[#d0d7de] bg-[#ffebe9]/70 p-5 dark:border-[#30363d] dark:bg-[#da3633]/15">
              <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">False Positive (FP)</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#cf222e] dark:text-[#ff7b72]">
                {selectedModel.confusion.fp}
              </p>
              <p className="mt-1 text-[11px] text-[#57606a] dark:text-[#8b949e]">Benign → Malicious</p>
            </div>
            <div className="rounded-md border border-[#d0d7de] bg-[#fff8c5]/70 p-5 dark:border-[#30363d] dark:bg-[#d29922]/15">
              <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">False Negative (FN)</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#9a6700] dark:text-[#e3b341]">
                {selectedModel.confusion.fn}
              </p>
              <p className="mt-1 text-[11px] text-[#57606a] dark:text-[#8b949e]">Malicious → Benign</p>
            </div>
            <div className="rounded-md border border-[#d0d7de] bg-[#dafbe1]/70 p-5 dark:border-[#30363d] dark:bg-[#238636]/15">
              <p className="text-xs font-medium text-[#57606a] dark:text-[#8b949e]">True Positive (TP)</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
                {selectedModel.confusion.tp}
              </p>
              <p className="mt-1 text-[11px] text-[#57606a] dark:text-[#8b949e]">Malicious → Malicious</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#d0d7de] pt-4 text-xs dark:border-[#30363d] sm:grid-cols-4">
            <div>
              <span className="text-[#57606a] dark:text-[#8b949e]">Accuracy</span>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                {cmMetrics.accuracy.toFixed(2)}%
              </p>
            </div>
            <div>
              <span className="text-[#57606a] dark:text-[#8b949e]">Precision</span>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                {cmMetrics.precision.toFixed(2)}%
              </p>
            </div>
            <div>
              <span className="text-[#57606a] dark:text-[#8b949e]">FPR</span>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                {cmMetrics.fpr.toFixed(2)}%
              </p>
            </div>
            <div>
              <span className="text-[#57606a] dark:text-[#8b949e]">FNR</span>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                {cmMetrics.fnr.toFixed(2)}%
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#57606a] dark:text-[#8b949e]">
            {selectedModel.notes}
          </p>
        </div>

        {/* DySec Comparison (Table V) */}
        <div className="flex flex-col justify-between rounded-lg border border-[#d0d7de] bg-white p-6 dark:border-[#30363d] dark:bg-[#161b22] lg:col-span-6">
          <div>
            <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              Benchmark vs. DySec (Table V)
            </h2>
            <p className="mt-0.5 text-xs text-[#57606a] dark:text-[#8b949e]">
              Random Forest comparison against published DySec TCP-only and 6-trace combined results.
            </p>

            <div className="mt-6 space-y-5">
              {DYSEC_COMPARISON.map((row) => (
                <div key={row.method} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span
                      className={
                        row.highlight
                          ? 'font-semibold text-[#0969da] dark:text-[#58a6ff]'
                          : 'font-medium text-[#1f2328] dark:text-[#e6edf3]'
                      }
                    >
                      {row.method}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                      {row.accuracy.toFixed(2)}% acc · {row.f1.toFixed(2)}% F1
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-sm bg-[#eaeef2] dark:bg-[#21262d]">
                    <div
                      className={
                        row.highlight
                          ? 'h-full bg-[#0969da] dark:bg-[#58a6ff]'
                          : 'h-full bg-[#8c959f] dark:bg-[#6e7681]'
                      }
                      style={{ width: `${row.accuracy}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#57606a] dark:text-[#8b949e]">
                    {row.traceTypes} · {row.featureComponents} · {row.misclassification.toFixed(2)}% misclassification
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-6 border-t border-[#d0d7de] pt-4 text-xs leading-relaxed text-[#57606a] dark:border-[#30363d] dark:text-[#8b949e]">
            SNAPPI achieves <strong>+9.14 pp</strong> higher accuracy than DySec&apos;s published TCP-only result
            (83.74%) while using a single lightweight eBPF probe. Because dataset sizes and node counts differ, treat
            this as a contextual reference rather than a controlled head-to-head run.
          </p>
        </div>
      </section>

      {/* Feature-Set Ablation Study (Table III) */}
      <section className="rounded-lg border border-[#d0d7de] bg-white p-6 dark:border-[#30363d] dark:bg-[#161b22]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              Feature-Set Ablation Study (Table III)
            </h2>
            <p className="text-xs text-[#57606a] dark:text-[#8b949e]">
              Click any configuration row to compare RF, DT, SVM, and LR test accuracy. Feature 22 = transition
              frequencies; 6 = transition patterns; 13 = process–IP diversity.
            </p>
          </div>
          <span className="font-mono text-xs font-medium text-[#1a7f37] dark:text-[#3fb950]">
            RF gain from Feature 22: +27.04 pp
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-5">
            {ABLATION_ROWS.map((row, idx) => {
              const active = idx === selectedAblationIdx;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={() => setSelectedAblationIdx(idx)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'border-[#0969da] bg-[#ddf4ff]/50 font-semibold text-[#1f2328] dark:border-[#58a6ff] dark:bg-[#1f6feb]/15 dark:text-[#e6edf3]'
                      : 'border-[#d0d7de] bg-white text-[#57606a] hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#8b949e] dark:hover:bg-[#1f242c]'
                  }`}
                >
                  <span className="font-mono text-xs truncate">
                    {row.label}
                    {row.selected ? ' (Selected)' : ''}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#0969da] dark:text-[#58a6ff] shrink-0">
                    RF {row.rf.toFixed(2)}%
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-center space-y-4 lg:col-span-7 lg:pl-4">
            <div>
              <p className="font-mono text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                {selectedAblation.label}
              </p>
              <p className="mt-0.5 text-xs text-[#57606a] dark:text-[#8b949e]">
                {selectedAblation.description}
              </p>
            </div>
            {[
              { name: 'Random Forest', val: selectedAblation.rf, color: 'bg-[#0969da] dark:bg-[#58a6ff]' },
              { name: 'Decision Tree', val: selectedAblation.dt, color: 'bg-[#1a7f37] dark:bg-[#3fb950]' },
              { name: 'SVM', val: selectedAblation.svm, color: 'bg-[#9a6700] dark:bg-[#d29922]' },
              { name: 'Logistic Regression', val: selectedAblation.lr, color: 'bg-[#8c959f] dark:bg-[#6e7681]' },
            ].map((bar) => (
              <div key={bar.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1f2328] dark:text-[#e6edf3]">{bar.name}</span>
                  <span className="font-mono font-semibold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                    {bar.val.toFixed(2)}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-sm bg-[#eaeef2] dark:bg-[#21262d]">
                  <div className={`h-full transition-all duration-200 ${bar.color}`} style={{ width: `${bar.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHAP Feature Importance Ranking (Fig. 7) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              SHAP Feature Importance Ranking (Fig. 7 Order)
            </h2>
            <p className="text-xs text-[#57606a] dark:text-[#8b949e]">
              Top 20 features ordered by mean absolute SHAP value on the Random Forest test predictions (relative rank bar).
            </p>
          </div>
          <div className="inline-flex items-center gap-1 rounded-md bg-[#eaeef2] p-1 dark:bg-[#21262d]">
            {(['all', 'TF-IDF', 'SEF'] as ShapFilter[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setShapFilter(key)}
                aria-pressed={shapFilter === key}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  shapFilter === key
                    ? 'bg-white text-[#1f2328] shadow-xs dark:bg-[#0d1117] dark:text-[#e6edf3]'
                    : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                }`}
              >
                {key === 'all' ? 'All (20)' : key === 'TF-IDF' ? 'TF-IDF (15)' : 'SEF (5)'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#d0d7de] bg-white dark:border-[#30363d] dark:bg-[#161b22]">
          <div className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
            {filteredShap.map((feat) => (
              <div
                key={feat.id}
                className="grid grid-cols-1 items-center gap-2 px-4 py-2.5 sm:grid-cols-12 sm:gap-4"
              >
                <div className="flex items-center gap-2.5 sm:col-span-5">
                  <span className="w-6 font-mono text-xs text-[#57606a] tabular-nums dark:text-[#8b949e]">
                    #{feat.shapRank}
                  </span>
                  <code className="truncate font-mono text-xs font-medium text-[#1f2328] dark:text-[#e6edf3]">
                    {feat.name}
                  </code>
                </div>
                <div className="sm:col-span-3">
                  <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[#eaeef2] dark:bg-[#21262d]">
                    <div
                      className={
                        feat.group === 'SEF'
                          ? 'h-full bg-[#1a7f37] dark:bg-[#3fb950]'
                          : 'h-full bg-[#0969da] dark:bg-[#58a6ff]'
                      }
                      style={{ width: `${feat.relativeImportance}%` }}
                    />
                  </div>
                </div>
                <div className="text-xs text-[#57606a] dark:text-[#8b949e] sm:col-span-4">
                  <span className="font-medium text-[#1f2328] dark:text-[#e6edf3]">{feat.group}</span> ·{' '}
                  {feat.signalInterpretation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Limitations / Threats to Validity */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#1f2328] dark:text-[#e6edf3]">
          Threats to Validity &amp; Limitations (Section V.D)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {LIMITATIONS.map((lim) => (
            <div
              key={lim.title}
              className="rounded-lg border border-[#d0d7de] bg-white p-4 dark:border-[#30363d] dark:bg-[#161b22]"
            >
              <h3 className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">{lim.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606a] dark:text-[#8b949e]">{lim.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
