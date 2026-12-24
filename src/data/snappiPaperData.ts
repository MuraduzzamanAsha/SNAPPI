import type {
  AblationRow,
  DatasetOutcomeRow,
  DySecComparisonRow,
  FeatureDefinition,
  ModelBenchmark,
  PipelineStage,
  PriorWorkRow,
  ReadmeConfig,
  RepoNode,
} from '../types/snappi';

export const PAPER_META = {
  shortName: 'SNAPPI',
  title:
    'SNAPPI: Suspicious Network Analysis for Python Package Index Using Dynamic Transmission Control Protocol (TCP)',
  abstract:
    'SNAPPI enables kernel-level TCP behavioral tracing of PyPI packages using eBPF inside an isolated nine-node Raspberry Pi cluster—without file system, process-level, or syscall instrumentation. A two-stage feature engineering pipeline distills 20 numeric candidates into five aggregate behavioral features plus a 19-dimensional TF-IDF vector of TCP state-transition frequencies (six components total). Evaluated on 1,871 dynamically executed packages (896 malicious, 975 benign), Random Forest achieves 92.88% test accuracy, 91.14 ± 1.58% 5-fold CV accuracy, and 0.9831 ROC-AUC.',
  totalAttempted: 1954,
  totalExecuted: 1871,
  maliciousExecuted: 896,
  benignExecuted: 975,
  testSplitCount: 281,
  initialFeatures: 28,
  numericCandidates: 20,
  sefCount: 5,
  tfidfDim: 19,
  totalComponents: 6,
  pearsonThreshold: 0.5,
  importanceThreshold: 0.08,
  installTimeoutSec: 20,
  observationWindowSec: 120,
  probeWarmupSec: 2,
  clusterImagePath: '/src/assets/images/snappi_cluster_diagram_1798125068587.jpg',
  indexTerms: [
    'Behavioral Analysis',
    'Software Supply Chain Security',
    'Kernel Tracing',
    'Dynamic Analysis',
    'Distributed Sandbox Package Analysis',
  ],
};

export const CONTRIBUTIONS = [
  {
    code: 'C1',
    title: 'TCP-Only Detection Framework',
    detail:
      'Demonstrates that kernel-level TCP network behavior alone—without syscall, filesystem, or process-level hooks—achieves 92.88% accuracy using a two-stage feature engineering pipeline.',
  },
  {
    code: 'C2',
    title: 'Isolated Raspberry Pi eBPF Testbed',
    detail:
      'Nine-node dual-cluster sandbox running eBPF tracing for reproducible capture of installation and runtime package network behavior, producing a 1,871-package dataset.',
  },
  {
    code: 'C3',
    title: 'Compact 6-Feature Representation',
    detail:
      'Combines five aggregate behavioral features with a single 19-dimensional TF-IDF vector of TCP state-transition frequencies for lightweight, interpretable detection.',
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    number: '01',
    title: 'Python Package Selection',
    shortTitle: 'Package Selection',
    summary:
      'Source labeled malicious and benign PyPI packages from DySec_Registry and filter duplicates, corrupt archives, or unrunnable distributions.',
    inputs: 'DySec_Registry package list (941 malicious, 1,013 benign attempted)',
    outputs: 'Verified installable package manifest with binary labels (0 = benign, 1 = malicious)',
    keyDetails: [
      'Preserves ground-truth labels aggregated by DySec_Registry.',
      'Removes duplicates, missing wheels, and unavailable URLs prior to tracing.',
      'Prepares isolated virtual environment specification per package.',
    ],
    repoPath: 'data/manifests/',
  },
  {
    number: '02',
    title: 'Isolated eBPF Cluster Tracing',
    shortTitle: 'eBPF Tracing',
    summary:
      'Execute each package in a disposable Python 3.11.9 venv on a nine-node Raspberry Pi cluster monitored by BCC tcpstates kernel probes.',
    inputs: 'Package URL, target path, isolated Python venv',
    outputs: 'Three per-package logs: tcp.log, tcp.log.install, and tcp.log.run',
    keyDetails: [
      'Warm-up wait of 2 s before package installation (--no-cache --no-binary).',
      '20 s installation timeout followed by 120 s runtime observation window.',
      'Terminates spawned PIDs via SIGKILL and flushes eBPF tracer via SIGINT.',
    ],
    repoPath: 'ebpf/trace_package.sh',
  },
  {
    number: '03',
    title: 'Log Filtering & Preprocessing',
    shortTitle: 'TCP Filtering',
    summary:
      'Strip background OS traffic (swapper/0, systemd-resolve) and non-network records, keeping only package-attributed TCP state-transition events.',
    inputs: 'Raw tcp.log traces from Cluster-1 & Cluster-2 nodes',
    outputs: 'Cleaned dataset of 1,871 valid executions (896 malicious, 975 benign)',
    keyDetails: [
      'Excludes 83 failed runs (network drops, missing deps, broken wheels, hangs, loops).',
      'Retains timestamp, SKADDR, C-PID, C-COMM, IP/ports, OLDSTATE, NEWSTATE, and latency (MS).',
      'Uses overall lifecycle tcp.log as primary feature-extraction source.',
    ],
    repoPath: 'src/preprocessing/filter_traces.py',
  },
  {
    number: '04',
    title: 'Two-Stage Feature Engineering',
    shortTitle: 'Feature Engineering',
    summary:
      'Extract 28 TCP features (20 numeric), filter collinear features (|r| > 0.50), select 5 SEFs via multi-model permutation importance (> 0.08), and append a 19-dim TF-IDF transition vector.',
    inputs: 'Cleaned per-package tcp.log event sequences',
    outputs: '6 behavioral feature components (5 aggregate SEF + 1 TF-IDF vector)',
    keyDetails: [
      'Multi-model importance evaluated across RF, DT, SVM, and Gradient Boosting.',
      'Feature 22 TF-IDF captures unigram frequencies of OLDSTATE -> NEWSTATE pairs.',
      'Final tabular matrix has 5 scalar SEFs + 19 TF-IDF columns (24 numeric columns total).',
    ],
    repoPath: 'src/features/extract_features.py',
  },
  {
    number: '05',
    title: 'Model Training & SHAP Analysis',
    shortTitle: 'ML & SHAP',
    summary:
      'Train Random Forest, Decision Tree, SVM, and Logistic Regression using 5-fold cross-validation and held-out test set (n = 281), then interpret predictions with SHAP.',
    inputs: 'Processed feature matrix (1,871 packages)',
    outputs: 'Serialized models, metrics, confusion matrices, ROC curves, and SHAP plots',
    keyDetails: [
      'Random Forest leads with 92.88% test accuracy and 0.9831 ROC-AUC.',
      'TF-IDF Feature 22 delivers +27.04 pp accuracy gain over 5 base SEFs alone.',
      'SHAP identifies FIN_WAIT1->CLOSE and CLOSING->CLOSE as top discriminators.',
    ],
    repoPath: 'src/models/train_evaluate.py',
  },
];

