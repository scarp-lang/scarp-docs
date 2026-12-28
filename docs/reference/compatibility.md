# Version compatibility

For an evidence-backed inventory of alpha.1 through alpha.20 features, consult the [published feature status](/reference/status). For specific commands, the [interactive version-aware Command Finder](/tooling/command-finder) shows shipped actions and unavailable features for each published compiler.

The language is **prerelease and evolving**. Use the exact executable version matching the tutorial, not a mix of snippets taken from older release notes.

| Version | Distinguishing features |
| --- | --- |
| **[v0.0.9-alpha.2](/releases/v0.0.9-alpha.2)** | **Latest (Dec 28):** The bounded native x86-64 and freestanding C11 paths support integer and Boolean matching. Project tooling adds test sharding and import-impact inspection; exec still interprets .srp source. |
| **[v0.0.7-alpha.5](/releases/v0.0.7-alpha.5)** | **Nov 29:** Typed tensors, autodiff, SGD/Adam/AdamW, fixed-width integers, bounded Linux executable and checksummed BigInt files. |
| **[v0.0.7-alpha.4](/releases/v0.0.7-alpha.4)** | **Earlier (Nov 28):** Bounded native recursion, private nested locals, contextual generics and BigInt file arithmetic. |
| **[v0.0.7-alpha.3](/releases/v0.0.7-alpha.3)** | **Earlier (Nov 27):** Generic functions, contextual type inference, generic Option/Result, bounded string operators and experimental native integer specialization with private aggregate locals; no general native executable compiler. |
| **[v0.0.7-alpha.2](/releases/v0.0.7-alpha.2)** | **Earlier (Nov 26):** Experimental ELF64 object CLI, bounded direct calls and Rust aggregate layout queries; no general native executable compiler. |
| **[v0.0.7-alpha.1](/releases/v0.0.7-alpha.1)** | **Historical (Nov 25):** Fixed-array concatenation, variadic integer reductions, bounded frame reuse and experimental ELF64 scalar control flow; no general native CLI. |
| **[v0.0.6-alpha.20](/releases/v0.0.6-alpha.20)** | **Earlier (Nov 24):** Exact decimal literals, persistent tuple updates, numeric tuple ordering, lowercase `scarp.project` and experimental Rust native functions; no general native CLI. |
| **[v0.0.6-alpha.19](/releases/v0.0.6-alpha.19)** | Checked Rust host callable handles and cumulative quotas |
| **[v0.0.6-alpha.18](/releases/v0.0.6-alpha.18)** | Nov 22: no-path `scarp exec`, immutable `array_set`, Lifetime empty-window retention; no native compiler CLI |
| **[v0.0.6-alpha.17](/releases/v0.0.6-alpha.17)** | **Earlier (Nov 21):** `array_len`, `array_get_or`, interactive `input_boolean` and scoped diagnostics |
| **[v0.0.6-alpha.16](/releases/v0.0.6-alpha.16)** | **Earlier (Nov 20):** pure median/quantile, Unicode helpers, checked 64-bit integers and Rust host cache limits; interpreter CLI, no general native compiler |
| **[v0.0.6-alpha.15](/releases/v0.0.6-alpha.15)** | **Earlier (Nov 19):** 1 MiB CLI inspection, UTF-8 string work accounting, loader revision checks and restricted ELF64 shifts; no native compiler CLI |
| **[v0.0.6-alpha.14](/releases/v0.0.6-alpha.14)** | **Earlier (Nov 18):** improved nested pattern diagnostics, host-only editor-cache limits and checked ELF64 Rust API; unchanged interpreter CLI and no general native compiler |
| **[v0.0.6-alpha.13](/releases/v0.0.6-alpha.13)** | **Earlier (Nov 17):** host-side revision-aware cache eviction, editor workspace generation and immutable Option/Result payload reuse; no new CLI or Scarp syntax |
| **[v0.0.6-alpha.12](/releases/v0.0.6-alpha.12)** | **Earlier published (Nov 16, 2026):** typed records, exhaustive variants, Option/Result, immutable lists/maps and tested task-board; interpreter-focused aggregates |
| **[v0.0.6-alpha.11](/releases/v0.0.6-alpha.11)** | **Published (Nov 15, 2026):** exact `decimal`, explicit rounding and conversions, `input_decimal`; interpreter-only, no general native compilation |
| **[v0.0.6-alpha.10](/releases/v0.0.6-alpha.10)** | **Published (Nov 14, 2026):** interactive prompts, immutable arrays, exact output tests, expanded BigInt; no general native compile |
| **[v0.0.6-alpha.9](/releases/v0.0.6-alpha.9)** | **Earlier published (Nov 13, 2026):** exact signed BigInt arithmetic, explicit conversion, bounded work/digits, and `scarp test --json=v2` structured failures; no native compile CLI or registry |
| **[v0.0.6-alpha.8](/releases/v0.0.6-alpha.8)** | **Earlier published (Nov 12, 2026):** declarative `scarp.project`, `scarp init/run/verify`, `scarp test`/JSON/filter/`.stdin`, read-only `project info`, and `assert`/E0065; legacy manifests still work, no native compile or registry |
| **[v0.0.6-alpha.7](/releases/v0.0.6-alpha.7)** | **Earlier published (Nov 11, 2026):** typed conditional expressions and Unicode scalar escapes; conditional expressions are interpreter-only |
| **[v0.0.6-alpha.6](/releases/v0.0.6-alpha.6)** | **Earlier published (Nov 10, 2026):** bounded redirected input, explicit scalar/text conversions and immutable tuples; no terminal prompt or general native CLI |
| **[v0.0.6-alpha.5](/releases/v0.0.6-alpha.5)** | **Earlier published (Nov 9):** deterministic Top-P, centered Pearson correlation and restricted Rust ELF64 object API; no `scarp compile` |
| **[v0.0.6-alpha.4](/releases/v0.0.6-alpha.4)** | **Earlier published (Nov 8):** sampled calculus, cosine similarity and one-binding Rust ELF64 object emitter |
| **[v0.0.6-alpha.3](/releases/v0.0.6-alpha.3)** | **Earlier published prerelease (Nov 7):** deterministic Top-K scores, temperature softmax and private scalar-IR verification; no new native CLI |
| **[v0.0.6-alpha.2](/releases/v0.0.6-alpha.2)** | **Previous published prerelease (Nov 6):** optional bounded Rust embedding cache and dependency invalidation APIs; no new Scarp CLI commands or syntax |
| **v0.0.6-alpha.1** | **Earlier published prerelease (Nov 5):** static symbols/references inspection, schema-v1 navigation JSON, pure `rms(vector)`; [release guide](/releases/v0.0.6-alpha.1) and [verified project tutorial](/tutorials/project-symbol-navigation-alpha6) |
| **v0.0.5-alpha.5** | Previous prerelease (Nov 4): explicit project module inspection and experimental Rust-only scalar C11 emitter; [release guide](/releases/v0.0.5-alpha.5) |
| **v0.0.5-alpha.4** | Published Nov 3: new create/verify DIRECTORY/launch project workflow; [release guide](/releases/v0.0.5-alpha.4) |
| **v0.0.5-alpha.3** | **Historical prerelease (Nov 2):** Scarp-first `exec`/static `verify`/`inspect`, offline `diagnose`, bounded text construction; [four verified examples](/releases/v0.0.5-alpha.3) |
| **v0.0.5-alpha.2** | **Earlier published prerelease (Nov 2):** typed declarations, integer bit operations, Unicode queries, checked conversions, integer collections, vector statistics, source-module inspection; [verified release guide](/releases/v0.0.5-alpha.2) |
| **v0.0.5-alpha.1** | Relative source modules, public functions and scalar constants; current main-reference baseline |
| v0.0.4-alpha.4 | Immutable numerical tiles and matrix operations; **no source imports** |
| v0.0.4-alpha.2 | Numerical vectors and related kernels |
| v0.0.4-alpha.1 | Finite binary64 floating-point values |
| v0.0.3-beta.3 | Typed `funcra` functions, contracts and call budgets; **no floats** |
| v0.0.3-beta.2 | Newer `bind`/`var` and multi-output forms, but **no functions** |
| v0.0.2 | Variables, scopes, booleans and decisions |
| v0.0.1 | Early interpreter and checked integer output |

