# Current Scarp compiler reference

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

**Current published snapshot:** [v0.0.9-alpha.2](/releases/v0.0.9-alpha.2) (December 28, 2026). Historical examples keep their original version evidence.

## Alpha.2: shard tests and inspect the impact of a change

From your project root, list the filtered inventory, then run the two subsets in separate CI jobs. Shards are one-based (up to 64); after filtering, the compiler sorts filenames and assigns each test to one shard by its ordinal.

~~~sh
scarp test --list
scarp test --list --filter core --shard 1/2
scarp test --filter core --shard 1/2
scarp test --filter core --shard 2/2
~~~

Get the changed file’s source ID from the module inventory. The `2` below is an example; use the actual ID from your project.

~~~sh
scarp inspect modules .
scarp inspect modules --affected=2 --json .
~~~

Follow `next_hop` to see how each importer reaches the changed module. The report lists dependency-first rebuild waves; the command is static inspection, not a build.

The bounded native x86-64 and freestanding C11 subsets support integer and Boolean matching, not native string or payload-bearing variant matching. Windows and Linux x86-64 are distinct native executable targets. The macOS ARM64 archive runs the compiler; it does not imply native macOS output.

[Checksums and scoped release notes](/releases/v0.0.9-alpha.2).

## CLI and entrypoint selection

| Command | Current documented behavior |
| --- | --- |
| `scarp version` | Reports the running Scarp interpreter version |
| `scarp exec` | Uses a valid manifest in the working directory, else `src/main.srp`, else `main.srp`; an invalid manifest is an error |
| `scarp exec FILE.srp` | Runs an explicitly chosen Scarp source file |
| `scarp verify FILE.srp` | Performs static source and import verification without running program statements |

`scarp exec` supports bounded interactive input when required by the program. It interprets `.srp` source; a general `scarp compile` command is **not** part of this prerelease.

## Persistent fixed arrays

`array_set(values, index, replacement)` returns a new fixed-array snapshot with the **same length and element type**. The original and any earlier aliases remain unchanged. Out-of-bounds indices raise **E0063**. Successful replacements charge the cumulative array-allocation budget and may raise **E0064**. In-place indexed mutation is not supported.

~~~scarp
pure funcra replace_last(values: array<integer, 3>) -> array<integer, 3> {
    return array_set(values, 2, 100);
}

bind original = [array: 4, 8, 12];
bind updated = array_set(original, 1, 99);
print(original[1], updated[1], array_len(updated));

bind nested = [array: [array: "one"], [array: "two"]];
bind localized = array_set(nested, 0, [array: "नमस्ते"]);
print(nested[0][0], localized[0][0]);
print(replace_last(updated)[2]);
~~~

~~~text
8 99 3
one नमस्ते
100
~~~

## Fixed-array concatenation

`array_concat(left, right)` requires equal element types, returns a new array of the combined length, and leaves inputs unchanged. See [examples](/guide/alpha7-first).

## Lifetime and memory constraints

Scarp Lifetime combines compiler-planned scope retirement with safe Rust shared immutable storage. User source does not need explicit free/borrow calls. In alpha.18, empty finite and integer numerical windows detach from a larger backing allocation; **nonempty views can still retain the original storage**. This is not a general cycle collector, an operating-system memory cap, or a guarantee of immediate memory return. The `--max-vector-bytes` budget is **cumulative** and `--max-live-slots` counts allocated frame slots, not process RAM.

## Published decimal and tuple features

Alpha.20 supports exact decimal literals (`0.1d + 0.2d` is exactly `0.3`), persistent replacement at a constant tuple index on mutable bindings, and lexicographic ordering of compatible numeric tuples. Unsuffixed binary64 float behavior is unchanged. See the [language lesson](/guide/alpha7-first).


Read the [current type system guide](/guide/current-types) for scalar, composite and nominal types with runnable examples.

## Exact fractions with BigInt pairs

For a ratio such as one third, a bounded base-10 decimal or a binary float may not represent the exact value. Use a `tuple<bigint, bigint>` storing a numerator and a strictly positive denominator, in lowest terms. This is an application pattern, not a native rational type. The constructor below returns `None` for a zero denominator; the addition helper expects normalized fractions and rejects nonpositive denominators.

<!-- scarp-example: exact-bigint-fractions -->

~~~scarp
pure funcra fraction(n: bigint, d: bigint) -> option<tuple<bigint, bigint>> {
    bind zero = bigint_from_integer(0);
    if d == zero {
        return new option<tuple<bigint, bigint>>::None();
    }
    bind g = bigint_gcd(n, d);
    if d < zero {
        return new option<tuple<bigint, bigint>>::Some((-n / g, -d / g));
    }
    return new option<tuple<bigint, bigint>>::Some((n / g, d / g));
}