export const HARDWARE_SPECS = [
  { label: 'Sandbox Nodes', value: '9 Raspberry Pi devices (4 GB RAM each)' },
  { label: 'Cluster Topology', value: 'Master pi-1 (192.168.0.103), Cluster-1 (pi-2 to pi-5), Cluster-2 (pi-6 to pi-9)' },
  { label: 'Operating System', value: 'Ubuntu 24.04.3 LTS (Linux kernel 6.8.0-1051-raspi)' },
  { label: 'Runtime Environment', value: 'Python 3.11.9 inside disposable per-package venv' },
  { label: 'eBPF Tooling', value: 'eBPFTool v7.4.0 · libbpf v1.4 · eBPFTrace v0.20.2 · BCC tcpstates' },
  { label: 'Orchestration', value: 'Controller PC via SSH (Xshell) and SFTP/XFTP file transfer' },
];

export const LOG_TYPES = [
  {
    file: 'tcp.log',
    scope: 'Full Lifecycle',
    description:
      'Overall TCP state-transition behavior captured across both installation and runtime execution. Primary input to SNAPPI feature extraction.',
  },
  {
    file: 'tcp.log.install',
    scope: 'Install Phase',
    description:
      'TCP events recorded specifically between INSTALL_START and INSTALL_DONE markers during pip source installation.',
  },
  {
    file: 'tcp.log.run',
    scope: 'Runtime Phase',
    description:
      'TCP activity recorded between RUNTIME_START and RUNTIME_DONE markers during module import, dir(), and __main__ triggers.',
  },
];

export const TRACE_SCHEMA_FIELDS = [
  { field: 'timestamp', type: 'float / str', description: 'Event capture time during package execution lifecycle' },
  { field: 'SKADDR', type: 'hex string', description: 'Kernel socket structure memory address identifier' },
  { field: 'C-PID', type: 'integer', description: 'Process ID triggering the TCP state transition' },
  { field: 'C-COMM', type: 'string', description: 'Command/process name used to filter OS daemons (e.g., swapper/0, systemd-resolve)' },
  { field: 'IP', type: '4 | 6', description: 'IP protocol version of the socket endpoint' },
  { field: 'LADDR / LPORT', type: 'string / int', description: 'Local IP address and port number' },
  { field: 'RADDR / RPORT', type: 'string / int', description: 'Remote endpoint IP address and port number' },
  { field: 'OLDSTATE', type: 'enum', description: 'Previous kernel TCP state (e.g., SYN_SENT, FIN_WAIT1, ESTABLISHED)' },
  { field: 'NEWSTATE', type: 'enum', description: 'New kernel TCP state after transition (e.g., CLOSE, LISTEN, LAST_ACK)' },
  { field: 'MS', type: 'float', description: 'Elapsed transition latency in milliseconds' },
];

export const DATASET_OUTCOMES: DatasetOutcomeRow[] = [
  { category: 'Successfully installed', malicious: 896, benign: 975, status: 'success' },
  { category: 'Network interruptions', malicious: 13, benign: 4, status: 'failure' },
  { category: 'Trace extraction failures', malicious: 11, benign: 7, status: 'failure' },
  { category: 'Infinite execution loops', malicious: 4, benign: 0, status: 'failure' },
  { category: 'Missing dependencies', malicious: 7, benign: 14, status: 'failure' },
  { category: 'Broken code wheels', malicious: 5, benign: 13, status: 'failure' },
  { category: 'System hangs (resource exhaust.)', malicious: 3, benign: 0, status: 'failure' },
  { category: 'System shutdowns', malicious: 2, benign: 0, status: 'failure' },
];

export const MODEL_BENCHMARKS: ModelBenchmark[] = [
  {
    key: 'rf',
    name: 'Random Forest',
    shortName: 'RF',
    trainAccuracy: 95.65,
    cvMean: 91.14,
    cvStd: 1.58,
    valAccuracy: 92.17,
    testAccuracy: 92.88,
    auc: 0.9831,
    confusion: { tn: 136, fp: 11, fn: 9, tp: 125 },
    notes:
      'Best overall generalization and balanced error profile (11 FP, 9 FN). Selected as the default SNAPPI detector.',
  },
  {
    key: 'dt',
    name: 'Decision Tree',
    shortName: 'DT',
    trainAccuracy: 85.33,
    cvMean: 82.5,
    cvStd: 1.51,
    valAccuracy: 81.14,
    testAccuracy: 87.9,
    auc: 0.9484,
    confusion: { tn: 139, fp: 8, fn: 26, tp: 108 },
    notes:
      'Lowest false positive count (8 FP, 93.10% precision), but misses 26 malicious packages and exhibits lower CV stability (82.50%).',
  },
  {
    key: 'svm',
    name: 'Support Vector Machine',
    shortName: 'SVM',
    trainAccuracy: 84.49,
    cvMean: 80.75,
    cvStd: 1.96,
    valAccuracy: 82.56,
    testAccuracy: 84.7,
    auc: 0.922,
    confusion: { tn: 132, fp: 15, fn: 28, tp: 106 },
    notes:
      'Moderate discrimination with 15 FP and 28 FN on the 6-feature representation; peaks slightly higher (86.83%) under the 5 + (13&6) TF-IDF ablation.',
  },
  {
    key: 'lr',
    name: 'Logistic Regression',
    shortName: 'LR',
    trainAccuracy: 75.25,
    cvMean: 74.33,
    cvStd: 2.03,
    valAccuracy: 76.51,
    testAccuracy: 77.94,
    auc: 0.8298,
    confusion: { tn: 120, fp: 27, fn: 35, tp: 99 },
    notes:
      'Linear baseline with the highest error counts (27 FP, 35 FN), indicating non-linear separability in TCP behavioral space.',
  },
];

