# Start with the current Scarp compiler

<!-- scarp-cli-release: v0.0.8-alpha.2 -->

The recommended compiler for new users is the **latest published Scarp prerelease**, available from the [official downloads hub](https://scarp-lang.github.io/downloads/). As of December 10, 2026, that verified release is **[v0.0.8-alpha.2](/releases/v0.0.8-alpha.2)**. This is an experimental Rust-powered **interpreter**, not a stable language specification or a general native-code compiler.

## Step 1: Install the correct package

Choose the platform's **permanent latest-version** download. These links track new published releases instead of sending you to an archived interpreter.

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

## Step 3: Execute a verified v0.0.8-alpha.2 project

In the **published v0.0.8-alpha.2** CLI, `scarp exec` with no source argument checks the **current directory only**. A present `scarp.project` or legacy `Scarp.project` manifest takes priority and must be valid. With no manifest, it looks for `src/main.srp` and then `main.srp`; otherwise it reports an error. An invalid manifest never silently falls back.

~~~sh
scarp exec
scarp exec main.srp
scarp verify src/main.srp
~~~

For an explicit file, use `scarp exec path/to/file.srp`. `exec` runs interpreted source code; it does **not** produce a native executable. New projects write `scarp.project`; legacy `Scarp.project` remains readable. Read the [current release guide](/guide/alpha7-first).

### Choose static verification or a runtime check

<!-- scarp-example: verify-check-exec -->

Use `verify` for source and import validation without executing statements. Use `check` to evaluate the selected path without printing; it still evaluates arithmetic and applies execution budgets. Use `exec` to run the program and see its output. With the published alpha.2 compiler, a selected `read_line` cannot read stdin under `check`; use `verify` for static validation and `exec --interactive` for terminal input (or redirect stdin to `exec`).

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

Alpha.2 improves project manifest error reporting, small-number rounding in sampled calculus and order statistics, and diagnostics for oversized nominal type annotations. Earlier interpreted features and the bounded Linux native-exe subset remain available.

The [current compiler reference](/reference/current) summarizes what is demonstrably available in this release, including exact decimal literals, tuple operations, source entrypoint selection, and Lifetime behavior. The [release notes](/releases/v0.0.8-alpha.2) provide immutable source provenance and published checksums.

Reproduce [E0047 on expanded nominal types](/guide/nominal-complexity-v008-alpha2) with a version-pinned example.

[Published alpha.2 project and tooling commands](/tooling/current-cli-v008-alpha2).

Read [systems programming and Rust embedding](/guide/alpha7-first) for array concatenation, integer reductions and native ABI boundaries.

Read the [current type system guide](/guide/current-types) for scalar, composite and nominal types with runnable examples.

For object-only system programming, read the [experimental native-object tutorial](/guide/native-object).

**Documentation policy:** New installations and recommendations always use the latest published compiler. Older compiler documentation has been retired from the active navigation, search results, and sitemap. Historical source and conformance tests remain in the repository for reproducibility; they are not recommended installation paths.

Read the new [generics and strings lesson](/guide/v007-alpha3-generics-strings) and [native aggregate locals lesson](/guide/native-aggregate-locals).

Read the [alpha.5 tensors, gradients and native executable guide](/guide/tensors-and-native-alpha5).

For local keyword, phrase and section-filter searches, read the [current bilingual search guide](/guide/search-and-navigation).
