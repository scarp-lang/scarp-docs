# Exact integer roots without floating point
<!-- scarp-cli-release: v0.0.7-alpha.5 -->

The example was checked on [Scarp v0.0.7-alpha.5](/releases/v0.0.7-alpha.5), the current documentation target, and on [Scarp v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1), source commit [`1fb543716cda`](https://github.com/scarp-lang/scarp/commit/1fb543716cdac3ecf99d271a071c3129cfc6ab86).

`bigint_root(n, k)` accepts a nonnegative `bigint` and a positive `integer` degree. It returns the unique integer `r` with `r^k <= n < (r + 1)^k`. An exact root and the number immediately below its power may therefore produce different results even when a floating-point conversion would round both inputs to the same value.

## Check a boundary above signed 64-bit range

Save the program as `exact-roots.srp`:

~~~scarp
bind below = bigint("999999999999999999999999999999");
bind perfect = bigint("1000000000000000000000000000000");
bind root = bigint_root(below, 3);
bind next = root + bigint_from_integer(1);
print(root, bigint_root(perfect, 3));
print(bigint_pow(root, 3) <= below, below < bigint_pow(next, 3));
print(bigint_sqrt(bigint("80")), bigint_sqrt(bigint("81")));
~~~

Run it with the pinned compiler:

~~~sh
scarp exec exact-roots.srp
~~~

Expected standard output:

~~~text
9999999999 10000000000
true true
8 9
~~~

The second line checks the floor-root contract using exact powers. This verification also consumes the normal BigInt and execution budgets; its extra power calculations are not part of `bigint_root` itself.

## Repair E0007 when cubing an integer

This separate example was checked on the published [Scarp v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1). The input `2097152` fits in an `integer`, but its cube is 2⁶³, one above the signed 64-bit maximum. Widen the **input before multiplication**; converting `n * n * n` afterward cannot repair an overflow that has already occurred.

Save the public function as `lib/cube.srp`:

~~~scarp
pub pure funcra cube(n: bigint) -> bigint {
    return n * n * n;
}
~~~

Save the entry file as `main.srp` beside the `lib` directory. The import path is relative to `main.srp`, and `powers` is its module alias.

~~~scarp
import "lib/cube.srp" as powers;

bind n: integer = 2097152;
bind cubed: bigint = powers.cube(bigint_from_integer(n));
bind expected: bigint = bigint("9223372036854775808");
print(cubed);
print(cubed == expected);
~~~

Run both commands from the directory containing `main.srp`:

~~~sh
scarp verify main.srp
scarp exec main.srp
~~~

Verification succeeds silently. Execution prints:

~~~text
9223372036854775808
true
~~~

`bigint_from_integer(n)` widens an existing `integer` exactly. For a known value already beyond the `integer` range, start with decimal text such as `bigint("9223372036854775808")`. Passing `n` directly as `powers.cube(n)` fails verification with `E0015` (expected `bigint`, found `integer`); Scarp does not widen arguments implicitly.

As a comparison, save this separate program as `overflow.srp`:

~~~scarp
print("this line is buffered");
bind n: integer = 2097152;
print(n * n * n);
~~~

~~~sh
scarp verify overflow.srp
scarp exec overflow.srp
~~~

Verification still succeeds: all operands have the same type. Execution exits with status 1, reports [`E0007`](/reference/diagnostics) on stderr and writes no stdout, not even the earlier print.

## Choose the right operation

- Use `bigint_sqrt(n)` for degree two. It also returns a floor, not a rounded real value.
- Use `bigint_root(n, 1)` for the input itself and `bigint_root(n, k)` for larger positive degrees.
- Negative radicands are rejected, even for odd degrees. A zero or negative degree is rejected too. These are domain errors, not approximate results.
- A valid input may still exhaust a resource limit. A budget failure does not mean the number has no root.

The [pinned compiler BigInt guide](https://github.com/scarp-lang/scarp/blob/1fb543716cdac3ecf99d271a071c3129cfc6ab86/docs/bigint.md) documents quotas and other number-theory operations. For a comparison with fixed-width integers, see [current Scarp types](/guide/current-types).
