# Iteration with explicit state

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Trace each update and separate a bounded count from a condition checked on every pass.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Sum selected repeat indices

Save as: workbook-iteration-even-total.srp

### Complete program

~~~scarp
var total = 0;
repeat 8 as index {
    if index % 2 == 0 {
        total += index;
    }
}
print("even total", total);
~~~

### Verify and run

~~~sh
scarp verify workbook-iteration-even-total.srp
scarp exec workbook-iteration-even-total.srp
~~~

### Expected stdout

~~~text
even total 12
~~~

### Why this works

Eight iterations use indices 0 through 7; the selected values are 0, 2, 4, and 6.

### Try a change

Change the count to 9. The only additional summand is 8.

## 2. Drain complete batches

Save as: workbook-iteration-batch.srp

### Complete program

~~~scarp
var remaining = 29;
var batches = 0;
while remaining >= 6 {
    remaining -= 6;
    batches += 1;
}
print("batches", batches);
print("remaining", remaining);
~~~

### Verify and run

~~~sh
scarp verify workbook-iteration-batch.srp
scarp exec workbook-iteration-batch.srp
~~~

### Expected stdout

~~~text
batches 4
remaining 5
~~~

### Why this works

Every successful iteration removes six units. The guard stops before making a partial batch.

### Try a change

Start from five units: no batches should run and all five must remain.

## 3. Exit when the first match is found

Save as: workbook-iteration-search.srp

### Complete program

~~~scarp
var found = 0;
repeat 12 as index {
    if index > 4 {
        if index % 3 == 0 {
            found = index;
            break;
        }
    }
}
print("match", found);
~~~

### Verify and run

~~~sh
scarp verify workbook-iteration-search.srp
scarp exec workbook-iteration-search.srp
~~~

### Expected stdout

~~~text
match 6
~~~

### Why this works

The first qualifying index is recorded before the loop exits. This is not a count of matches.

### Try a change

Change the lower threshold to 8; the reported match should be 9.

## 4. Update progress before skipping a body

Save as: workbook-iteration-progress.srp

### Complete program

~~~scarp
var cursor = 0;
var total = 0;
while cursor < 7 {
    cursor += 1;
    if cursor == 4 {
        continue;
    }
    total += cursor;
}
print("sum without four", total);
~~~

### Verify and run

~~~sh
scarp verify workbook-iteration-progress.srp
scarp exec workbook-iteration-progress.srp
~~~

### Expected stdout

~~~text
sum without four 24
~~~

### Why this works

Advancing the cursor before continue prevents that branch from holding it at four forever.

### Try a change

Skip seven instead of four. The sum should change to 21.

## 5. Count pairs with nested loops

Save as: workbook-iteration-grid.srp

### Complete program

~~~scarp
var count = 0;
repeat 3 as row {
    repeat 4 as column {
        if row < column {
            count += 1;
        }
    }
}
print("pairs", count);
~~~

### Verify and run

~~~sh
scarp verify workbook-iteration-grid.srp
scarp exec workbook-iteration-grid.srp
~~~

### Expected stdout

~~~text
pairs 6
~~~

### Why this works

The three rows contribute three, two, and one qualifying columns respectively.

### Try a change

Change the comparison to row <= column and calculate the expected count before running.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
