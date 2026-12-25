// フォークで本家向けの公開や配信が動かないことを確かめる。
// 本家の変更を取り込んだときに、条件が失われたことを検出する目的。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'yaml';

const upstreamOnly = "github.repository == 'tt-a1i/archify'";

/** 指定したワークフローの job 定義を返す。 */
function jobs(file) {
  return parse(fs.readFileSync(new URL(`../.github/workflows/${file}`, import.meta.url), 'utf8')).jobs;
}

test('公開と配信を行う job の本家リポジトリ条件の確認。', () => {
  for (const [file, id] of [
    ['ci.yml', 'deploy-pages'],
    ['ci.yml', 'deploy-cloudflare'],
    ['dsh.yml', 'publish'],
    ['release.yml', 'release'],
    ['contributors.yml', 'update'],
    ['star-history.yml', 'update'],
  ]) {
    const condition = jobs(file)[id].if ?? '';
    assert.ok(condition.includes(upstreamOnly), `${file} の ${id} に本家リポジトリの条件がありません。`);
  }
});

test('本家の Release やブランチを前提にした step の条件の確認。', () => {
  for (const [file, id, name] of [
    ['ci.yml', 'published-update-manifest', 'Public notifier manifest must reference an existing stable Release'],
    ['nightly.yml', 'verify-dev', 'Dispatch CI workflow on dev'],
  ]) {
    const step = jobs(file)[id].steps.find(candidate => candidate.name === name);
    assert.equal(step?.if, upstreamOnly, `${file} の ${id} に本家リポジトリの条件がありません。`);
  }
});
