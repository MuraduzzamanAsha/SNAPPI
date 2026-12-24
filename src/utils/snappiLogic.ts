import {
  ABLATION_ROWS,
  ALGORITHM_STEPS,
  DATASET_OUTCOMES,
  DYSEC_COMPARISON,
  MODEL_BENCHMARKS,
  PAPER_META,
  REPO_TREE,
} from '../data/snappiPaperData';
import type {
  ComputedConfusionMetrics,
  ConfusionMatrix,
  DatasetOutcomeRow,
  ReadmeConfig,
  RepoNode,
} from '../types/snappi';

export function computeConfusionMetrics(matrix: ConfusionMatrix): ComputedConfusionMetrics {
  const { tn, fp, fn, tp } = matrix;
  const total = tn + fp + fn + tp;
  if (total === 0) {
    return { total: 0, accuracy: 0, precision: 0, recall: 0, f1: 0, fpr: 0, fnr: 0 };
  }
  const accuracy = ((tp + tn) / total) * 100;
  const precision = tp + fp > 0 ? (tp / (tp + fp)) * 100 : 0;
  const recall = tp + fn > 0 ? (tp / (tp + fn)) * 100 : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const fpr = fp + tn > 0 ? (fp / (fp + tn)) * 100 : 0;
  const fnr = fn + tp > 0 ? (fn / (fn + tp)) * 100 : 0;

  return {
    total,
    accuracy: Number(accuracy.toFixed(2)),
    precision: Number(precision.toFixed(2)),
    recall: Number(recall.toFixed(2)),
    f1: Number(f1.toFixed(2)),
    fpr: Number(fpr.toFixed(2)),
    fnr: Number(fnr.toFixed(2)),
  };
}

export function computeDatasetTotals(rows: DatasetOutcomeRow[]) {
  return rows.reduce(
    (acc, row) => {
      acc.attemptedMalicious += row.malicious;
      acc.attemptedBenign += row.benign;
      if (row.status === 'success') {
        acc.successMalicious += row.malicious;
        acc.successBenign += row.benign;
      } else {
        acc.failedMalicious += row.malicious;
        acc.failedBenign += row.benign;
      }
      acc.attemptedTotal = acc.attemptedMalicious + acc.attemptedBenign;
      acc.successTotal = acc.successMalicious + acc.successBenign;
      acc.failedTotal = acc.failedMalicious + acc.failedBenign;
      return acc;
    },
    {
      attemptedMalicious: 0,
      attemptedBenign: 0,
      successMalicious: 0,
      successBenign: 0,
      failedMalicious: 0,
      failedBenign: 0,
      attemptedTotal: 0,
      successTotal: 0,
      failedTotal: 0,
    },
  );
}

export function filterRepoTree(nodes: RepoNode[], rawQuery: string): RepoNode[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return nodes;

  const result: RepoNode[] = [];
  for (const node of nodes) {
    const matchesSelf =
      node.name.toLowerCase().includes(query) ||
      node.path.toLowerCase().includes(query) ||
      node.description.toLowerCase().includes(query);

    if (node.type === 'dir' && node.children) {
      const filteredChildren = filterRepoTree(node.children, query);
      if (matchesSelf || filteredChildren.length > 0) {
        result.push({
          ...node,
          children: filteredChildren.length > 0 ? filteredChildren : node.children,
        });
      }
    } else if (matchesSelf) {
      result.push(node);
    }
  }
  return result;
}

export function flattenRepoFiles(nodes: RepoNode[]): RepoNode[] {
  const files: RepoNode[] = [];
  for (const node of nodes) {
    if (node.type === 'file') {
      files.push(node);
    } else if (node.children) {
      files.push(...flattenRepoFiles(node.children));
    }
  }
  return files;
}

export function renderAsciiTree(repoName: string, nodes: RepoNode[] = REPO_TREE): string {
  const lines: string[] = [`${repoName}/`];
  const walk = (items: RepoNode[], prefix: string) => {
    items.forEach((item, index) => {
      const isLast = index === items.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      const suffix = item.type === 'dir' ? '/' : '';
      lines.push(`${prefix}${connector}${item.name}${suffix}`);
      if (item.children && item.children.length > 0) {
        walk(item.children, `${prefix}${isLast ? '    ' : '│   '}`);
      }
    });
  };
  walk(nodes, '');
  return lines.join('\n');
}

