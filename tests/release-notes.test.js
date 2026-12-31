'use strict';
/* Release body assembly (scripts/release-notes.sh): English-only release notes. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const RELEASES = path.join(ROOT, 'docs/releases');

function notes(tag, files, repo) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'carbon-notes-'));
	fs.copyFileSync(path.join(RELEASES, 'install.md'), path.join(dir, 'install.md'));
	for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
	const args = [path.join(ROOT, 'scripts/release-notes.sh'), tag].concat(repo ? [repo] : []);
	return spawnSync('sh', args, { encoding: 'utf8', env: Object.assign({}, process.env, { RELEASE_NOTES_DIR: dir }) });
}
const headings = (md) => md.split('\n').filter((l) => /^(##+ |---$)/.test(l));

test('release notes render cleanly in English only and substitute @REPOSITORY@', () => {
	const r = notes('v1.0.0-r18', { 'v1.0.0-r18.md': fs.readFileSync(path.join(RELEASES, 'v1.0.0-r18.md'), 'utf8') }, 'someone/fork');
	assert.equal(r.status, 0, r.stderr);
	assert.deepEqual(headings(r.stdout), [
		'## English', "### What's new", '### Upstream attribution', '### Install'
	]);
	assert.doesNotMatch(r.stdout, /[\u4e00-\u9fff]/, 'release notes must remain strictly English-only');
	assert.match(r.stdout, /github\.com\/someone\/fork\/releases\/latest\/download\/carbon-edge-install\.sh/);
	assert.doesNotMatch(r.stdout, /@REPOSITORY@/);
});

test('install.md falls back cleanly when release-specific file is omitted', () => {
	const r = notes('v1.0.0-r99', {}, 'Biraj2004/luci-theme-carbon-edge');
	assert.equal(r.status, 0, r.stderr);
	assert.match(r.stdout, /^## English\n\n### Install/);
	assert.doesNotMatch(r.stdout, /[\u4e00-\u9fff]/);
});

test('tag and repository are validated', () => {
	assert.notEqual(notes('latest', {}).status, 0);
	assert.notEqual(notes('v1.2.3', {}, 'bad repo').status, 0);
});
