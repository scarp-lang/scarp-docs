# Scope and state across blocks

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Separate shadowing, mutation, per-iteration values, and persistent state in runnable traces.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Read an inner name without replacing the outer name

Save as: workbook-scope-shadow.srp

### Complete program

~~~scarp
bind label = "outer";
{
    bind label = "inner";
    print(label);
}
print(label);
~~~

### Verify and run

~~~sh
scarp verify workbook-scope-shadow.srp
scarp exec workbook-scope-shadow.srp
~~~

### Expected stdout

~~~text
inner
outer
~~~

### Why this works

The inner declaration shadows the outer binding inside the braces only.

### Try a change

Rename the inner binding and observe which print expressions need to change.

## 2. Update outer mutable state within a block

Save as: workbook-scope-outer-update.srp

### Complete program

~~~scarp
var score = 4;
if score > 0 {
    bind change = 3;
    score += change;
    print("inside", score);
}
print("outside", score);
~~~

### Verify and run

~~~sh
scarp verify workbook-scope-outer-update.srp
scarp exec workbook-scope-outer-update.srp
~~~

### Expected stdout

~~~text
inside 7
outside 7
~~~

### Why this works

An assignment to the existing outer name is not an inner declaration. Its effect survives the block.

### Try a change

Change the guard to score > 5 and see which line disappears.

## 3. Keep an iteration-local calculation

Save as: workbook-scope-turn-local.srp

### Complete program

~~~scarp
var total = 0;
repeat 4 as index {
    bind fee = index + 2;
    total += fee;
    print(index, fee);
}
print("combined", total);
~~~

### Verify and run

~~~sh
scarp verify workbook-scope-turn-local.srp
scarp exec workbook-scope-turn-local.srp
~~~

### Expected stdout

~~~text
0 2
1 3
2 4
3 5
combined 14
~~~

### Why this works

The fee belongs to one iteration; only the accumulator needs to survive across iterations.

### Try a change

Change the count to two and predict the shortened trace and total.

## 4. Compare a saved value and a mutable slot

Save as: workbook-scope-before-after.srp

### Complete program

~~~scarp
var current = 17;
bind snapshot = current;
current += 2;
{
    bind delta = 5;
    current -= delta;
}
print(snapshot);
print(current);
~~~

### Verify and run

~~~sh
scarp verify workbook-scope-before-after.srp
scarp exec workbook-scope-before-after.srp
~~~

### Expected stdout

~~~text
17
14
~~~

### Why this works

Capturing the integer earlier records its value at that point. Later statements change only current.

### Try a change

Capture snapshot after the increment instead and predict both outputs.

## 5. Use the same variable name in separate scopes

Save as: workbook-scope-arity.srp

### Complete program

~~~scarp
bind unit = "pieces";
{
    bind amount = 4;
    print(amount, unit);
}
{
    bind amount = 8;
    print(amount, unit);
}
~~~

### Verify and run

~~~sh
scarp verify workbook-scope-arity.srp
scarp exec workbook-scope-arity.srp
~~~

### Expected stdout

~~~text
4 pieces
8 pieces
~~~

### Why this works

The two amount declarations are separate block locals; both can see the outer constant unit.

### Try a change

Rename only the second amount and keep the first block unchanged.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