export function generateReadmeMarkdown(config: ReadmeConfig): string {
  const owner = config.githubOwner.trim() || 'your-username';
  const repo = config.repoName.trim() || 'snappi-tcp-analysis';
  const repoSlug = `${owner}/${repo}`;
  const citeKey = `snappi${config.year.replace(/\D/g, '') || '2026'}`;
  const parts: string[] = [];

  parts.push(`# SNAPPI: Suspicious Network Analysis for Python Package Index\n`);
  parts.push(
    `> **Dynamic TCP-only malicious PyPI package detection using kernel-level eBPF tracing and a compact 6-feature machine learning pipeline.**`,
  );

  if (config.sections.badges) {
    parts.push(
      [
        `![Python](https://img.shields.io/badge/Python-3.11.9-3776AB?logo=python&logoColor=white)`,
        `![eBPF](https://img.shields.io/badge/Kernel-eBPF%20%7C%20tcpstates-2563EB)`,
        `![Dataset](https://img.shields.io/badge/Dataset-1%2C871%20packages-16A34A)`,
        `![Best%20Accuracy](https://img.shields.io/badge/RF%20Accuracy-92.88%25-0969DA)`,
        `![ROC--AUC](https://img.shields.io/badge/ROC--AUC-0.9831-0969DA)`,
        `![License](https://img.shields.io/badge/License-${encodeURIComponent(config.license)}-57606A)`,
      ].join(' '),
    );
  }

  parts.push(
    `## Overview\n\n${PAPER_META.abstract}\n\n- **Paper:** [Read Preprint / PDF](${config.paperUrl})\n- **Dataset:** [Download Traces & Processed Features](${config.datasetUrl})\n- **Status:** ${config.venue} (${config.year})`,
  );

  if (config.sections.safetyNotice) {
    parts.push(
      `> **Security & Ethics Notice**\n> This repository distributes **derived TCP state-transition traces, feature matrices, and analysis scripts only**. Live malicious Python package archives are intentionally **not** hosted here. Always execute dynamic package tracing inside an isolated sandbox network.`,
    );
  }

  if (config.sections.keyResults) {
    const modelRows = MODEL_BENCHMARKS.map((m) => {
      const c = computeConfusionMetrics(m.confusion);
      return `| ${m.name} | ${m.trainAccuracy.toFixed(2)}% | ${m.cvMean.toFixed(2)} ± ${m.cvStd.toFixed(2)}% | ${m.valAccuracy.toFixed(2)}% | **${m.testAccuracy.toFixed(2)}%** | ${c.f1.toFixed(2)}% | ${m.auc.toFixed(4)} |`;
    }).join('\n');

    parts.push(
      `## Key Results (6-Feature TCP Representation)\n\nEvaluated on a held-out test set of **${PAPER_META.testSplitCount} packages** from **${PAPER_META.totalExecuted.toLocaleString()} executed PyPI packages** (${PAPER_META.maliciousExecuted} malicious / ${PAPER_META.benignExecuted} benign).\n\n| Model | Train Acc | 5-Fold CV Acc | Val Acc | Test Acc | F1 | ROC-AUC |\n| :--- | ---: | ---: | ---: | ---: | ---: | ---: |\n${modelRows}`,
    );
  }

  if (config.sections.pipeline) {
    parts.push(
      `## SNAPPI Pipeline\n\n\`\`\`mermaid\nflowchart LR\n  A[DySec_Registry<br/>Package Selection] --> B[9-Node Raspberry Pi<br/>eBPF tcpstates Tracing]\n  B --> C[TCP Log Filtering<br/>1,871 Valid Samples]\n  C --> D[Feature Engineering<br/>5 SEF + 19-dim TF-IDF]\n  D --> E[ML Classifiers & SHAP<br/>RF: 92.88% / 0.9831 AUC]\n\`\`\``,
    );
  }

  if (config.sections.architecture) {
    parts.push(
      `## Testbed Architecture\n\n| Component | Specification |\n| :--- | :--- |\n| Cluster Hardware | 9 Raspberry Pi nodes (4 GB RAM each) in 2 isolated clusters |\n| Master / Clusters | Master \`pi-1\` (\`192.168.0.103\`), Cluster-1 (\`pi-2\`–\`pi-5\`), Cluster-2 (\`pi-6\`–\`pi-9\`) |\n| OS & Kernel | Ubuntu 24.04.3 LTS (\`Linux 6.8.0-1051-raspi\`) |\n| Python Runtime | Python \`3.11.9\` (disposable \`venv\` per package) |\n| eBPF Stack | eBPFTool \`v7.4.0\`, libbpf \`v1.4\`, eBPFTrace \`v0.20.2\`, BCC \`tcpstates\` |\n| Generated Logs | \`tcp.log\` (full), \`tcp.log.install\`, \`tcp.log.run\` |`,
    );
  }

  if (config.sections.dataset) {
    const totals = computeDatasetTotals(DATASET_OUTCOMES);
    const outcomeRows = DATASET_OUTCOMES.map(
      (r) => `| ${r.category} | ${r.malicious} | ${r.benign} | ${r.malicious + r.benign} |`,
    ).join('\n');

    parts.push(
      `## Dataset & Feature Schema\n\nPackages are sourced from [DySec_Registry](https://github.com/tanzirmehedi/DySec_Registry). Out of **${totals.attemptedTotal.toLocaleString()} attempted packages**, **${totals.successTotal.toLocaleString()}** completed execution cleanly and **${totals.failedTotal}** failed during sandbox runs.\n\n| Execution Outcome | Malicious | Benign | Total |\n| :--- | ---: | ---: | ---: |\n${outcomeRows}\n| **Total Attempted** | **${totals.attemptedMalicious}** | **${totals.attemptedBenign}** | **${totals.attemptedTotal}** |\n\n### Six Behavioral Feature Components\n\n1. \`1_unique_remote_ips\` — Diversity of remote endpoints contacted.\n2. \`11_unique_process_count\` — Process-level fan-out generating TCP events.\n3. \`19_incomplete_connections\` — Initiated TCP connections that never completed.\n4. \`20_abrupt_termination_count\` — Abnormal / reset TCP session terminations.\n5. \`28_orphan_event_count\` — Isolated TCP events without connection context.\n6. **Feature 22 TF-IDF Vector (19 dims)** — Unigram TF-IDF weights of \`OLDSTATE -> NEWSTATE\` transition frequencies.`,
    );
  }

  if (config.sections.algorithm) {
    const algoLines = ALGORITHM_STEPS.map((s) => `- **${s.phase}:** ${s.line}`).join('\n');
    parts.push(`## Trace Acquisition Protocol (Algorithm 1)\n\n${algoLines}`);
  }

  if (config.sections.ablation) {
    const ablationLines = ABLATION_ROWS.map((r) => {
      const marker = r.selected ? ' **(Selected)**' : '';
      return `| \`${r.label}\`${marker} | ${r.rf.toFixed(2)}% | ${r.dt.toFixed(2)}% | ${r.svm.toFixed(2)}% | ${r.lr.toFixed(2)}% |`;
    }).join('\n');

    parts.push(
      `## Feature-Set Ablation Study (Test Accuracy)\n\nAdding Feature 22 TF-IDF improves Random Forest accuracy from **65.84%** to **92.88%** (**+27.04 pp**).\n\n| Feature Set | RF | DT | SVM | LR |\n| :--- | ---: | ---: | ---: | ---: |\n${ablationLines}`,
    );
  }

  if (config.sections.dysecComparison) {
    const compLines = DYSEC_COMPARISON.map(
      (r) =>
        `| ${r.highlight ? `**${r.method}**` : r.method} | ${r.traceTypes} | ${r.featureComponents} | ${r.accuracy.toFixed(2)}% | ${r.f1.toFixed(2)}% | ${r.misclassification.toFixed(2)}% |`,
    ).join('\n');

    parts.push(
      `## Comparison with DySec (Random Forest)\n\n| Method | Trace Types | Features | Accuracy | F1-Score | Misclassification |\n| :--- | :--- | :--- | ---: | ---: | ---: |\n${compLines}\n\n*Note: DySec figures are quoted from published results [6] using a different dataset size and cluster setup, so this serves as a contextual reference rather than a controlled head-to-head run.*`,
    );
  }

  if (config.sections.repoStructure) {
    parts.push(
      `## Repository Structure\n\n\`\`\`text\n${renderAsciiTree(repo)}\n\`\`\``,
    );
  }

  if (config.sections.quickstart) {
    parts.push(
      `## Quickstart\n\n\`\`\`bash\n# 1. Clone the repository\ngit clone https://github.com/${repoSlug}.git\ncd ${repo}\n\n# 2. Set up Python 3.11.9 environment\npython3.11 -m venv .venv\nsource .venv/bin/activate\npip install -r requirements.txt\n\n# 3. Run preprocessing, feature extraction, and training\npython src/preprocessing/filter_traces.py\npython src/features/extract_features.py\npython src/models/train_evaluate.py\n\n# 4. (Optional, Linux + eBPF root required) Trace a single package in isolation\nsudo ./ebpf/trace_package.sh <package_url> data/raw_traces/package_tcp.log\n\`\`\``,
    );
  }

  if (config.sections.limitations) {
    parts.push(
      `## Limitations\n\n- Ground-truth labels rely on \`DySec_Registry\` without independent re-verification.\n- Fixed timeouts (20 s install, 120 s runtime) may miss delayed or sandbox-aware payloads.\n- Evaluated on ARM-based Raspberry Pi nodes with source compilation (\`--no-binary\`).\n- TCP-only visibility cannot catch file tampering, local persistence, or UDP-only attacks.\n- Order-agnostic unigram TF-IDF omits long-range temporal ordering of state transitions.`,
    );
  }

  if (config.sections.citation) {
    parts.push(
      `## Citation\n\n\`\`\`bibtex\n@article{${citeKey},\n  title   = {${PAPER_META.title}},\n  author  = {${config.authors}},\n  journal = {${config.venue}},\n  year    = {${config.year}},\n  url     = {https://github.com/${repoSlug}}\n}\n\`\`\``,
    );
  }

  parts.push(
    `## License & Contact\n\nReleased under the **${config.license}** license. For dataset access or research questions, contact \`${config.contactEmail}\`.`,
  );

  return parts.join('\n\n') + '\n';
}

