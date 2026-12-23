# Functions and reusable calculations

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Return values to callers and make a routine's contract visible at more than one call site.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Compute rectangle perimeter

Save as: workbook-functions-rectangle.srp

### Complete program

~~~scarp
pure funcra perimeter(width: integer, height: integer) -> integer {
    return 2 * (width + height);
}
print("first", perimeter(6, 4));
print("second", perimeter(8, 2));
~~~

### Verify and run

~~~sh
scarp verify workbook-functions-rectangle.srp
scarp exec workbook-functions-rectangle.srp
~~~

### Expected stdout

~~~text
first 20
second 20
~~~

### Why this works

Two rectangles can have the same perimeter without sharing either dimension.

### Try a change

Try 3 by 9 and observe 24. Contrast this formula with area.

## 2. Reuse a normalization function

Save as: workbook-functions-offset.srp

### Complete program

~~~scarp
pure funcra to_local(index: integer, first: integer) -> integer {
    return index - first;
}
bind first_page = 40;
print(to_local(40, first_page));
print(to_local(44, first_page));
print(to_local(39, first_page));
~~~

### Verify and run

~~~sh
scarp verify workbook-functions-offset.srp
scarp exec workbook-functions-offset.srp
~~~

### Expected stdout

~~~text
0
4
-1
~~~

### Why this works

The function reports the relative coordinate; a negative result is information, not automatic rejection.

### Try a change

Add an explicit caller-side range check if negative offsets are inadmissible.

## 3. Compose two pure steps

Save as: workbook-functions-compose.srp

### Complete program

~~~scarp
pure funcra increment(value: integer) -> integer {
    return value + 1;
}
pure funcra scale(value: integer, multiplier: integer) -> integer {
    return value * multiplier;
}
print(scale(increment(5), 3));
print(increment(scale(5, 3)));
~~~

### Verify and run

~~~sh
scarp verify workbook-functions-compose.srp
scarp exec workbook-functions-compose.srp
~~~

### Expected stdout

~~~text
18
16
~~~

### Why this works

The functions are simple, but their composition is not interchangeable. Each nested call passes a returned value.

### Try a change

Try multiplier one. Both compositions then return the same value.

## 4. Pick a smaller integer

Save as: workbook-functions-minimum.srp

### Complete program

~~~scarp
pure funcra minimum(left: integer, right: integer) -> integer {
    if left < right {
        return left;
    }
    return right;
}
print(minimum(4, 9));
print(minimum(12, -3));
print(minimum(7, 7));
~~~

### Verify and run

~~~sh
scarp verify workbook-functions-minimum.srp
scarp exec workbook-functions-minimum.srp
~~~

### Expected stdout

~~~text
4
-3
7
~~~

### Why this works

The final return covers equality as well as the case where the right operand is smaller.

### Try a change

Swap the arguments in each call. Numeric output should not change.

## 5. Return a small classification

Save as: workbook-functions-bands.srp

### Complete program

~~~scarp
pure funcra band(score: integer) -> integer {
    if score >= 70 {
        return 2;
    }
    if score >= 50 {
        return 1;
    }
    return 0;
}
print(band(49), band(50), band(69), band(70));
~~~

### Verify and run

~~~sh
scarp verify workbook-functions-bands.srp
scarp exec workbook-functions-bands.srp
~~~

### Expected stdout

~~~text
0 1 1 2
~~~

### Why this works

Higher thresholds come first because a score of 70 also satisfies the lower condition.

### Try a change

Reverse the two conditions and check which boundary case becomes incorrect.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
