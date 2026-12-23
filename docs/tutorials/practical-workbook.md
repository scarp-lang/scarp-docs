# Practical Scarp workbook

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Seventy-five complete programs, grouped into 15 chapters, for the [official Scarp v0.0.8-alpha.6 release](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6).
Each program was statically verified and then executed with the official Windows x64 interpreter, with exact expected stdout.
This is a Windows-validated workbook for one published experimental compiler. It does not change the site's separately reviewed compatibility snapshot or certify a different platform.

## Start here

1. Open the official release page and download the Windows x64 archive and its matching checksum.
2. Before extracting, compare the archive's SHA-256 with the release checksum.
3. Use the executable in that archive and confirm its version, especially if you already have Scarp on your PATH.
4. Copy only the source block from a lesson into the filename shown. Keep the command and expected output fences out of the source file.
5. Run verification first. Run the interpreter second and compare stdout with the expected lines.

~~~sh
scarp version
scarp verify workbook-values-invoice.srp
scarp exec workbook-values-invoice.srp
~~~

For this first exercise, the version should be 0.0.8-alpha.6 and the two application lines are subtotal 76 and payable 83.
If the binary is not on PATH, invoke the verified executable by its full path instead of changing which Scarp package is installed.

## Chapters in suggested order

1. [Values, names, and output](workbook-values.md)
   Distinguish immutable bindings, mutable state, and the output boundary before adding control flow.
2. [Branching and boundary cases](workbook-choices.md)
   Exercise exact boundaries and show why the order of conditions matters.
3. [Iteration with explicit state](workbook-iteration.md)
   Trace each update and separate a bounded count from a condition checked on every pass.
4. [Functions and reusable calculations](workbook-functions.md)
   Return values to callers and make a routine's contract visible at more than one call site.
5. [Fixed arrays and snapshot updates](workbook-arrays.md)
   Use fixed arrays as explicit snapshots; test indexing, concatenation, and independent aliases.
6. [Persistent lists and maps](workbook-persistent.md)
   Treat collection updates as returned snapshots, and handle missing keys without confusing absence with stored zero.
7. [Tuples, records, and variants](workbook-composition.md)
   Use each aggregate for the information it is designed to carry: positions, named fields, or one of several outcomes.
8. [Text, Unicode, and exact output](workbook-text.md)
   Work with scalar positions intentionally and distinguish escaping from literal output.
9. [BigInt arithmetic without silent narrowing](workbook-bigints.md)
   Keep large decimal integers exact and inspect conversion and signed division explicitly.
10. [Exact decimal arithmetic and rounding](workbook-decimals.md)
   Separate exact decimal values from formatting and choose a rounding policy at an explicit boundary.
11. [Masks and packed integer fields](workbook-bits.md)
   Work with small integer masks, name each field, and test that modifying one field preserves the others.
12. [Vector calculations you can audit](workbook-vectors.md)
   Use a small floating-point vector, predict each result by hand, and distinguish vector outputs from scalar summaries.
13. [Order statistics and bounded windows](workbook-statistics.md)
   Measure a sample without rearranging the original vector or mixing one statistic with another.
14. [Scope and state across blocks](workbook-scope.md)
   Separate shadowing, mutation, per-iteration values, and persistent state in runnable traces.
15. [Safe lookups and validation boundaries](workbook-safe-lookups.md)
   Choose explicit fallbacks for optional data and assert the invariants that should never be optional.

## How to debug a mismatch

- If the shell cannot find Scarp, confirm which executable you actually invoked. Its output from the version command must match the workbook.
- If verification fails, compare the saved file with the complete code block, including semicolons, braces, and string quotes.
- If verification succeeds but execution fails, the source passed static checking but the selected inputs or operations may violate a runtime condition.
- If execution succeeds and the text is almost right, compare positions, whitespace, printed labels, and the difference between print and write.
- If you changed an input for the suggested exercise, predict the new output separately. The published stdout describes the original program only.

## What this workbook does not teach

These are interpreted source examples. They do not depend on a native build, package manager, editor extension, Rust toolchain, or input from the network.
The outputs show classroom-sized values. They are not throughput benchmarks or a promise that any input size is safe.
For diagnostics and current compatibility guidance, see [Start with the current compiler](../guide/current.md).
