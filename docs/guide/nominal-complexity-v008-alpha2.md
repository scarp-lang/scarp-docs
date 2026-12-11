# Diagnose oversized nominal types in Scarp v0.0.8-alpha.2

<!-- scarp-cli-release: v0.0.8-alpha.2 -->
<!-- scarp-current-source: 65dd873ef80347ca31b29b2e0e7b3d798337a568 -->

A record or variant name can make a type annotation look small even when its
expanded layout is large. Published [v0.0.8-alpha.2](/releases/v0.0.8-alpha.2)
reports **E0047** when a known nominal layout makes an annotation exceed the
composite-type complexity limit. It does not mistake the name for an unknown
record or variant.

## A boundary you can reproduce without allocating an array

Save the following as `within.srp`:

~~~scarp
variant Payload { Full(array<integer, 31>) }
funcra accept(input: array<variant Payload, 1985>) -> integer { return 0; }
print("validated");
~~~

~~~sh
scarp verify --diagnostic-format=json -- within.srp
scarp exec within.srp
~~~

`verify` succeeds without printing. Executing this file prints `validated`.
The function is not called, so the example does not allocate the array named in
its signature.

Now save `oversized.srp`:

~~~scarp
// कसौटी
variant Payload { Full(array<integer, 31>) }
bind value: array<variant Payload, 1986> = 0;
~~~

~~~sh
scarp verify --diagnostic-format=json -- oversized.srp
~~~

The check exits nonzero and writes **E0047** to stderr, with no stdout.
In this source, the primary span covers `array<variant Payload, 1986>`.
The schema-1 byte range is `[76, 104)` and the Unicode-scalar range is
line 3, columns 13–41 (end exclusive). The file path depends on invocation.
For a rejected function parameter type, the primary span instead covers the
parameter name. The example's initializer does not cause this diagnostic:
annotation expansion fails before the initializer is type-checked.

## Fix the limit, not the spelling

In this particular layout, the variant and its inner array together account
for 33 type nodes including the array's elements. The outer array adds one
node. Therefore `1 + 1985 × 33 = 65506` fits the 65,536-node limit;
`1 + 1986 × 33 = 65539` does not. This is a static complexity bound for
the tagged compiler, not a runtime memory estimate or a future stability
guarantee. A smaller fixed array, a less deeply nested layout, or separate
smaller values can avoid the limit. Re-run `verify` after the change; any
separate initializer type error will then be diagnosed on its own.

If the nominal definition is genuinely absent, the compiler still reports
an unknown-name diagnostic (for example, **E0074** for an unknown variant),
not E0047. Consult the [type system guide](/guide/current-types) and the
[tagged compiler regression](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/tests/nominal_annotation_complexity.rs).
