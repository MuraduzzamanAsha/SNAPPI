export type ViewTab = 'overview' | 'structure' | 'dataset' | 'models' | 'readme';

export type ModelKey = 'rf' | 'dt' | 'svm' | 'lr';

export interface ConfusionMatrix {
  tn: number;
  fp: number;
  fn: number;
  tp: number;
}

export interface ComputedConfusionMetrics {
  total: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  fpr: number;
  fnr: number;
}

export interface ModelBenchmark {
  key: ModelKey;
  name: string;
  shortName: string;
  trainAccuracy: number;
  cvMean: number;
  cvStd: number;
  valAccuracy: number;
  testAccuracy: number;
  auc: number;
  confusion: ConfusionMatrix;
  notes: string;
}

export interface DatasetOutcomeRow {
  category: string;
  malicious: number;
  benign: number;
  status: 'success' | 'failure';
}

export interface AblationRow {
  label: string;
  description: string;
  rf: number;
  dt: number;
  svm: number;
  lr: number;
  selected?: boolean;
}

export interface FeatureDefinition {
  id: string;
  name: string;
  group: 'SEF' | 'TF-IDF';
  shapRank: number;
  relativeImportance: number;
  description: string;
  signalInterpretation: string;
}

export interface PriorWorkRow {
  approach: string;
  ref: string;
  paradigm: string;
  signal: string;
  packages: string;
  tcpSpecific: string;
  onlyTcp: boolean;
  featureCount: string;
  highlight?: boolean;
}

export interface DySecComparisonRow {
  method: string;
  traceTypes: string;
  featureComponents: string;
  accuracy: number;
  f1: number;
  misclassification: number;
  highlight?: boolean;
}

export interface PipelineStage {
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  inputs: string;
  outputs: string;
  keyDetails: string[];
  repoPath: string;
}

export interface RepoNode {
  name: string;
  path: string;
  type: 'dir' | 'file';
  description: string;
  format?: string;
  sizeNote?: string;
  template?: string;
  children?: RepoNode[];
}

export interface ReadmeSectionsConfig {
  badges: boolean;
  keyResults: boolean;
  architecture: boolean;
  pipeline: boolean;
  dataset: boolean;
  algorithm: boolean;
  ablation: boolean;
  dysecComparison: boolean;
  repoStructure: boolean;
  quickstart: boolean;
  limitations: boolean;
  citation: boolean;
  safetyNotice: boolean;
}

export interface ReadmeConfig {
  githubOwner: string;
  repoName: string;
  authors: string;
  venue: string;
  year: string;
  license: 'MIT' | 'Apache-2.0' | 'CC-BY-4.0';
  paperUrl: string;
  datasetUrl: string;
  contactEmail: string;
  sections: ReadmeSectionsConfig;
}