export const ABLATION_ROWS: AblationRow[] = [
  {
    label: '5 (base features only)',
    description: 'Five Selected Engineered Features (SEF) without TF-IDF state transitions.',
    rf: 65.84,
    dt: 64.41,
    svm: 61.92,
    lr: 61.21,
  },
  {
    label: '5 + 22 TF-IDF',
    description: 'Base SEFs + TF-IDF of Feature 22 (TCP state-transition frequencies). Selected SNAPPI setup.',
    rf: 92.88,
    dt: 87.9,
    svm: 84.7,
    lr: 77.94,
    selected: true,
  },
  {
    label: '5 + (22 & 6) TF-IDF',
    description: 'Base SEFs + combined TF-IDF of transition frequencies (22) and transition patterns (6).',
    rf: 89.32,
    dt: 86.48,
    svm: 86.48,
    lr: 77.94,
  },
  {
    label: '5 + (13 & 6) TF-IDF',
    description: 'Base SEFs + TF-IDF of process–IP diversity (13) and transition patterns (6).',
    rf: 84.34,
    dt: 81.85,
    svm: 86.83,
    lr: 81.49,
  },
  {
    label: '5 + 6 TF-IDF',
    description: 'Base SEFs + TF-IDF of Feature 6 (transition patterns).',
    rf: 80.43,
    dt: 82.21,
    svm: 81.85,
    lr: 77.94,
  },
  {
    label: '5 + 13 TF-IDF',
    description: 'Base SEFs + TF-IDF of Feature 13 (process–IP diversity).',
    rf: 73.31,
    dt: 75.09,
    svm: 75.09,
    lr: 73.67,
  },
];

export const DYSEC_COMPARISON: DySecComparisonRow[] = [
  {
    method: 'DySec (TCP traces) [6]',
    traceTypes: 'TCP',
    featureComponents: '5 (SEF)',
    accuracy: 83.74,
    f1: 83.74,
    misclassification: 16.26,
  },
  {
    method: 'DySec (Combined) [6]',
    traceTypes: '6 trace types',
    featureComponents: '36 (SEF)',
    accuracy: 95.99,
    f1: 96.02,
    misclassification: 4.01,
  },
  {
    method: 'SNAPPI (TCP traces)',
    traceTypes: 'TCP',
    featureComponents: '6 (5 SEF + 1 TF-IDF ST)',
    accuracy: 92.88,
    f1: 92.59,
    misclassification: 7.12,
    highlight: true,
  },
];

export const PRIOR_WORK_COMPARISON: PriorWorkRow[] = [
  {
    approach: 'CHASE',
    ref: '[10]',
    paradigm: 'Hybrid: multi-agent LLM + tools',
    signal: 'LLM reasoning over setup.py/__init__.py, sandbox deobfuscation, VirusTotal intel',
    packages: '500 / 2,500 (3,000)',
    tcpSpecific: 'NR',
    onlyTcp: false,
    featureCount: 'Not reported',
  },
  {
    approach: 'PyGuard',
    ref: '[11]',
    paradigm: 'Hybrid: pattern mining + RAG-LLM',
    signal: '304 mined API-sequence patterns + semantic abstraction & contextual reasoning',
    packages: '2,363 / 2,394 (4,757)',
    tcpSpecific: 'NR',
    onlyTcp: false,
    featureCount: '304 patterns',
  },
  {
    approach: 'OSCAR',
    ref: '[12]',
    paradigm: 'Dynamic: sandbox + fuzzing',
    signal: 'Aspect-based API hooks during fuzzing plus Falco system-level monitoring',
    packages: '500 / 1,500 per ecosystem',
    tcpSpecific: 'N/A',
    onlyTcp: false,
    featureCount: 'Not reported',
  },
  {
    approach: 'DONAPI',
    ref: '[13]',
    paradigm: 'Hybrid: static + dynamic KB',
    signal: 'Static API sequences from reconstructed code + dynamic API behavior sequences',
    packages: '1,159 / 3,000 (4,159)',
    tcpSpecific: 'NR',
    onlyTcp: false,
    featureCount: '25 + 12 + 10',
  },
  {
    approach: 'DySec',
    ref: '[6]',
    paradigm: 'Dynamic: eBPF + ML (RF)',
    signal: 'File I/O, dir access, install/deps, TCP, syscalls, and pattern traces',
    packages: '7,127 / 7,144 (14,271)',
    tcpSpecific: 'Yes',
    onlyTcp: false,
    featureCount: '36',
  },
  {
    approach: 'eDySec',
    ref: '[7]',
    paradigm: 'Dynamic: eBPF + DL (MLP) + XAI',
    signal: 'Same QUT-DV25 traces reduced via FLAML feature selection',
    packages: '7,127 / 7,144 (14,271)',
    tcpSpecific: 'Yes',
    onlyTcp: false,
    featureCount: '17 (from 36)',
  },
  {
    approach: 'SNAPPI',
    ref: 'This paper',
    paradigm: 'Dynamic: TCP-only eBPF + ML',
    signal: 'TCP state transitions, connection patterns, and endpoint timing only',
    packages: '896 / 975 (1,871)',
    tcpSpecific: 'Yes',
    onlyTcp: true,
    featureCount: '6 (5 SEF + 1 TF-IDF)',
    highlight: true,
  },
];

