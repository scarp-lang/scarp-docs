import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Use an executable extracted from the checksum-verified official alpha.2
// archive, not an arbitrary compiler earlier on PATH.
assert.ok(process.env.SCARP_BIN, "Set SCARP_BIN to the verified v0.0.8-alpha.2 executable");
const binary = resolve(process.env.SCARP_BIN);
const root = mkdtempSync(join(tmpdir(), "scarp-alpha2-project-discovery-"));
const manifest = (entry: string) => `project "checklist" {
  version: "0.1.0"
  entry: "${entry}"
  type: "application"
  dependencies {}
}
`;
let completed = 0;

function invoke(cwd: string, args: string[]) {
  const result = spawnSync(binary, args, { cwd, input: "", timeout: 15_000, encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.signal, null, args.join(" "));
  return result;
}

function ok(cwd: string, args: string[], expected = "") {
  const r = invoke(cwd, args);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.replaceAll("\r\n", "\n"), expected);
  assert.equal(r.stderr, "");
  completed++;
}

function failure(cwd: string, args: string[], code: number, message: RegExp, diagnosticCode: string | null = null) {
  const argv = [args[0], "--diagnostic-format=json", ...args.slice(1)];
  const r = invoke(cwd, argv);
  assert.equal(r.status, code, r.stderr);
  assert.equal(r.stdout, "");
  const error = JSON.parse(r.stderr);
  assert.equal(error.schema_version, 1);
  assert.equal(error.severity, "error");
  assert.equal(error.code, diagnosticCode);
  assert.match(error.message, message);
  completed++;
}

try {
  const version = invoke(root, ["--version"]);
  assert.equal(version.status, 0, version.stderr);
  assert.equal(version.stdout.trim(), "scarp 0.0.8-alpha.2");
  mkdirSync(join(root, "src"));
  mkdirSync(join(root, "empty"));
  writeFileSync(join(root, "case-probe"), "");
  const separateCase = !existsSync(join(root, "Case-Probe"));
  writeFileSync(join(root, "main.srp"), 'print("root");\n');
  writeFileSync(join(root, "src", "main.srp"), 'print("src");\n');
  writeFileSync(join(root, "src", "chosen.srp"), 'print("chosen");\n');
  writeFileSync(join(root, "src", "old.srp"), 'print("old");\n');

  ok(root, ["exec"], "src\n");
  failure(root, ["exec", "."], 1, /could not open scarp\.project or Scarp\.project/);
  failure(root, ["verify", "."], 1, /could not open scarp\.project or Scarp\.project/);
  rmSync(join(root, "src", "main.srp"));
  ok(root, ["exec"], "root\n");
  writeFileSync(join(root, "src", "main.srp"), 'print("src");\n');

  const preferred = join(root, "scarp.project");
  const legacy = join(root, "Scarp.project");
  writeFileSync(legacy, manifest("src/old.srp"));
  ok(root, ["exec"], "old\n");
  ok(root, ["verify", "."]);
  if (!separateCase) rmSync(legacy);
  writeFileSync(preferred, manifest("src/chosen.srp"));
  ok(root, ["exec"], "chosen\n");
  ok(root, ["exec", "."], "chosen\n");
  ok(root, ["verify", "."]);

  // A bad preferred manifest must not execute either default entry, or the
  // independently named legacy manifest on a case-sensitive filesystem.
  writeFileSync(preferred, "not a manifest\n");
  failure(root, ["exec"], 1, /scarp\.project:1:1: expected Word/);
  failure(root, ["verify", "."], 1, /scarp\.project:1:1: expected Word/);
  ok(root, ["exec", "src/main.srp"], "src\n");
  ok(root, ["verify", "src/main.srp"]);
  writeFileSync(join(root, "src", "static.srp"), "print(1 / 0);\n");
  ok(root, ["verify", "src/static.srp"]);
  failure(root, ["exec", "src/static.srp"], 1, /division by zero/, "E0008");
  writeFileSync(preferred, manifest("src/missing.srp"));
  failure(root, ["exec"], 1, /could not open project entry 'src[/\\]missing\.srp'/);
  failure(join(root, "empty"), ["exec"], 2, /no Scarp entrypoint found in the current directory/);

  console.log(`Passed ${completed} real alpha.2 project-discovery checks.`);
} finally {
  rmSync(root, { recursive: true, force: true });
}