Exact intermediate feature staging and archive details are recorded in the [compiler's getting-started guide](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/getting-started.md) and [releases](https://github.com/scarp-lang/scarp/releases).

## Verified alpha.1 → alpha.2 migration gate

The [compiler-tested upgrade readiness guide](/reference/upgrade-readiness) re-runs **all 11 unchanged alpha.1 example programs** using the exact published alpha.2 interpreter. GitHub Actions compares their stdout byte-for-byte and checks that `check` remains silent. This is focused evidence for the example set—not a general backward-compatibility promise, and it does not change the pinned alpha.1 main-reference baseline.

## Published alpha.3 compiler and command migration

**Historical published prerelease:** [v0.0.5-alpha.3](/releases/v0.0.5-alpha.3), November 2, 2026, source commit `7715c28df09c7703b39e14fddb963275b25df476`. It adds Scarp-first `exec` / `verify` / `inspect` / offline `diagnose` along with bounded Unicode text construction. Older `run`, `check`, `tokens`, `modules` still work. **The alpha.1-to-alpha.2 compatibility gate does not prove automatic compatibility with alpha.3.** The newer release guide includes four independent compiler-backed programs.

## Historical alpha.5 compatibility boundary

The [v0.0.5-alpha.5 release](https://github.com/scarp-lang/scarp/releases/tag/v0.0.5-alpha.5) is source-pinned to `2eeed0aa52ccb59523307841ad8ffbd83f8911a8`. Alpha.5 introduces `scarp inspect modules --json DIRECTORY`, unavailable in published alpha.4. It also introduces a restricted **Rust embedding C11 emitter**, not a `scarp compile` CLI. See the [alpha.5 CLI reference](/tooling/cli-alpha5), [C11 API limits](/reference/c11-backend-alpha5), and [platform installation](/guide/installation-alpha5).

This does not prove that **every** old program works unchanged on the latest prerelease. Preserve tagged test fixtures and check exact versions when diagnosing a regression.

## Published alpha.6 symbol/CLI compatibility boundary

The earlier alpha.6 language/CLI milestone is [v0.0.6-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.6-alpha.1), built from source commit `aa329a22cf2bf92d2c9814a26ff9c8b67a72e6e8`. It adds `scarp inspect symbols --json` and `scarp inspect references --json` for an explicit source file or project directory, plus `rms(vector)`. The alpha.1 symbol inventory uses snapshot-local IDs: it is **not** an LSP, rename feature or user-facing incremental compilation service. The subsequent alpha.2 adds separate Rust-only caching APIs. See the [alpha.6 CLI](/tooling/cli-alpha6), [RMS guide](/language/rms-alpha6) and [end-to-end project lab](/tutorials/project-symbol-navigation-alpha6).

The [seven-stage learning path](/guide/learning-path) names the **exact release required for each historical runnable lesson**. New published features do **not** imply universal binary/source compatibility across versions. There is no native `.srp` executable compiler CLI or general tensor runtime.

## Latest alpha.2 Rust cache scope

The [November 6 prerelease](/releases/v0.0.6-alpha.2) adds opt-in, bounded Rust-only caches for whole-graph resolution, tokens and parsed syntax, plus conservative dependency invalidation and source eviction. **These APIs are not new Scarp language constructs or CLI commands.** The released alpha.1 tutorials remain pinned to their original source tags. A cache hit does not override import, syntax, type or resource checks.

## Source migration

Some early Scarp examples used `let`, `let mut`, and `println`; current v0.0.5-alpha.1 uses `bind`, `var`, and `print` while retaining `println` as an alias. Do not assume a snippet written for one prerelease runs unchanged on another. Refer to the compiler's [syntax migration guide](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/syntax-migration.md).

## Avoiding documentation drift

This site documents shipped syntax for the named prerelease. A pull request, proposal, or development branch may document an interesting future capability, but it must not be promoted into the published reference until executable tests and a release verify it. Track [feature status](/reference/status) and the compiler [changelog](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/CHANGELOG.md).