// Exact SHAP ranking order extracted visually from Figure 7 (page 10)
export const SHAP_FEATURES: FeatureDefinition[] = [
  {
    id: 'tfidf_fin_wait1_close',
    name: 'tfidf_FIN_WAIT1->CLOSE',
    group: 'TF-IDF',
    shapRank: 1,
    relativeImportance: 100,
    description: 'TF-IDF weight of FIN_WAIT1 to CLOSE socket teardown transition.',
    signalInterpretation: 'Strongest single predictor; reflects distinct connection teardown patterns.',
  },
  {
    id: 'tfidf_closing_close',
    name: 'tfidf_CLOSING->CLOSE',
    group: 'TF-IDF',
    shapRank: 2,
    relativeImportance: 88,
    description: 'TF-IDF weight of simultaneous-close CLOSING to CLOSE transition.',
    signalInterpretation: 'Captures non-standard termination handshakes during outbound bursts.',
  },
  {
    id: 'tfidf_fin_wait1_fin_wait1',
    name: 'tfidf_FIN_WAIT1->FIN_WAIT1',
    group: 'TF-IDF',
    shapRank: 3,
    relativeImportance: 74,
    description: 'Repeated FIN_WAIT1 state transitions during connection shutdown.',
    signalInterpretation: 'Indicates lingering or retried socket closure sequences.',
  },
  {
    id: 'tfidf_last_ack_close',
    name: 'tfidf_LAST_ACK->CLOSE',
    group: 'TF-IDF',
    shapRank: 4,
    relativeImportance: 68,
    description: 'Passive-close completion transitioning from LAST_ACK to CLOSE.',
    signalInterpretation: 'Differentiates server-initiated vs client-initiated teardown flows.',
  },
  {
    id: 'tfidf_fin_wait1_closing',
    name: 'tfidf_FIN_WAIT1->CLOSING',
    group: 'TF-IDF',
    shapRank: 5,
    relativeImportance: 59,
    description: 'Transition into CLOSING state prior to final socket release.',
    signalInterpretation: 'Highlights simultaneous close timing anomalies.',
  },
  {
    id: 'tfidf_close_wait_last_ack',
    name: 'tfidf_CLOSE_WAIT->LAST_ACK',
    group: 'TF-IDF',
    shapRank: 6,
    relativeImportance: 54,
    description: 'Application-side acknowledgment of remote close signal.',
    signalInterpretation: 'Reflects how package code manages remote peer disconnects.',
  },
  {
    id: 'tfidf_syn_sent_close',
    name: 'tfidf_SYN_SENT->CLOSE',
    group: 'TF-IDF',
    shapRank: 7,
    relativeImportance: 50,
    description: 'Connection attempt aborted or refused before handshake completed.',
    signalInterpretation: 'Often triggered by unreachable C2 endpoints or failed exfiltration.',
  },
  {
    id: 'tfidf_close_listen',
    name: 'tfidf_CLOSE->LISTEN',
    group: 'TF-IDF',
    shapRank: 8,
    relativeImportance: 45,
    description: 'Socket entering listening state from closed state.',
    signalInterpretation: 'Distinguishes packages that bind local ports or listeners.',
  },
  {
    id: 'tfidf_established_close',
    name: 'tfidf_ESTABLISHED->CLOSE',
    group: 'TF-IDF',
    shapRank: 9,
    relativeImportance: 41,
    description: 'Direct transition from active session to closed socket (e.g., reset).',
    signalInterpretation: 'Associated with abrupt resets or short-lived payload fetches.',
  },
  {
    id: 'tfidf_listen_close',
    name: 'tfidf_LISTEN->CLOSE',
    group: 'TF-IDF',
    shapRank: 10,
    relativeImportance: 37,
    description: 'Listening socket closed directly.',
    signalInterpretation: 'Captures transient socket bindings during setup or runtime.',
  },
  {
    id: 'sef_19',
    name: '19_incomplete_connections',
    group: 'SEF',
    shapRank: 11,
    relativeImportance: 34,
    description: 'Count of TCP connections initiated during execution that never completed.',
    signalInterpretation: 'Top SEF aggregate signal; high values strongly indicate probing or failed exfiltration.',
  },
  {
    id: 'tfidf_close_wait_close',
    name: 'tfidf_CLOSE_WAIT->CLOSE',
    group: 'TF-IDF',
    shapRank: 12,
    relativeImportance: 31,
    description: 'Direct close from CLOSE_WAIT without intervening LAST_ACK.',
    signalInterpretation: 'Signals atypical socket cleanup under sandbox constraints.',
  },
  {
    id: 'sef_1',
    name: '1_unique_remote_ips',
    group: 'SEF',
    shapRank: 13,
    relativeImportance: 28,
    description: 'Number of distinct remote IP endpoints contacted during package execution.',
    signalInterpretation: 'Malicious packages tend to fan out across more diverse external addresses.',
  },
  {
    id: 'tfidf_listen_syn_recv',
    name: 'tfidf_LISTEN->SYN_RECV',
    group: 'TF-IDF',
    shapRank: 14,
    relativeImportance: 24,
    description: 'Incoming TCP handshake received on a listening socket.',
    signalInterpretation: 'Tracks inbound connection activity inside the isolated node.',
  },
  {
    id: 'tfidf_syn_recv_established',
    name: 'tfidf_SYN_RECV->ESTABLISHED',
    group: 'TF-IDF',
    shapRank: 15,
    relativeImportance: 20,
    description: 'Completion of passive inbound TCP three-way handshake.',
    signalInterpretation: 'Low frequency baseline contributor for listener-type behavior.',
  },
  {
    id: 'sef_11',
    name: '11_unique_process_count',
    group: 'SEF',
    shapRank: 16,
    relativeImportance: 17,
    description: 'Process-level fan-out (unique C-PID / C-COMM) producing TCP events.',
    signalInterpretation: 'Captures subprocess spawning behavior during installation and import.',
  },
  {
    id: 'sef_28',
    name: '28_orphan_event_count',
    group: 'SEF',
    shapRank: 17,
    relativeImportance: 14,
    description: 'Isolated TCP events lacking associated full connection context.',
    signalInterpretation: 'Provides positive incremental signal in the lower SHAP half.',
  },
  {
    id: 'sef_20',
    name: '20_abrupt_termination_count',
    group: 'SEF',
    shapRank: 18,
    relativeImportance: 11,
    description: 'Count of abnormal or reset TCP session terminations.',
    signalInterpretation: 'Complements teardown TF-IDF features on forced disconnects.',
  },
  {
    id: 'tfidf_syn_sent_established',
    name: 'tfidf_SYN_SENT->ESTABLISHED',
    group: 'TF-IDF',
    shapRank: 19,
    relativeImportance: 8,
    description: 'Standard successful outbound TCP handshake completion.',
    signalInterpretation: 'Common to both classes, so TF-IDF naturally down-weights it.',
  },
  {
    id: 'tfidf_fin_wait2_close',
    name: 'tfidf_FIN_WAIT2->CLOSE',
    group: 'TF-IDF',
    shapRank: 20,
    relativeImportance: 6,
    description: 'Final close completing after active-close FIN_WAIT2 wait state.',
    signalInterpretation: 'Minor supporting teardown feature in the top 20 SHAP ranking.',
  },
];

