import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DATASET_OUTCOMES,
  DEFAULT_README_CONFIG,
  MODEL_BENCHMARKS,
  REPO_TREE,
} from '../data/snappiPaperData';
import {
  computeConfusionMetrics,
  computeDatasetTotals,
  filterRepoTree,
  generateCitationCff,
  generateReadmeMarkdown,
  generateScaffoldScript,
} from './snappiLogic';

test('computeConfusionMetrics matches all four models from SNAPPI Fig. 5 & Table IV', () => {
  const rf = computeConfusionMetrics(MODEL_BENCHMARKS[0].confusion);
  assert.equal(rf.total, 281);
  assert.equal(rf.accuracy, 92.88);
  assert.equal(rf.precision, 91.91);
  assert.equal(rf.recall, 93.28);
  assert.equal(rf.f1, 92.59);

  const dt = computeConfusionMetrics(MODEL_BENCHMARKS[1].confusion);
  assert.equal(dt.total, 281);
  assert.equal(dt.accuracy, 87.9);
  assert.equal(dt.precision, 93.1);

  const svm = computeConfusionMetrics(MODEL_BENCHMARKS[2].confusion);
  assert.equal(svm.total, 281);
  assert.equal(svm.accuracy, 84.7);

  const lr = computeConfusionMetrics(MODEL_BENCHMARKS[3].confusion);
  assert.equal(lr.total, 281);
  assert.equal(lr.accuracy, 77.94);
});

test('computeDatasetTotals matches Table II exact counts', () => {
  const totals = computeDatasetTotals(DATASET_OUTCOMES);
  assert.equal(totals.successMalicious, 896);
  assert.equal(totals.successBenign, 975);
  assert.equal(totals.successTotal, 1871);
  assert.equal(totals.attemptedMalicious, 941);
  assert.equal(totals.attemptedBenign, 1013);
  assert.equal(totals.attemptedTotal, 1954);
  assert.equal(totals.failedTotal, 83);
});

test('generateReadmeMarkdown honors custom owner/repo and section toggles', () => {
  const md = generateReadmeMarkdown({
    ...DEFAULT_README_CONFIG,
    githubOwner: 'sec-lab',
    repoName: 'snappi-core',
    license: 'Apache-2.0',
    sections: {
      ...DEFAULT_README_CONFIG.sections,
      safetyNotice: false,
      ablation: false,
    },
  });

  assert.match(md, /github\.com\/sec-lab\/snappi-core\.git/);
  assert.match(md, /92\.88%/);
  assert.match(md, /Apache-2\.0/);
  assert.doesNotMatch(md, /Security & Ethics Notice/);
  assert.doesNotMatch(md, /Feature-Set Ablation Study/);
});

test('generateCitationCff and generateScaffoldScript include repo metadata', () => {
  const cfg = {
    ...DEFAULT_README_CONFIG,
    githubOwner: 'demo-org',
    repoName: 'snappi-repo',
  };
  const cff = generateCitationCff(cfg);
  assert.match(cff, /cff-version: 1\.2\.0/);
  assert.match(cff, /https:\/\/github\.com\/demo-org\/snappi-repo/);

  const script = generateScaffoldScript(cfg);
  assert.match(script, /mkdir -p "snappi-repo"/);
  assert.match(script, /CITATION\.cff/);
});

test('filterRepoTree finds nested files accurately', () => {
  const matches = filterRepoTree(REPO_TREE, 'shap');
  assert.deepEqual(
    matches.map((n) => n.name),
    ['requirements.txt', 'src', 'notebooks'],
  );
  const empty = filterRepoTree(REPO_TREE, 'nonexistent_xyz_file');
  assert.equal(empty.length, 0);
});
