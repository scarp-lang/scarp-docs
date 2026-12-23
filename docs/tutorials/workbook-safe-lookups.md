# Safe lookups and validation boundaries

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Choose explicit fallbacks for optional data and assert the invariants that should never be optional.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Read optional slots through a fallback

Save as: workbook-safe-lookups-fallback.srp

### Complete program

~~~scarp
bind bins = [array: 10, 20];
print(array_get_or(bins, 0, -1));
print(array_get_or(bins, 2, -1));
print(array_get_or(bins, -1, -1));
~~~

### Verify and run

~~~sh
scarp verify workbook-safe-lookups-fallback.srp
scarp exec workbook-safe-lookups-fallback.srp
~~~

### Expected stdout

~~~text
10
-1
-1
~~~

### Why this works

The checked fallback explicitly represents an invalid index in this example; it does not silently read another slot.

### Try a change

Change the fallback to zero and observe only the invalid results changing.

## 2. Handle an empty map without guessing its type

Save as: workbook-safe-lookups-empty-map.srp

### Complete program

~~~scarp
bind empty: map<string, integer> = [map: <string, integer>];
bind initial = map_set(empty, "copies", 3);
print(map_len(empty), map_len(initial));
print(map_get_or(empty, "copies", -1));
print(map_get_or(initial, "copies", -1));
~~~

### Verify and run

~~~sh
scarp verify workbook-safe-lookups-empty-map.srp
scarp exec workbook-safe-lookups-empty-map.srp
~~~

### Expected stdout

~~~text
0 1
-1
3
~~~

### Why this works

The literal carries both key and value types, allowing a type-checked insertion even without starter entries.

### Try a change

Start with an initial copies value of zero. Why does a missing lookup still report -1?

## 3. Check a successful range invariant

Save as: workbook-safe-lookups-range-assert.srp

### Complete program

~~~scarp
bind capacity = 32;
bind occupied = 18;
bind free = capacity - occupied;
assert(occupied >= 0);
assert(free >= 0, "capacity exceeded");
print("free", free);
~~~

### Verify and run

~~~sh
scarp verify workbook-safe-lookups-range-assert.srp
scarp exec workbook-safe-lookups-range-assert.srp
~~~

### Expected stdout

~~~text
free 14
~~~

### Why this works

Assertions document conditions the run must satisfy. A successful assertion does not print a separate line.

### Try a change

Set occupied to 33 and note why the final print is not expected to execute.

## 4. Verify preservation across a snapshot update

Save as: workbook-safe-lookups-invariant.srp

### Complete program

~~~scarp
bind before = [array: 2, 4, 6];
bind after = array_set(before, 1, 9);
assert(array_len(before) == array_len(after));
assert(before[0] == after[0]);
assert(before[2] == after[2]);
print("changed", before[1], after[1]);
~~~

### Verify and run

~~~sh
scarp verify workbook-safe-lookups-invariant.srp
scarp exec workbook-safe-lookups-invariant.srp
~~~

### Expected stdout

~~~text
changed 4 9
~~~

### Why this works

The checks document which properties are preserved without asserting the two snapshots are identical.

### Try a change

Change the replacement index to zero. Which preservation assertion now fails?

## 5. Project keys before and after a removal

Save as: workbook-safe-lookups-keys.srp

### Complete program

~~~scarp
bind original = [map: false: "disabled", true: "enabled"];
bind before = map_keys(original);
bind trimmed = map_remove(original, false);
print(before[0], before[1]);
print(map_keys(trimmed)[0]);
print(map_len(original), map_len(trimmed));
~~~

### Verify and run

~~~sh
scarp verify workbook-safe-lookups-keys.srp
scarp exec workbook-safe-lookups-keys.srp
~~~

### Expected stdout

~~~text
false true
true
2 1
~~~

### Why this works

The projected keys belong to the old map snapshot. Removing a key yields a different projection from the new map.

### Try a change

Remove true instead and check which key the new projection begins with.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
