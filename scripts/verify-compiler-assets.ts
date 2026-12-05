import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const digestPattern = /^sha256:[0-9a-f]{64}$/;
const tagPattern = /^v\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?$/;
const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
function fail(message: string): never { throw new Error(message); }
const checksumLimit = 64 * 1024;

export function archiveNames(tag: unknown) {
  if (typeof tag !== 'string' || !tagPattern.test(tag)) fail('Invalid release tag');
  const prefix = `scarp-${tag.slice(1)}-`;
  return [
    `${prefix}aarch64-apple-darwin.tar.gz`,
    `${prefix}x86_64-pc-windows-msvc.zip`,
    `${prefix}x86_64-unknown-linux-gnu.tar.gz`,
  ];
}

export function validateAssetManifest(manifest: unknown) {
  if (!isRecord(manifest) || manifest.compilerRepository !== 'scarp-lang/scarp') fail('Invalid compiler repository');
  const { compilerRef: tag, compilerCommit: commit, assets, assetDigests, assetSizes } = manifest;
  if (typeof tag !== 'string') fail('Invalid release tag');
  const archives = archiveNames(tag);
  if (typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit)) fail('Invalid source commit');
  if (typeof manifest.releasedAt !== 'string' || !Number.isFinite(Date.parse(manifest.releasedAt))) fail('Invalid publication date');
  if (manifest.status !== (tag.includes('-') ? 'published-prerelease' : 'published-stable')) fail('Invalid publication status');
  const names = [...archives, ...archives.map(name => `${name}.sha256`), 'SHA256SUMS'];
  if (!Array.isArray(assets) || assets.length !== names.length || new Set(assets).size !== names.length || names.some(name => !assets.includes(name))) fail('Invalid asset inventory');
  const validInventory = (value: unknown): value is Record<string, unknown> =>
    isRecord(value) && Object.keys(value).length === names.length && names.every(name => Object.hasOwn(value, name));
  if (!validInventory(assetDigests)) fail('Invalid assetDigests inventory');
  if (!validInventory(assetSizes)) fail('Invalid assetSizes inventory');
  const digests: Record<string, string> = {};
  const sizes: Record<string, number> = {};
  for (const name of names) {
    const digest = assetDigests[name];
    if (typeof digest !== 'string' || !digestPattern.test(digest)) fail(`Invalid digest: ${name}`);
    const size = assetSizes[name];
    if (typeof size !== 'number' || !Number.isSafeInteger(size) || size <= 0) fail(`Invalid size: ${name}`);
    if (!archives.includes(name) && size > checksumLimit) fail(`Checksum exceeds size limit: ${name}`);
    digests[name] = digest;
    sizes[name] = size;
  }
  return { archives, names, tag, commit, digests, sizes };
}

/** Parse GNU sha256sum text without accepting ambiguous paths or duplicate entries. */
export function parseChecksumFile(bytes: Uint8Array, expectedNames: readonly string[]) {
  if (bytes.length > checksumLimit) fail('Checksum file exceeds size limit');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const lines = text.split(/\r?\n/);
  if (lines.at(-1) === '') lines.pop();
  const result = new Map<string, string>();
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

type Inventory = ReturnType<typeof validateAssetManifest>;
async function verifyFile(directory: string, name: string, inventory: Inventory, capture: true): Promise<Buffer>;
async function verifyFile(directory: string, name: string, inventory: Inventory, capture: false): Promise<null>;
async function verifyFile(directory: string, name: string, inventory: Inventory, capture: boolean): Promise<Buffer | null> {
  const path = resolve(directory, name);
  const stat = await lstat(path);
  if (!stat.isFile()) fail(`Not a regular file: ${name}`);
  if (stat.size !== inventory.sizes[name]) fail(`Size mismatch: ${name}`);
  const hash = createHash('sha256');
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of createReadStream(path)) {
    total += chunk.length;
    if (total > inventory.sizes[name]) fail(`File grew during verification: ${name}`);
    hash.update(chunk);
    if (capture) chunks.push(chunk);
  }
  if (total !== inventory.sizes[name]) fail(`Size changed during verification: ${name}`);
  if (`sha256:${hash.digest('hex')}` !== inventory.digests[name]) fail(`Digest mismatch: ${name}`);
  return capture ? Buffer.concat(chunks) : null;
}

/** Verify bytes and cross-check all checksum statements against immutable evidence.
 * This does not extract archives, execute binaries or establish release authenticity
 * independently of the trusted manifest. Use an unchanged local download directory.
 */
export async function verifyCompilerAssets(directory: string, manifest: unknown) {
  const inventory = validateAssetManifest(manifest);
  const { archives, names, tag, commit } = inventory;
  const root = resolve(directory);
  const sums = await verifyFile(root, 'SHA256SUMS', inventory, true);
  const combined = parseChecksumFile(sums, archives);
  for (const name of archives) {
    const bytes = await verifyFile(root, `${name}.sha256`, inventory, true);
    const individual = parseChecksumFile(bytes, [name]);
    if (individual.get(name) !== inventory.digests[name] || combined.get(name) !== inventory.digests[name]) fail(`Checksum disagreement: ${name}`);
    await verifyFile(root, name, inventory, false);
  }
  return { tag, commit, verifiedAssets: names.length };
}

async function main(args: string[]) {
  if (args.length !== 2) fail('Usage: node --import tsx scripts/verify-compiler-assets.ts MANIFEST.json DOWNLOAD_DIRECTORY');
  const manifest: unknown = JSON.parse(await readFile(args[0], 'utf8'));
  const result = await verifyCompilerAssets(args[1], manifest);
  console.log(`PASS: ${result.verifiedAssets} asset files verified for ${result.tag} (${result.commit})`);
  console.log('Archive extraction and compiler smoke/conformance tests remain required.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error(`FAIL: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
}