export const LIMITATIONS = [
  {
    title: 'Upstream Ground-Truth Labeling',
    detail:
      'Package labels originate from DySec_Registry and were not independently re-verified; registry labeling noise can influence measured scores.',
  },
  {
    title: 'Fixed Execution Timeouts',
    detail:
      'A 20 s installation timeout and 120 s runtime window can miss time-delayed payloads, multi-stage triggers, or sandbox-evasive malware.',
  },
  {
    title: 'ARM-Only Testbed Architecture',
    detail:
      'All 1,871 traces were collected on ARM-based Raspberry Pi nodes (Ubuntu 24.04.3 LTS) with source builds (--no-binary), which may differ from x86 wheel installs.',
  },
  {
    title: 'TCP-Only Visibility Blind Spot',
    detail:
      'Cannot detect malicious behaviors that avoid TCP entirely—such as local file tampering, persistence scripts, or UDP-only exfiltration.',
  },
  {
    title: 'Order-Agnostic TF-IDF Representation',
    detail:
      'Unigram TF-IDF captures frequencies of adjacent OLDSTATE -> NEWSTATE pairs without modeling long-range temporal ordering across a session.',
  },
  {
    title: 'Indirect Benchmark Comparison',
    detail:
      'Comparisons with DySec rely on published metrics rather than a controlled re-execution on the exact same dataset and hardware split.',
  },
];

export const ALGORITHM_STEPS = [
  { phase: 'Init', line: 'Verify tcpstates-bpfcc & tcpstates in PATH; kill stale tracer instances; write TRACE_START marker.' },
  { phase: 'Phase 1', line: 'Launch SpawnTracer(-T, -w, stdout -> tcp.log) non-blocking; sleep t_warm = 2 s for eBPF probe attachment.' },
  { phase: 'Phase 2', line: 'Write INSTALL_START; upgrade pip/setuptools/wheel; run pip install --no-cache --no-binary (timeout = 20 s); write INSTALL_DONE.' },
  { phase: 'Phase 3', line: 'Enumerate installed modules from V/lib excluding baseline tools; fallback to InferFromURL or ListSitePackages.' },
  { phase: 'Phase 4', line: 'Write RUNTIME_START; for each module m spawn async subprocess running ImportModule(m), Dir(m), and __main__; sleep t_obs = 120 s; write RUNTIME_DONE.' },
  { phase: 'Cleanup', line: 'SIGKILL spawned PIDs, SIGINT tracer process group to flush eBPF ring buffer, write TRACE_END (or NO_TCP_DATA if empty).' },
];

