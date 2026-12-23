# Start with the current Scarp compiler

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

The recommended compiler for new users is the to read the documentation-reviewed **[v0.0.7-alpha.5](/releases/v0.0.7-alpha.5)** compatibility notes before choosing a package. The newer public compiler **[v0.0.8-alpha.5](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.5)** is experimental; get its platform packages and matching SHA-256 files from that official release. Version-pinned examples below describe the reviewed guide baseline, not a new compatibility certification.

## Step 1: Install the correct package

Use the verified release page for the package and its matching checksum. The website shortcuts below still point to its own reviewed snapshot; check the version they resolve to before using these guide examples.

- [Windows x64 latest](https://scarp-lang.github.io/downloads/windows/latest)
- [Linux x64 latest](https://scarp-lang.github.io/downloads/linux/latest)
- [macOS Apple Silicon latest](https://scarp-lang.github.io/downloads/macos/latest)

Follow the [installation and SHA-256 verification guide](/guide/install-latest). Do not reuse an old release's checksum with a newer archive.

## Step 2: Check the interpreter you actually downloaded

From its extracted binary directory, run the appropriate command:

~~~powershell
.\scarp.exe version
~~~

~~~sh
./scarp version
~~~

Confirm that the version printed matches the actual downloaded archive. If a machine has several Scarp installations, run the binary directly rather than guessing which `scarp` is on your `PATH`.

## Step 3: Execute a verified v0.0.7-alpha.5 project

In the **published v0.0.7-alpha.5** CLI, `scarp exec` with no source argument checks the **current directory only**. A present `scarp.project` or legacy `Scarp.project` manifest takes priority and must be valid. With no manifest, it looks for `src/main.srp` and then `main.srp`; otherwise it reports an error. An invalid manifest never silently falls back.

~~~sh
scarp exec
scarp exec main.srp
scarp verify src/main.srp
~~~

For an explicit file, use `scarp exec path/to/file.srp`. `exec` runs interpreted source code; it does **not** produce a native executable. New projects write `scarp.project`; legacy `Scarp.project` remains readable. Read the [current release guide](/guide/alpha7-first).

### Choose static verification or a runtime check

<!-- scarp-example: verify-check-exec -->

Use `verify` for source and import validation without executing statements. Use `check` to evaluate the selected path without printing; it still evaluates arithmetic and applies execution budgets. Use `exec` to run the program and see its output. With the published alpha.5 compiler, a selected `read_line` cannot read stdin under `check`; use `verify` for static validation and `exec --interactive` for terminal input (or redirect stdin to `exec`).

Save this program as `runtime.srp`:

~~~scarp
print("before");
bind divisor = 0;
print(8 / divisor);
~~~

~~~sh
scarp verify --diagnostic-format=json -- runtime.srp
scarp check --diagnostic-format=json -- runtime.srp
scarp exec --diagnostic-format=json -- runtime.srp
~~~

Run the commands separately. `verify` exits successfully without running a print or a division; `check` and `exec` both report a division-by-zero error (`E0008`). The diagnostic is on stderr. In this non-interactive example, even the print before the error does not reach stdout.

To see a static error, save this program as `types.srp`:

~~~scarp
bind label = "नमस्ते"; bind amount: integer = "eight";
~~~

~~~sh
scarp verify --diagnostic-format=json -- types.srp
~~~

This time `verify` rejects the program with `E0015` because an integer binding cannot hold the string `"eight"`. For automated tooling, read the JSON diagnostic from stderr and branch on its `code`, not its English message. The schema-1 `primary.span` is a half-open UTF-8 byte range; `line` and `column` are one-based and columns count Unicode scalar values, not bytes or rendered cells. In the exact one-line example above, the bad string starts at byte offset 58 but at column 47. The filename in the diagnostic depends on how the source was invoked.

## Step 4: Understand the current capabilities

The published alpha.5 release adds typed tensors, gradient computation, bounded optimizers, checked fixed-width integers and a limited Linux native-exe command. Earlier interpreted language features remain available.

The [current compiler reference](/reference/current) summarizes what is demonstrably available in this release, including exact decimal literals, tuple operations, source entrypoint selection, and Lifetime behavior. The [release notes](/releases/v0.0.7-alpha.5) provide immutable source provenance and published checksums.

Read [systems programming and Rust embedding](/guide/alpha7-first) for array concatenation, integer reductions and native ABI boundaries.

Read the [current type system guide](/guide/current-types) for scalar, composite and nominal types with runnable examples.

For object-only system programming, read the [experimental native-object tutorial](/guide/native-object).

**Documentation policy:** New installations and recommendations always use the latest published compiler. Older compiler documentation has been retired from the active navigation, search results, and sitemap. Historical source and conformance tests remain in the repository for reproducibility; they are not recommended installation paths.

Read the new [generics and strings lesson](/guide/v007-alpha3-generics-strings) and [native aggregate locals lesson](/guide/native-aggregate-locals).

Read the [alpha.5 tensors, gradients and native executable guide](/guide/tensors-and-native-alpha5).

For local keyword, phrase and section-filter searches, read the [current bilingual search guide](/guide/search-and-navigation).

## Practice with a separately verified workbook

The [practical workbook](../tutorials/practical-workbook.md) checks 75 small programs on the official Windows x64 v0.0.8-alpha.6 release. It is a separately pinned learning track; the reviewed compatibility examples on this page retain their own compiler version.
