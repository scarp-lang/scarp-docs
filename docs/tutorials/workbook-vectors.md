# Vector calculations you can audit

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Use a small floating-point vector, predict each result by hand, and distinguish vector outputs from scalar summaries.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Sum and average a measured series

Save as: workbook-vectors-totals.srp

### Complete program

~~~scarp
bind samples = [4.0, 8.0, 12.0, 16.0];
print("count", len(samples));
print("total", sum(samples));
print("mean", mean(samples));
print("first", samples[0]);
~~~

### Verify and run

~~~sh
scarp verify workbook-vectors-totals.srp
scarp exec workbook-vectors-totals.srp
~~~

### Expected stdout

~~~text
count 4
total 40.0
mean 10.0
first 4.0
~~~

### Why this works

The mean divides the sum by the element count. Reading one index does not summarize the vector.

### Try a change

Double every sample, then predict the sum and mean without changing the count.

## 2. Scale a vector without replacing the original

Save as: workbook-vectors-scale.srp

### Complete program

~~~scarp
bind original = [1.0, -2.0, 3.0];
bind amplified = scale(original, 3.0);
print(original);
print(amplified);
print(sum(amplified));
~~~

### Verify and run

~~~sh
scarp verify workbook-vectors-scale.srp
scarp exec workbook-vectors-scale.srp
~~~

### Expected stdout

~~~text
[1.0, -2.0, 3.0]
[3.0, -6.0, 9.0]
6.0
~~~

### Why this works

Scale multiplies each entry and returns a vector. Negative entries retain their sign for a positive multiplier.

### Try a change

Use a multiplier of -1. Predict every output entry and the sum.

## 3. Form a weighted sum with dot

Save as: workbook-vectors-weighted.srp

### Complete program

~~~scarp
bind prices = [5.0, 12.0, 3.0];
bind quantities = [2.0, 1.0, 4.0];
bind weighted = dot(prices, quantities);
print("weighted", weighted);
print("left count", len(prices));
print("right count", len(quantities));
~~~

### Verify and run

~~~sh
scarp verify workbook-vectors-weighted.srp
scarp exec workbook-vectors-weighted.srp
~~~

### Expected stdout

~~~text
weighted 34.0
left count 3
right count 3
~~~

### Why this works

Dot multiplies aligned coordinates and adds their products: 10, 12, and 12 here.

### Try a change

Increase only the last quantity to five. The total should increase by three.

## 4. Clip readings while preserving alignment

Save as: workbook-vectors-clip.srp

### Complete program

~~~scarp
bind values = [-5.0, 0.5, 1.5, 3.0];
bind safe = clamp(values, 0.0, 2.0);
print(values);
print(safe);
print(len(safe), safe[1], safe[3]);
~~~

### Verify and run

~~~sh
scarp verify workbook-vectors-clip.srp
scarp exec workbook-vectors-clip.srp
~~~

### Expected stdout

~~~text
[-5.0, 0.5, 1.5, 3.0]
[0.0, 0.5, 1.5, 2.0]
4 0.5 2.0
~~~

### Why this works

Clamping changes values outside the interval, not the length or positions of the samples.

### Try a change

Narrow the upper limit to 1.0 and identify the newly clipped sample.

## 5. Check mean squared error by hand

Save as: workbook-vectors-error.srp

### Complete program

~~~scarp
bind actual = [1.0, 3.0, 5.0, 7.0];
bind predicted = [1.0, 4.0, 5.0, 6.0];
bind squared_average = mse(actual, predicted);
print("mse", squared_average);
print("pair count", len(actual));
~~~

### Verify and run

~~~sh
scarp verify workbook-vectors-error.srp
scarp exec workbook-vectors-error.srp
~~~

### Expected stdout

~~~text
mse 0.5
pair count 4
~~~

### Why this works

Two exact matches contribute zero and two unit errors contribute one each. Divide their total by four.

### Try a change

Replace both incorrect predictions with exact ones and check for zero.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