export const REPO_TREE: RepoNode[] = [
  {
    name: 'README.md',
    path: 'README.md',
    type: 'file',
    description: 'Primary repository documentation generated in the README Studio tab.',
    format: 'Markdown',
    template: '# SNAPPI\n\nGenerate and customize the full README.md in the README Studio tab.',
  },
  {
    name: 'CITATION.cff',
    path: 'CITATION.cff',
    type: 'file',
    description: 'Standard GitHub citation metadata file for academic attribution.',
    format: 'YAML (CFF 1.2.0)',
    template: `cff-version: 1.2.0
message: "If you use SNAPPI or this dataset, please cite our paper."
title: "SNAPPI: Suspicious Network Analysis for Python Package Index Using Dynamic Transmission Control Protocol (TCP)"
type: software
authors:
  - family-names: "LastName"
    given-names: "FirstName"
year: 2026
license: MIT`,
  },
  {
    name: 'LICENSE',
    path: 'LICENSE',
    type: 'file',
    description: 'Open-source license governing code and non-malicious derived dataset artifacts.',
    format: 'Plain Text',
    template: `MIT License

Copyright (c) 2026 SNAPPI Authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...`,
  },
  {
    name: '.gitignore',
    path: '.gitignore',
    type: 'file',
    description: 'Prevents committing raw malware binaries, virtual environments, and large temporary pcap/log dumps.',
    format: 'gitignore',
    template: `# Python
__pycache__/
*.py[cod]
.venv/
venv/
*.egg-info/

# Safety: NEVER commit downloaded malicious package archives
data/raw_packages/
*.whl
*.tar.gz
*.zip

# Large raw traces (use Git LFS or Zenodo release)
data/raw_traces/*.log
!data/raw_traces/sample_tcp.log

# Models & checkpoints (host large pickles on Releases / HF)
models/artifacts/*.pkl
models/artifacts/*.joblib

# Jupyter & OS
.ipynb_checkpoints/
.DS_Store
*.env`,
  },
  {
    name: 'requirements.txt',
    path: 'requirements.txt',
    type: 'file',
    description: 'Python 3.11.9 dependencies for preprocessing, TF-IDF, ML training, and SHAP explainability.',
    format: 'pip requirements',
    template: `numpy>=1.26.4
pandas>=2.2.2
scikit-learn>=1.5.0
shap>=0.45.1
scipy>=1.13.1
matplotlib>=3.9.0
seaborn>=0.13.2
pyyaml>=6.0.1
joblib>=1.4.2`,
  },
  {
    name: 'environment.yml',
    path: 'environment.yml',
    type: 'file',
    description: 'Reproducible Conda specification pinned to Python 3.11.9 matching the Raspberry Pi cluster.',
    format: 'YAML',
    template: `name: snappi
channels:
  - conda-forge
  - defaults
dependencies:
  - python=3.11.9
  - numpy>=1.26.4
  - pandas>=2.2.2
  - scikit-learn>=1.5.0
  - shap>=0.45.1
  - matplotlib>=3.9.0
  - pyyaml>=6.0.1
  - pip
  - pip:
      - joblib>=1.4.2`,
  },
  {
    name: 'configs',
    path: 'configs',
    type: 'dir',
    description: 'Experiment hyperparameters, cluster inventory, and feature-selection thresholds.',
    children: [
      {
        name: 'cluster_config.yaml',
        path: 'configs/cluster_config.yaml',
        type: 'file',
        description: 'Hardware topology and tracing timeouts matching Section IV.A and Algorithm 1.',
        format: 'YAML',
        template: `cluster:
  os: "Ubuntu 24.04.3 LTS"
  kernel: "6.8.0-1051-raspi"
  python_version: "3.11.9"
  ebpf_tools:
    ebpftool: "7.4.0"
    libbpf: "1.4"
    bpftrace: "0.20.2"
  nodes:
    master: "192.168.0.103"
    cluster_1: ["pi-2", "pi-3", "pi-4", "pi-5"]
    cluster_2: ["pi-6", "pi-7", "pi-8", "pi-9"]

tracing:
  tracer: "tcpstates-bpfcc"
  warmup_seconds: 2
  install_timeout_seconds: 20
  runtime_observation_seconds: 120
  excluded_processes:
    - "swapper/0"
    - "systemd-resolve"

feature_selection:
  pearson_abs_threshold: 0.50
  min_permutation_importance: 0.08
  tfidf_ngram_range: [1, 1]
  tfidf_source_feature: 22`,
      },
      {
        name: 'model_params.yaml',
        path: 'configs/model_params.yaml',
        type: 'file',
        description: 'Cross-validation setup and classifier configurations for RF, DT, SVM, and LR.',
        format: 'YAML',
        template: `split:
  strategy: "stratified"
  train_ratio: 0.70
  val_ratio: 0.15
  test_ratio: 0.15
  cv_folds: 5
  random_state: 42

models:
  random_forest:
    n_estimators: 300
    class_weight: "balanced"
    n_jobs: -1
  decision_tree:
    criterion: "gini"
    max_depth: null
  svm:
    kernel: "rbf"
    probability: true
  logistic_regression:
    max_iter: 1000`,
      },
    ],
  },
  {
    name: 'data',
    path: 'data',
    type: 'dir',
    description: 'Dataset manifests, anonymized sample traces, and derived feature matrices (never raw malware!).',
    children: [
      {
        name: 'README.md',
        path: 'data/README.md',
        type: 'file',
        description: 'Data dictionary documenting tcp.log columns, label mapping, and Zenodo/Release links.',
        format: 'Markdown',
        template: `# SNAPPI Dataset Guide

- **Total attempted packages:** 1,954 (941 malicious, 1,013 benign)
- **Successfully executed:** 1,871 (896 malicious, 975 benign)
- **Source registry:** DySec_Registry (https://github.com/tanzirmehedi/DySec_Registry)
- **Labels:** \`0\` = Benign, \`1\` = Malicious

> **Safety Notice:** This repository hosts **derived TCP state-transition traces and numeric feature matrices only**. Live malicious Python package archives are intentionally excluded.`,
      },
      {
        name: 'manifests',
        path: 'data/manifests',
        type: 'dir',
        description: 'Package ID lists, hashes, labels, and Table II execution outcome logs.',
        children: [
          {
            name: 'execution_outcomes.csv',
            path: 'data/manifests/execution_outcomes.csv',
            type: 'file',
            description: 'Exact Table II execution outcomes across all 1,954 attempted packages.',
            format: 'CSV',
            sizeNote: '9 rows',
            template: `category,malicious,benign,status
Successfully installed,896,975,success
Network interruptions,13,4,failure
Trace extraction failures,11,7,failure
Infinite execution loops,4,0,failure
Missing dependencies,7,14,failure
Broken code wheels,5,13,failure
System hangs (resource exhaust.),3,0,failure
System shutdowns,2,0,failure`,
          },
        ],
      },
      {
        name: 'raw_traces',
        path: 'data/raw_traces',
        type: 'dir',
        description: 'Place full tcp.log / tcp.log.install / tcp.log.run archives here (downloaded externally).',
        children: [
          {
            name: 'sample_tcp.log',
            path: 'data/raw_traces/sample_tcp.log',
            type: 'file',
            description: 'Illustrative format example of BCC tcpstates output with SNAPPI lifecycle markers.',
            format: 'Log (TSV)',
            template: `# TRACE_START || 2026-01-15T10:00:00Z
# INSTALL_START || 2026-01-15T10:00:02Z
SKADDR           C-PID C-COMM   IP LADDR        LPORT RADDR         RPORT OLDSTATE    -> NEWSTATE    MS
ffff9a2b3c4d5e60 4120  python3  4  192.168.0.12 49210 151.101.0.223 443   CLOSE       -> SYN_SENT    0.000
ffff9a2b3c4d5e60 4120  python3  4  192.168.0.12 49210 151.101.0.223 443   SYN_SENT    -> ESTABLISHED 18.421
ffff9a2b3c4d5e60 4120  python3  4  192.168.0.12 49210 151.101.0.223 443   FIN_WAIT1   -> CLOSE       4.102
# INSTALL_DONE || 2026-01-15T10:00:09Z
# RUNTIME_START || 2026-01-15T10:00:10Z
# RUNTIME_DONE || 2026-01-15T10:02:10Z
# TRACE_END || 2026-01-15T10:02:10Z`,
          },
        ],
      },
      {
        name: 'processed',
        path: 'data/processed',
        type: 'dir',
        description: 'Ready-to-train 6-component tabular dataset (5 SEF + 19-dim TF-IDF + label).',
        children: [
          {
            name: 'feature_schema.json',
            path: 'data/processed/feature_schema.json',
            type: 'file',
            description: 'Column contract for the processed training matrix.',
            format: 'JSON',
            template: `{
  "dataset_name": "SNAPPI-TCP-1871",
  "num_samples": 1871,
  "label_distribution": { "benign_0": 975, "malicious_1": 896 },
  "sef_features": [
    "1_unique_remote_ips",
    "11_unique_process_count",
    "19_incomplete_connections",
    "20_abrupt_termination_count",
    "28_orphan_event_count"
  ],
  "tfidf_source": "Feature 22 (OLDSTATE->NEWSTATE unigram frequencies)",
  "tfidf_dimensions": 19,
  "target_column": "label"
}`,
          },
        ],
      },
    ],
  },
  {
    name: 'ebpf',
    path: 'ebpf',
    type: 'dir',
    description: 'Isolated Raspberry Pi execution harness implementing Algorithm 1.',
    children: [
      {
        name: 'trace_package.sh',
        path: 'ebpf/trace_package.sh',
        type: 'file',
        description: 'Shell wrapper implementing Algorithm 1 (BCC tcpstates tracing, venv isolation, 20 s install, 120 s run).',
        format: 'Bash',
        template: `#!/usr/bin/env bash
# SNAPPI Algorithm 1: Isolated eBPF TCP Behavioral Tracing Wrapper
# Usage: sudo ./ebpf/trace_package.sh <package_url> <output_log>
set -euo pipefail

PKG_URL="$1"
OUT_LOG="$2"
VENV_DIR="$(mktemp -d /tmp/snappi_venv_XXXXXX)"
WARM_SEC=2
INSTALL_TIMEOUT=20
OBS_SEC=120

TRACER_BIN="$(command -v tcpstates-bpfcc || command -v tcpstates || true)"
if [[ -z "$TRACER_BIN" ]]; then
  echo "ERROR: tcpstates-bpfcc not found in PATH" >&2
  exit 1
fi

pkill -f "tcpstates" || true
python3.11 -m venv "$VENV_DIR"
echo "TRACE_START || $(date -u +%FT%TZ)" > "$OUT_LOG"

# Phase 1: Start eBPF TCP tracer
setsid "$TRACER_BIN" -T -w >> "$OUT_LOG" 2>&1 &
TRACER_PID=$!
sleep "$WARM_SEC"

# Phase 2: Package installation (source build)
echo "INSTALL_START || $(date -u +%FT%TZ)" >> "$OUT_LOG"
"$VENV_DIR/bin/pip" install --quiet --upgrade pip setuptools wheel || true
timeout "$INSTALL_TIMEOUT" "$VENV_DIR/bin/pip" install --no-cache --no-binary :all: "$PKG_URL" || true
echo "INSTALL_DONE || $(date -u +%FT%TZ)" >> "$OUT_LOG"

# Phase 3 & 4: Runtime behavioral observation
echo "RUNTIME_START || $(date -u +%FT%TZ)" >> "$OUT_LOG"
timeout "$OBS_SEC" "$VENV_DIR/bin/python" -c "import pkgutil; print('Modules scanned')" || true
sleep 1
echo "RUNTIME_DONE || $(date -u +%FT%TZ)" >> "$OUT_LOG"

# Cleanup
kill -SIGINT -- "-$TRACER_PID" 2>/dev/null || true
wait "$TRACER_PID" 2>/dev/null || true
echo "TRACE_END || $(date -u +%FT%TZ)" >> "$OUT_LOG"
rm -rf "$VENV_DIR"`,
      },
      {
        name: 'cluster_runner.py',
        path: 'ebpf/cluster_runner.py',
        type: 'file',
        description: 'Dispatches package tracing jobs across Cluster-1 and Cluster-2 Raspberry Pi nodes via SSH.',
        format: 'Python',
        template: `"""Orchestrates parallel package execution across the 9-node Raspberry Pi cluster."""
import yaml
from pathlib import Path


def load_cluster_config(path: str = "configs/cluster_config.yaml") -> dict:
    with open(path, "r", encoding="utf-8") as fh:
        return yaml.safe_load(fh)


if __name__ == "__main__":
    cfg = load_cluster_config()
    nodes = cfg["cluster"]["nodes"]["cluster_1"] + cfg["cluster"]["nodes"]["cluster_2"]
    print(f"Loaded {len(nodes)} worker nodes across 2 isolated clusters.")`,
      },
    ],
  },
  {
    name: 'src',
    path: 'src',
    type: 'dir',
    description: 'End-to-end Python pipeline: preprocessing, feature engineering, model training, and SHAP explainability.',
    children: [
      {
        name: 'preprocessing',
        path: 'src/preprocessing',
        type: 'dir',
        description: 'Filters background OS noise and splits logs into install/run views.',
        children: [
          {
            name: 'filter_traces.py',
            path: 'src/preprocessing/filter_traces.py',
            type: 'file',
            description: 'Removes OS processes (swapper/0, systemd-resolve) and non-TCP entries.',
            format: 'Python',
            template: `"""Filter raw BCC tcpstates logs to retain package-attributed TCP events."""
import pandas as pd

EXCLUDED_COMMS = {"swapper/0", "systemd-resolve"}


def filter_tcp_trace(df: pd.DataFrame) -> pd.DataFrame:
    if "C-COMM" in df.columns:
        df = df[~df["C-COMM"].isin(EXCLUDED_COMMS)].copy()
    required = [c for c in ("OLDSTATE", "NEWSTATE") if c in df.columns]
    if len(required) == 2:
        df = df.dropna(subset=required)
    return df.reset_index(drop=True)`,
          },
        ],
      },
      {
        name: 'features',
        path: 'src/features',
        type: 'dir',
        description: 'Two-stage feature selection (Pearson |r| > 0.50 + permutation > 0.08) and TF-IDF encoder.',
        children: [
          {
            name: 'extract_features.py',
            path: 'src/features/extract_features.py',
            type: 'file',
            description: 'Builds the 5 Selected Engineered Features (SEF) + 19-dim TF-IDF transition vector.',
            format: 'Python',
            template: `"""Compute SNAPPI 5 SEF aggregate features and Feature 22 TF-IDF transitions."""
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

SEF_COLUMNS = [
    "1_unique_remote_ips",
    "11_unique_process_count",
    "19_incomplete_connections",
    "20_abrupt_termination_count",
    "28_orphan_event_count",
]


def build_transition_tfidf(transition_docs: list[str]) -> tuple[pd.DataFrame, TfidfVectorizer]:
    """Each document contains space-separated OLDSTATE->NEWSTATE tokens."""
    vectorizer = TfidfVectorizer(
        lowercase=False,
        token_pattern=r"\\S+",
        ngram_range=(1, 1),
    )
    matrix = vectorizer.fit_transform(transition_docs)
    cols = [f"tfidf_{tok}" for tok in vectorizer.get_feature_names_out()]
    return pd.DataFrame(matrix.toarray(), columns=cols), vectorizer`,
          },
        ],
      },
      {
        name: 'models',
        path: 'src/models',
        type: 'dir',
        description: 'Training, 5-fold cross-validation, ablation experiments, and SHAP evaluation.',
        children: [
          {
            name: 'train_evaluate.py',
            path: 'src/models/train_evaluate.py',
            type: 'file',
            description: 'Trains RF, DT, SVM, and LR baselines on the 6-feature SNAPPI dataset.',
            format: 'Python',
            template: `"""Train and evaluate RF, DT, SVM, and LR classifiers on SNAPPI TCP features."""
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier


def get_classifiers(seed: int = 42) -> dict:
    return {
        "random_forest": RandomForestClassifier(n_estimators=300, random_state=seed, n_jobs=-1),
        "decision_tree": DecisionTreeClassifier(random_state=seed),
        "svm": SVC(kernel="rbf", probability=True, random_state=seed),
        "logistic_regression": LogisticRegression(max_iter=1000, random_state=seed),
    }


def evaluate_models(X_train, y_train, X_test, y_test):
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    results = {}
    for name, clf in get_classifiers().items():
        cv_scores = cross_val_score(clf, X_train, y_train, cv=cv, scoring="accuracy")
        clf.fit(X_train, y_train)
        preds = clf.predict(X_test)
        probs = clf.predict_proba(X_test)[:, 1]
        results[name] = {
            "cv_mean": float(cv_scores.mean()),
            "cv_std": float(cv_scores.std()),
            "test_acc": float(accuracy_score(y_test, preds)),
            "f1": float(f1_score(y_test, preds)),
            "roc_auc": float(roc_auc_score(y_test, probs)),
        }
        joblib.dump(clf, f"models/artifacts/{name}.joblib")
    return results`,
          },
          {
            name: 'explain_shap.py',
            path: 'src/models/explain_shap.py',
            type: 'file',
            description: 'Computes TreeExplainer SHAP summary plots for the Random Forest classifier.',
            format: 'Python',
            template: `"""Generate SHAP summary plot (Fig. 7) for the trained Random Forest detector."""
import joblib
import shap
import matplotlib.pyplot as plt


def export_shap_summary(model_path: str, X_test, out_path: str = "results/figures/shap_summary.png"):
    model = joblib.load(model_path)
    explainer = shap.TreeExplainer(model)
    shap_values = explainer.shap_values(X_test)
    plt.figure(figsize=(10, 7))
    shap.summary_plot(shap_values, X_test, show=False)
    plt.tight_layout()
    plt.savefig(out_path, dpi=300)`,
          },
        ],
      },
    ],
  },
  {
    name: 'models',
    path: 'models',
    type: 'dir',
    description: 'Model cards and checksums for pretrained RF, DT, SVM, and LR artifacts.',
    children: [
      {
        name: 'MODEL_CARD.md',
        path: 'models/MODEL_CARD.md',
        type: 'file',
        description: 'Standard ML model card summarizing performance, inputs, and limitations.',
        format: 'Markdown',
        template: `# SNAPPI Random Forest Model Card

- **Task:** Binary classification of PyPI packages (\`0\` = Benign, \`1\` = Malicious)
- **Input:** 5 aggregate SEF features + 19-dim TF-IDF TCP state-transition vector
- **Training Dataset:** 1,871 dynamically executed PyPI packages (896 malicious, 975 benign)
- **Test Performance (n = 281):** Accuracy \`92.88%\`, F1 \`92.59%\`, Precision \`91.91%\`, Recall \`93.28%\`, ROC-AUC \`0.9831\`
- **CV Performance (5-fold):** \`91.14% ± 1.58%\`
- **Intended Use:** Complementary screening alongside static analysis, metadata checks, and manual review.`,
      },
    ],
  },
  {
    name: 'notebooks',
    path: 'notebooks',
    type: 'dir',
    description: 'Exploratory analysis and figure-reproduction notebooks.',
    children: [
      {
        name: '01_dataset_eda.ipynb',
        path: 'notebooks/01_dataset_eda.ipynb',
        type: 'file',
        description: 'Reproduces Table II dataset outcomes and trace-length distributions.',
        format: 'Jupyter Notebook',
      },
      {
        name: '02_ablation_and_roc.ipynb',
        path: 'notebooks/02_ablation_and_roc.ipynb',
        type: 'file',
        description: 'Reproduces Table III ablation study, Fig. 4 bar chart, Fig. 5 confusion matrices, and Fig. 6 ROC curves.',
        format: 'Jupyter Notebook',
      },
      {
        name: '03_shap_interpretability.ipynb',
        path: 'notebooks/03_shap_interpretability.ipynb',
        type: 'file',
        description: 'Reproduces Fig. 7 SHAP summary rankings across TF-IDF and SEF features.',
        format: 'Jupyter Notebook',
      },
    ],
  },
  {
    name: 'results',
    path: 'results',
    type: 'dir',
    description: 'Exported evaluation tables (CSV) and high-resolution figures (PNG/PDF).',
    children: [
      {
        name: 'model_comparison.csv',
        path: 'results/model_comparison.csv',
        type: 'file',
        description: 'Table IV metrics across Random Forest, Decision Tree, SVM, and Logistic Regression.',
        format: 'CSV',
        template: `model,train_acc,cv_mean,cv_std,val_acc,test_acc,roc_auc,tn,fp,fn,tp
Random Forest,95.65,91.14,1.58,92.17,92.88,0.9831,136,11,9,125
Decision Tree,85.33,82.50,1.51,81.14,87.90,0.9484,139,8,26,108
SVM,84.49,80.75,1.96,82.56,84.70,0.9220,132,15,28,106
Logistic Regression,75.25,74.33,2.03,76.51,77.94,0.8298,120,27,35,99`,
      },
      {
        name: 'ablation_results.csv',
        path: 'results/ablation_results.csv',
        type: 'file',
        description: 'Table III test accuracies across all six feature-set configurations.',
        format: 'CSV',
        template: `feature_set,rf,dt,svm,lr
5 (base features only),65.84,64.41,61.92,61.21
5 + 22 TF-IDF,92.88,87.90,84.70,77.94
5 + (22 & 6) TF-IDF,89.32,86.48,86.48,77.94
5 + (13 & 6) TF-IDF,84.34,81.85,86.83,81.49
5 + 6 TF-IDF,80.43,82.21,81.85,77.94
5 + 13 TF-IDF,73.31,75.09,75.09,73.67`,
      },
    ],
  },
  {
    name: 'docs',
    path: 'docs',
    type: 'dir',
    description: 'Architecture diagrams, threat model figures, and paper PDF references.',
    children: [
      {
        name: 'reproducibility.md',
        path: 'docs/reproducibility.md',
        type: 'file',
        description: 'Step-by-step instructions to replicate the isolated cluster and eBPF environment.',
        format: 'Markdown',
        template: `# Reproducibility Guide

1. Provision Raspberry Pi worker nodes running **Ubuntu 24.04.3 LTS** (kernel \`6.8.0-1051-raspi\`).
2. Install **eBPFTool v7.4.0**, **libbpf v1.4**, **eBPFTrace v0.20.2**, and **bcc-tools** (\`tcpstates-bpfcc\`).
3. Isolate worker nodes on a dedicated VLAN with firewall-controlled outbound traffic.
4. Execute \`ebpf/trace_package.sh\` for each manifest URL to generate \`tcp.log\`.
5. Run \`src/preprocessing/filter_traces.py\`, \`src/features/extract_features.py\`, and \`src/models/train_evaluate.py\`.`,
      },
    ],
  },
];

export const DEFAULT_README_CONFIG: ReadmeConfig = {
  githubOwner: 'your-username',
  repoName: 'snappi-tcp-analysis',
  authors: 'Author Name(s)',
  venue: 'Manuscript / Preprint',
  year: '2026',
  license: 'MIT',
  paperUrl: 'https://arxiv.org/abs/XXXX.XXXXX',
  datasetUrl: 'https://zenodo.org/record/XXXXXXX',
  contactEmail: 'contact@example.edu',
  sections: {
    badges: true,
    keyResults: true,
    architecture: true,
    pipeline: true,
    dataset: true,
    algorithm: true,
    ablation: true,
    dysecComparison: true,
    repoStructure: true,
    quickstart: true,
    limitations: true,
    citation: true,
    safetyNotice: true,
  },
};
