# Keep array snapshots across Scarp modules

<!-- scarp-cli-release: v0.0.7-alpha.5 -->
<!-- scarp-current-source: e36ad4164244742bdfea65465783e274686dacda -->

This worked example targets the [published v0.0.7-alpha.5 interpreter](/releases/v0.0.7-alpha.5). A pure library function can return a new fixed-array snapshot without changing its caller's older bindings. Create the following three files in a single directory tree.

## Define the index

Save as `lib/positions.srp`. `pub` exports the immutable scalar constant.

~~~scarp
pub bind chosen = 1;
~~~

## Expose only the update function

Save as `lib/updates.srp`. The path `positions.srp` is relative to this importing file, not to the entry program or the shell directory. The helper `revision_slot` remains private; `revise` is the public function.

~~~scarp
import "positions.srp" as positions;

pure funcra revision_slot() -> integer {
    return positions.chosen;
}

pub pure funcra revise(items: array<integer, 3>, replacement: integer) -> array<integer, 3> {
    return array_set(items, revision_slot(), replacement);
}
~~~

## Keep old snapshots in the caller

Save as `main.srp`, beside the `lib` directory. Replace the value of the `var` binding, not an element of a previously shared array.

~~~scarp
import "lib/updates.srp" as updates;

var items = [array: 4, 8, 12];
bind original = items;
items = updates.revise(items, 99);
bind first_revision = items;
items = updates.revise(items, 100);
print(original[1], first_revision[1], items[1]);
print(original[0], first_revision[2], array_len(items));
~~~

Run from the directory containing `main.srp`:

~~~sh
scarp verify main.srp
scarp exec main.srp
~~~

Expected stdout:

~~~text
8 99 100
4 12 3
~~~

## What the example demonstrates

- **Module boundary:** callers can use `updates.revise`, not `updates.revision_slot`. Trying to call the private helper from `main.srp` reports `E0041`. The source graph is checked before execution, so printing before such a call does not produce output.
- **Lifetime:** each earlier binding still sees its own immutable value. The returned array stays usable after the called function's frame finishes; later calls do not mutate it. This demonstrates value behavior, not when memory pages return to the OS.
- **Resource limits:** `array_set` preserves length and element type, but materializing a new snapshot consumes the cumulative array budget. `--max-array-bytes 0` makes this example fail with `E0064` before any output. An old value going out of scope does not refund cumulative allocation.

This uses interpreted module calls and arrays, not the bounded alpha.5 native executable subset. For loader rules and ownership limits, see the pinned compiler's [modules contract](https://github.com/scarp-lang/scarp/blob/e36ad4164244742bdfea65465783e274686dacda/docs/modules.md) and [Lifetime contract](https://github.com/scarp-lang/scarp/blob/e36ad4164244742bdfea65465783e274686dacda/docs/memory-lifetimes.md).