export function generateCitationCff(config: ReadmeConfig): string {
  const owner = config.githubOwner.trim() || 'your-username';
  const repo = config.repoName.trim() || 'snappi-tcp-analysis';
  return `cff-version: 1.2.0
message: "If you use SNAPPI or its TCP behavioral dataset, please cite this work."
title: "${PAPER_META.title}"
type: software
authors:
  - name: "${config.authors}"
year: ${config.year}
license: ${config.license}
repository-code: "https://github.com/${owner}/${repo}"
url: "${config.paperUrl}"
keywords:
  - pypi
  - malware-detection
  - ebpf
  - tcp-state-transitions
  - supply-chain-security
  - machine-learning
`;
}

export function generateScaffoldScript(config: ReadmeConfig): string {
  const repo = config.repoName.trim() || 'snappi-tcp-analysis';
  const readme = generateReadmeMarkdown(config);
  const cff = generateCitationCff(config);

  return `#!/usr/bin/env bash
# Auto-generated GitHub repository scaffold for ${repo}
set -euo pipefail

mkdir -p "${repo}"/{configs,data/{manifests,raw_traces,processed},ebpf,src/{preprocessing,features,models},models/artifacts,notebooks,results/figures,docs}

cat <<'EOF' > "${repo}/README.md"
${readme}EOF

cat <<'EOF' > "${repo}/CITATION.cff"
${cff}EOF

cat <<'EOF' > "${repo}/.gitignore"
__pycache__/
*.py[cod]
.venv/
venv/
data/raw_packages/
*.whl
*.tar.gz
*.zip
data/raw_traces/*.log
!data/raw_traces/sample_tcp.log
models/artifacts/*.pkl
models/artifacts/*.joblib
.ipynb_checkpoints/
.DS_Store
EOF

cat <<'EOF' > "${repo}/requirements.txt"
numpy>=1.26.4
pandas>=2.2.2
scikit-learn>=1.5.0
shap>=0.45.1
scipy>=1.13.1
matplotlib>=3.9.0
seaborn>=0.13.2
pyyaml>=6.0.1
joblib>=1.4.2
EOF

echo "Scaffolded ${repo}/ successfully. Next: copy your datasets/scripts into data/ and src/."
`;
}
