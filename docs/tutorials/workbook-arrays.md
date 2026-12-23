# Fixed arrays and snapshot updates

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Use fixed arrays as explicit snapshots; test indexing, concatenation, and independent aliases.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Read endpoints of a fixed array

Save as: workbook-arrays-addressing.srp

### Complete program

~~~scarp
bind samples = [array: 6, 9, 12, 15];
bind last = array_len(samples) - 1;
print("length", array_len(samples));
print("first and last", samples[0], samples[last]);
~~~

### Verify and run

~~~sh
scarp verify workbook-arrays-addressing.srp
scarp exec workbook-arrays-addressing.srp
~~~

### Expected stdout

~~~text
length 4
first and last 6 15
~~~

### Why this works

A four-element array has indices zero through three; its length is not a valid index.

### Try a change

Add one element and check that last follows the length instead of a hard-coded index.

## 2. Keep old and updated snapshots

Save as: workbook-arrays-replace.srp

### Complete program

~~~scarp
bind baseline = [array: 10, 20, 30];
bind adjusted = array_set(baseline, 0, 15);
bind next = array_set(adjusted, 2, 40);
print("old", baseline[0], baseline[2]);
print("once", adjusted[0], adjusted[2]);
print("twice", next[0], next[2]);
~~~

### Verify and run

~~~sh
scarp verify workbook-arrays-replace.srp
scarp exec workbook-arrays-replace.srp
~~~

### Expected stdout

~~~text
old 10 30
once 15 30
twice 15 40
~~~

### Why this works

Each update returns a new array value. No in-place write reaches earlier bindings.

### Try a change

Build next from baseline instead. Observe which earlier change is no longer present.

## 3. Join ordered batches

Save as: workbook-arrays-concat.srp

### Complete program

~~~scarp
bind morning = [array: 4, 7];
bind evening = [array: 9, 11, 13];
bind full = array_concat(morning, evening);
print("size", array_len(full));
print(full[1], full[2], full[4]);
print(array_len(morning), array_len(evening));
~~~

### Verify and run

~~~sh
scarp verify workbook-arrays-concat.srp
scarp exec workbook-arrays-concat.srp
~~~

### Expected stdout

~~~text
size 5
7 9 13
2 3
~~~

### Why this works

Concatenation preserves the left-to-right order and leaves both input sizes unchanged.

### Try a change

Swap the inputs. Verify which value appears at the new join boundary.

## 4. Read a specific nested cell

Save as: workbook-arrays-row-column.srp

### Complete program

~~~scarp
bind grid = [array: [array: 2, 3], [array: 5, 7]];
bind row = 1;
bind column = 0;
print("cell", grid[row][column]);
print("row width", array_len(grid[row]));
~~~

### Verify and run

~~~sh
scarp verify workbook-arrays-row-column.srp
scarp exec workbook-arrays-row-column.srp
~~~

### Expected stdout

~~~text
cell 5
row width 2
~~~

### Why this works

The first index selects an entire row; the next index selects an element in that row.

### Try a change

Swap row and column. The cell should change from 5 to 3.

## 5. Find a maximum with explicit initialization

Save as: workbook-arrays-scan.srp

### Complete program

~~~scarp
bind values = [array: -8, -2, -11, -4];
var best = values[0];
repeat array_len(values) as index {
    if values[index] > best {
        best = values[index];
    }
}
print("maximum", best);
~~~

### Verify and run

~~~sh
scarp verify workbook-arrays-scan.srp
scarp exec workbook-arrays-scan.srp
~~~

### Expected stdout

~~~text
maximum -2
~~~

### Why this works

Initialize from a real element; an assumed zero would beat every value in this all-negative dataset.

### Try a change

Try replacing the original initialization with zero and explain why the result is wrong.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
