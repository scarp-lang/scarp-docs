import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile, mkdir, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { archiveNames, parseChecksumFile, validateAssetManifest, verifyCompilerAssets } from './verify-compiler-assets.ts';

const digest = (bytes: Uint8Array | string) => 'sha256:' + createHash('sha256').update(bytes).digest('hex');
const tag = 'v0.0.8-alpha.1';
const names = archiveNames(tag);
const line = (hash: string, name: string) => `${hash.slice(7)}  ${name}\n`;
async function fixture(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), 'scarp-assets-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const manifest = {
    compilerRepository: 'scarp-lang/scarp', compilerRef: tag,
    compilerCommit: 'a'.repeat(40), releasedAt: '2026-12-01T15:44:11Z',
    status: 'published-prerelease', assets: [] as string[], assetDigests: {} as Record<string, string>, assetSizes: {} as Record<string, number>,
  };
  async function put(name: string, content: string) {
    const bytes = Buffer.from(content);
    await writeFile(join(root, name), bytes);
    if (!manifest.assets.includes(name)) manifest.assets.push(name);
    manifest.assetDigests[name] = digest(bytes);
    manifest.assetSizes[name] = bytes.length;
  }
  for (const name of names) {
    await put(name, `synthetic package ${name}`);
    await put(`${name}.sha256`, line(manifest.assetDigests[name], name));
  }
  await put('SHA256SUMS', names.map(name => line(manifest.assetDigests[name], name)).join(''));
  return { root, manifest, put };
}

test('candidate metadata has complete, internally consistent checksum evidence', async () => {
  const m: unknown = JSON.parse(await readFile(new URL('../data/compiler-v008-alpha1-release.json', import.meta.url), 'utf8'));
  const { archives, names: assets, digests, sizes } = validateAssetManifest(m);
  assert.equal(assets.length, 7);
  const entries = archives.map(name => line(digests[name], name));
  for (let i = 0; i < archives.length; i++) {
    assert.equal(digest(entries[i]), digests[`${archives[i]}.sha256`]);
    assert.equal(Buffer.byteLength(entries[i]), sizes[`${archives[i]}.sha256`]);
  }
  const permutations = entries.flatMap((first, i) => entries.filter((_, j) => j !== i).map(second => first + second + entries.find(entry => entry !== first && entry !== second)));
  assert.ok(permutations.some(value => digest(value) === digests.SHA256SUMS && Buffer.byteLength(value) === sizes.SHA256SUMS));
});

test('accepts all seven intact fixture files', async t => {
  const { root, manifest } = await fixture(t);
  assert.deepEqual(await verifyCompilerAssets(root, manifest), { tag, commit: 'a'.repeat(40), verifiedAssets: 7 });
});
test('rejects missing archive', async t => {
  const { root, manifest } = await fixture(t);
  await rm(join(root, names[0]));
  await assert.rejects(verifyCompilerAssets(root, manifest), /ENOENT/);
});
test('rejects size changes and same-size tampering', async t => {
  const { root, manifest } = await fixture(t);
  const path = join(root, names[0]);
  await writeFile(path, 'short');
  await assert.rejects(verifyCompilerAssets(root, manifest), /Size mismatch/);
  await writeFile(path, Buffer.alloc(manifest.assetSizes[names[0]], 65));
  await assert.rejects(verifyCompilerAssets(root, manifest), /Digest mismatch/);
});
test('rejects a directory replacing an archive', async t => {
  const { root, manifest } = await fixture(t);
  await rm(join(root, names[0])); await mkdir(join(root, names[0]));
  await assert.rejects(verifyCompilerAssets(root, manifest), /Not a regular file/);
});
test('rejects individual checksum disagreement even if its own digest is pinned', async t => {
  const { root, manifest, put } = await fixture(t);
  await put(`${names[0]}.sha256`, line('sha256:' + '0'.repeat(64), names[0]));
  await assert.rejects(verifyCompilerAssets(root, manifest), /Checksum disagreement/);
});
test('rejects combined checksum disagreement even if its own digest is pinned', async t => {
  const { root, manifest, put } = await fixture(t);
  await put('SHA256SUMS', names.map((name, i) => line(i === 0 ? 'sha256:' + '0'.repeat(64) : manifest.assetDigests[name], name)).join(''));
  await assert.rejects(verifyCompilerAssets(root, manifest), /Checksum disagreement/);
});
test('strict parser rejects paths, duplicate, extra, missing, and malformed entries', () => {
  const hash = 'sha256:' + 'b'.repeat(64);
  const good = line(hash, names[0]);
  for (const input of [good + good, '', line(hash, '../' + names[0]), good + line(hash, 'extra'), 'bad\n', good + '\n']) {
    assert.throws(() => parseChecksumFile(Buffer.from(input), [names[0]]));
  }
  assert.equal(parseChecksumFile(Buffer.from(good.replace('  ', ' *').replace('\n', '\r\n')), [names[0]]).get(names[0]), hash);
  assert.throws(() => parseChecksumFile(Buffer.from([0xff]), [names[0]]));
});
test('manifest rejects invalid version, digest, sizes, extra or missing assets', async t => {
  const { manifest } = await fixture(t);
  const mutations: ((value: typeof manifest) => void)[] = [
    m => { m.compilerRef = '../escape'; }, m => { m.status = 'published-stable'; },
    m => { m.assets.push('extra'); }, m => { m.assets.pop(); },
    m => { m.assetDigests[names[0]] = 'invalid'; },
    m => { m.assetSizes[names[0]] = 0; }, m => { m.assetSizes.SHA256SUMS = 65537; },
    m => { m.assetDigests.extra = 'sha256:' + '0'.repeat(64); },
    m => { delete m.assetSizes[names[0]]; },
  ];
  for (const mutate of mutations) {
    const copy = structuredClone(manifest); mutate(copy);
    assert.throws(() => validateAssetManifest(copy));
  }
});

test('rejects symlinked asset files', async t => {
  const { root, manifest } = await fixture(t);
  const path = join(root, names[0]);
  const target = join(root, 'actual-package');
  await writeFile(target, await readFile(path));
  await rm(path);
  try { await symlink(target, path, 'file'); } catch (error) {
    if (error instanceof Error && 'code' in error && (error.code === 'EPERM' || error.code === 'EACCES' || error.code === 'ENOSYS')) { t.skip('Symlink creation is unavailable on this platform'); return; }
    throw error;
  }
  await assert.rejects(verifyCompilerAssets(root, manifest), /Not a regular file/);
});
