# Start with the current Scarp compiler

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

The recommended compiler for new users is the **latest published Scarp prerelease**, available from the [official downloads hub](https://scarp-lang.github.io/downloads/). As of November 29, 2026, that verified release is **[v0.0.7-alpha.5](/releases/v0.0.7-alpha.5)**. This is an experimental Rust-powered **interpreter**, not a stable language specification or a general native-code compiler.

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

### Follow one call through its contracts

<!-- scarp-example: runtime-contracts -->

This example was checked with both published v0.0.7-alpha.5 and [v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1). Save it as `reservation.srp` and run `scarp exec reservation.srp`.

~~~scarp
funcra reserve(start: integer, count: integer = 3, end: integer = start + count) -> integer
    needs count >= 0;
    needs end >= start;
    ensures result <= end;
{
    print("body", start, count, end);
    return start + count;
}
print(reserve(10));
print(reserve(end: 18, start: 10, count: 2));
~~~

The first call fills in `count = 3`, then its `end` default reads the already-bound `start` and `count`. The second call supplies all three by name, so neither default runs even though `end` appears first at the call site. The exact output is:

~~~text
body 10 3 13
13
body 10 2 18
12
~~~

To see a failed contract, replace both final `print` lines with one of these calls:

| Call to pass to `print` | What fails at runtime |
| --- | --- |
| `reserve(start: 10, count: -1, end: 9)` | The first `needs` clause fails before the body starts. Both conditions are false, but the diagnostic points to `needs count >= 0;`. |
| `reserve(start: 10, count: 4, end: 13)` | Both `needs` clauses pass. The body computes 14, then `ensures result <= end;` fails before the result reaches the caller. |

Both failure examples pass `scarp verify reservation.srp`: it checks source without running it. Use `scarp exec --diagnostic-format=json reservation.srp` to see the E0026 diagnostic. The primary location points to the failed clause and a related location points to the call. In ordinary buffered execution stdout is empty on either failure; the missing `body` line alone does **not** tell you whether the body ran. Explicit stream flushes in interactive execution are a separate path; this example does not use them.

A default can itself fail before either `needs` is evaluated. For example, omitting `end` while supplying the minimum signed 64-bit integer for `start` and `-1` for `count` makes `start + count` overflow in the default (E0007). A contract cannot protect arithmetic already run while evaluating its arguments or defaults.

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

## Use short-circuit guards for indexing and division

<!-- scarp-example: short-circuit-guards -->

Put a safety check on the **left** of `and` or `or`. Scarp evaluates the right operand of `and` only when the left is true, and the right operand of `or` only when the left is false. In the examples below, `and` skips a vector read for either an index below zero or one at or beyond the length. `or` skips division when the divisor is zero, because the zero-divisor case counts as true for this particular predicate.

Save this as `guards.srp` and run `scarp exec guards.srp`:

~~~scarp
pure funcra has_positive(index: integer) -> boolean {
    bind values = [5.0, 0.0, 9.0];
    return (0 <= index and index < 3) and values[index] > 0.0;
}

pure funcra skip_ratio(divisor: integer) -> boolean {
    return divisor == 0 or 8 / divisor >= 4;
}

print(has_positive(-1));
print(has_positive(1));
print(has_positive(2));
print(has_positive(3));
print(skip_ratio(0));
print(skip_ratio(2));
print(skip_ratio(4));
~~~

~~~text
false
false
true
false
true
true
false
~~~

Putting the read before its check does not protect it. This separate program passes `scarp verify` but fails with `E0033` at runtime when it reads index 3, before reaching the right operand:

~~~scarp
bind values = [5.0, 0.0, 9.0];
bind index = 3;
print(values[index] > 0.0 and index < 3);
~~~

Short-circuiting skips runtime evaluation, not static validation. This separate program fails `scarp verify` with `E0015`: an integer does not become a Boolean just because its operand would be skipped.

~~~scarp
print(false and 7);
~~~