pure funcra add_fraction(
    a: tuple<bigint, bigint>, b: tuple<bigint, bigint>
) -> option<tuple<bigint, bigint>> {
    bind zero = bigint_from_integer(0);
    if a[1] <= zero or b[1] <= zero {
        return new option<tuple<bigint, bigint>>::None();
    }
    bind shared = bigint_gcd(a[1], b[1]);
    bind left = a[1] / shared;
    bind right = b[1] / shared;
    return fraction(a[0] * right + b[0] * left, left * b[1]);
}

match on fraction(bigint("-42"), bigint("-56")) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
match on add_fraction((bigint("1"), bigint("3")), (bigint("1"), bigint("6"))) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
bind base = bigint("1000000000000000000000000000000");
match on add_fraction((bigint("1"), base), (bigint("3"), base)) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
match on fraction(bigint("0"), bigint("-5")) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
match on fraction(bigint("1"), bigint("0")) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
~~~

~~~text
3 4
1 2
1 250000000000000000000000000000
0 1
invalid denominator
~~~

For fractions `a/b` and `c/d`, the helper finds `g = gcd(b,d)`, forms the numerator `a × (d/g) + c × (b/g)`, then reduces it over `(b/g) × d`. This avoids forming the full denominator product when the two denominators share factors. For example, the two large fractions above share the same denominator. Zero normalizes to `0/1`.

Do not compare these tuples lexicographically to order fractions. With positive denominators, compare the exact cross products `a × d` and `c × b` instead. Intermediate BigInts still consume digit, allocation and work budgets; `None` does not catch a resource diagnostic. This example was verified with published [v0.0.7-alpha.5](https://github.com/scarp-lang/scarp/releases/tag/v0.0.7-alpha.5) and [v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1) Linux binaries.

## Generics, strings and Lifetime

File-level `funcra` supports explicit `::<...>` type arguments, contextual inference and generic Option/Result payloads. Numeric and Comparable constraints preserve concrete type rules. String concatenation `+`, repetition `*`, raw and multiline literals are interpreted; interpolation is not supported. Function completion retires unneeded values and transfers result ownership without duplicating it for contract evaluation. This is not a process RAM cap.

[Generics and strings](/guide/v007-alpha3-generics-strings) · [Native aggregate locals](/guide/native-aggregate-locals).

## Rust embedding and experimental native objects

Alpha.19 introduced checked named/exported callable handles, signature/effect-constrained slots and cumulative execution receipts. Alpha.20 extends host argument admission to strings inside composite values, counted by logical UTF-8 occurrence. These quotas do not bound total process memory.

The experimental native-object backend accepts pure integer functions, up to sixteen required arguments, and bounded nonrecursive direct calls within a file. The new CLI emits relocatable x86-64 ELF64 objects only. Work and call-stack bounds are checked; the ABI is experimental. See the [native-object tutorial](/guide/native-object) and [tagged compiler contract](https://github.com/scarp-lang/scarp/blob/e36ad4164244742bdfea65465783e274686dacda/docs/native-elf64.md).

Read the [current release guide](/guide/alpha7-first) for array concatenation, integer reductions and native limitations.

## Historical native scope in v0.0.7-alpha.5

ELF64 object emission is now exposed through an experimental CLI; C11 emission and checked aggregate layout planning remain Rust host APIs. Only the separate bounded alpha.5 native-exe command emits a Linux executable; earlier APIs are not general-purpose executable compilers. The native-exe subset excludes recursion, I/O, external calls, heap-backed data and general aggregates; the object API has separate bounded recursion support. Private flat integer/Boolean arrays, tuples and records are supported as bounded native stack locals. Scarp remains an experimental interpreter, with no stable compiler or standard-library compatibility promise.

## Download and evidence

Use [official downloads](https://scarp-lang.github.io/downloads/), the [current installation guide](/guide/install-latest), the [current language lesson](/guide/alpha7-first), and [immutable compiler source](https://github.com/scarp-lang/scarp/tree/e36ad4164244742bdfea65465783e274686dacda). Archived versioned pages are **retired from current documentation discovery**, though their source and test evidence remain in Git.

## Historical v0.0.7-alpha.5: tensors and bounded Linux executables

`tensor<float, ...>` includes shape in the type. Immutable source tensors support checked indexing, broadcasting, batched `matmul`, gradients and bounded SGD/Adam/AdamW updates. Signed `i8`–`i128` and unsigned `u8`–`u128` require explicit checked conversions. `scarp native-exe` emits a Linux x86-64 executable for a bounded pure scalar subset only; it is not a general compiler. `scarp exec` remains interpreted.

[Alpha.5 detailed lesson](/guide/tensors-and-native-alpha5) · [Published release](https://github.com/scarp-lang/scarp/releases/tag/v0.0.7-alpha.5).
