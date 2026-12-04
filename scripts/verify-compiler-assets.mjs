import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const digestPattern = /^sha256:[0-9a-f]{64}$/;
const tagPattern = /^v\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?$/;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = message => { throw new Error(message); };
const checksumLimit = 64 * 1024;

export function archiveNames(tag) {
  if (typeof tag !== 'string' || !tagPattern.test(tag)) fail('Invalid release tag');
  const prefix = `scarp-${tag.slice(1)}-`;
  return [
    `${prefix}aarch64-apple-darwin.tar.gz`,
    `${prefix}x86_64-pc-windows-msvc.zip`,
    `${prefix}x86_64-unknown-linux-gnu.tar.gz`,
  ];
}

export function validateAssetManifest(manifest) {
  if (!isRecord(manifest) || manifest.compilerRepository !== 'scarp-lang/scarp') fail('Invalid compiler repository');
  const archives = archiveNames(manifest.compilerRef);
  if (!/^[0-9a-f]{40}$/.test(manifest.compilerCommit ?? '')) fail('Invalid source commit');
  if (typeof manifest.releasedAt !== 'string' || !Number.isFinite(Date.parse(manifest.releasedAt))) fail('Invalid publication date');
  if (manifest.status !== (manifest.compilerRef.includes('-') ? 'published-prerelease' : 'published-stable')) fail('Invalid publication status');
  const names = [...archives, ...archives.map(name => `${name}.sha256`), 'SHA256SUMS'];
  if (!Array.isArray(manifest.assets) || manifest.assets.length !== names.length || new Set(manifest.assets).size !== names.length || names.some(name => !manifest.assets.includes(name))) fail('Invalid asset inventory');
  for (const key of ['assetDigests', 'assetSizes']) {
    if (!isRecord(manifest[key]) || Object.keys(manifest[key]).length !== names.length || names.some(name => !Object.hasOwn(manifest[key], name))) fail(`Invalid ${key} inventory`);
  }
  for (const name of names) {
    if (typeof manifest.assetDigests[name] !== 'string' || !digestPattern.test(manifest.assetDigests[name])) fail(`Invalid digest: ${name}`);
    const size = manifest.assetSizes[name];
    if (!Number.isSafeInteger(size) || size <= 0) fail(`Invalid size: ${name}`);
    if (!archives.includes(name) && size > checksumLimit) fail(`Checksum exceeds size limit: ${name}`);
  }
  return { archives, names };
}

/** Parse GNU sha256sum text without accepting ambiguous paths or duplicate entries. */
export function parseChecksumFile(bytes, expectedNames) {
  if (bytes.length > checksumLimit) fail('Checksum file exceeds size limit');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const lines = text.split(/\r?\n/);
  if (lines.at(-1) === '') lines.pop();
  const result = new Map();
  const expected = new Set(expectedNames);
  for (const line of lines) {
    const match = /^([0-9a-fA-F]{64}) [ *]([A-Za-z0-9._-]+)$/.exec(line);
    if (!match) fail('Malformed checksum entry');
    const [, hash, name] = match;
    if (!expected.has(name)) fail(`Unexpected checksum filename: ${name}`);
    if (result.has(name)) fail(`Duplicate checksum filename: ${name}`);
    result.set(name, `sha256:${hash.toLowerCase()}`);
  }
  for (const name of expected) if (!result.has(name)) fail(`Missing checksum filename: ${name}`);
  return result;
}

async function verifyFile(directory, name, manifest, capture) {
  const path = resolve(directory, name);
  const stat = await lstat(path);
  if (!stat.isFile()) fail(`Not a regular file: ${name}`);
  if (stat.size !== manifest.assetSizes[name]) fail(`Size mismatch: ${name}`);
  const hash = createHash('sha256');
  const chunks = [];
  let total = 0;
  for await (const chunk of createReadStream(path)) {
    total += chunk.length;
    if (total > manifest.assetSizes[name]) fail(`File grew during verification: ${name}`);
    hash.update(chunk);
    if (capture) chunks.push(chunk);
  }
  if (total !== manifest.assetSizes[name]) fail(`Size changed during verification: ${name}`);
  if (`sha256:${hash.digest('hex')}` !== manifest.assetDigests[name]) fail(`Digest mismatch: ${name}`);
  return capture ? Buffer.concat(chunks) : null;
}

/** Verify bytes and cross-check all checksum statements against immutable evidence.
 * This does not extract archives, execute binaries or establish release authenticity
 * independently of the trusted manifest. Use an unchanged local download directory.
 */
export async function verifyCompilerAssets(directory, manifest) {
  const { archives, names } = validateAssetManifest(manifest);
  const root = resolve(directory);
  const sums = await verifyFile(root, 'SHA256SUMS', manifest, true);
  const combined = parseChecksumFile(sums, archives);
  for (const name of archives) {
    const bytes = await verifyFile(root, `${name}.sha256`, manifest, true);
    const individual = parseChecksumFile(bytes, [name]);
    if (individual.get(name) !== manifest.assetDigests[name] || combined.get(name) !== manifest.assetDigests[name]) fail(`Checksum disagreement: ${name}`);
    await verifyFile(root, name, manifest, false);
  }
  return { tag: manifest.compilerRef, commit: manifest.compilerCommit, verifiedAssets: names.length };
}

async function main(args) {
  if (args.length !== 2) fail('Usage: node scripts/verify-compiler-assets.mjs MANIFEST.json DOWNLOAD_DIRECTORY');
  const manifest = JSON.parse(await readFile(args[0], 'utf8'));
  const result = await verifyCompilerAssets(args[1], manifest);
  console.log(`PASS: ${result.verifiedAssets} asset files verified for ${result.tag} (${result.commit})`);
  console.log('Archive extraction and compiler smoke/conformance tests remain required.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error(`FAIL: ${error.message}`);
    process.exitCode = 1;
  });
}
