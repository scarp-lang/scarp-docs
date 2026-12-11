# Rounding very small floats in Scarp v0.0.8-alpha.2

Use the published [v0.0.8-alpha.2](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.2)
prerelease. The lesson was run with the checksum-verified Linux x64 package
from source commit [`65dd873e`](https://github.com/scarp-lang/scarp/commit/65dd873ef80347ca31b29b2e0e7b3d798337a568).
It covers the interpreter, not native code generation.

## Predict the rounded result

Near zero, binary64 values are spaced by one **subnormal unit**, `u = 2⁻¹⁰⁷⁴`.
The Scarp literals `5e-324`, `1e-323` and `1.5e-323` round to `u`, `2u`
and `3u` respectively. Working in units helps explain the following outputs
without relying on how the compiler formats tiny numbers.

1. The median of `[u, 2u]` is the midpoint, `1.5u`. It ties between two
   representable values; rounding to nearest with ties to even selects `2u`.
2. In a sorted three-element vector, `quantile(v, 0.25)` uses rank
   `(3 - 1) × 0.25 = 0.5`. That lies halfway between indices 0 and 1, so the
   same tie rule gives `2u`, even though the requested quantile is not 0.5.
3. For coordinates `[0, 3/4]` and readings `[3u, 0]`, the exact trapezoid area
   is `(3/4) × (3u/2) = 9u/8`. It rounds to `u`. Rounding the average height
   to `2u` first instead gives `1.5u`, which rounds to `2u`. The example
   catches that premature rounding in both the total and cumulative area.

## Run the example

Save this as `small-floats.srp`. Check that `scarp version` prints
`scarp 0.0.8-alpha.2`, then run `scarp exec small-floats.srp`.

~~~scarp
bind readings = [5e-324, 1e-323, 1.5e-323];
print(median([readings[0], readings[1]]) == 1e-323);
print(quantile(readings, 0.25) == 1e-323);
bind x = [0.0, 0.75];
bind y = [1.5e-323, 0.0];
bind prefix = sample_cumulative_area(x, y);
print(sample_area(x, y) == 5e-324);
print(prefix[0] == 0.0, prefix[1] == 5e-324);
~~~

Expected stdout:

~~~text
true
true
true
true true
~~~

On the published v0.0.8-alpha.1 Linux x64 package, the same file prints
`false` on the first three lines and `true false` on the last line. The
newer release fixes these examples without changing the source syntax.

Here, the cumulative vector starts at zero and its last entry covers the
only interval. The examples check two exact tie midpoints and a single
interval, not an exact arithmetic guarantee for arbitrary inputs or for
sums over many intervals. For the algorithm contracts, see
[order statistics](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/docs/order-statistics.md)
and [sampled calculus](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/docs/sampled-calculus.md).
