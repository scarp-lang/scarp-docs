# Order statistics and bounded windows

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Measure a sample without rearranging the original vector or mixing one statistic with another.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Find the median of an even sample

Save as: workbook-statistics-median-even.srp

### Complete program

~~~scarp
bind sample = [8.0, 2.0, 6.0, 4.0];
print("median", median(sample));
print("original", sample);
~~~

### Verify and run

~~~sh
scarp verify workbook-statistics-median-even.srp
scarp exec workbook-statistics-median-even.srp
~~~

### Expected stdout

~~~text
median 5.0
original [8.0, 2.0, 6.0, 4.0]
~~~

### Why this works

The middle pair in sorted order is 4 and 6. The original is intentionally printed in its initial order.

### Try a change

Use an odd sample [8.0, 2.0, 6.0] and predict the median before running.

## 2. Read endpoints and a quartile

Save as: workbook-statistics-quartile.srp

### Complete program

~~~scarp
bind sample = [8.0, 2.0, 6.0, 4.0];
print(quantile(sample, 0.0));
print(quantile(sample, 0.25));
print(quantile(sample, 1.0));
~~~

### Verify and run

~~~sh
scarp verify workbook-statistics-quartile.srp
scarp exec workbook-statistics-quartile.srp
~~~

### Expected stdout

~~~text
2.0
3.5
8.0
~~~

### Why this works

The endpoints select the minimum and maximum. The quarter position in this case interpolates to 3.5.

### Try a change

Try probability 0.75. Compare the result with the top two sorted values.

## 3. Summarize a bounded subseries

Save as: workbook-statistics-window.srp

### Complete program

~~~scarp
bind series = [10.0, 30.0, 20.0, 50.0];
bind visible = window(series, 1, 2);
print(visible);
print(median(visible));
print(series);
~~~

### Verify and run

~~~sh
scarp verify workbook-statistics-window.srp
scarp exec workbook-statistics-window.srp
~~~

### Expected stdout

~~~text
[30.0, 20.0]
25.0
[10.0, 30.0, 20.0, 50.0]
~~~

### Why this works

The example starts at index one and takes two observations, then summarizes that returned subseries.

### Try a change

Choose start zero and length two to include the initial reading.

## 4. Compare median and mean under a spike

Save as: workbook-statistics-outlier.srp

### Complete program

~~~scarp
bind sample = [2.0, 2.0, 3.0, 3.0, 40.0];
print("median", median(sample));
print("mean", mean(sample));
~~~

### Verify and run

~~~sh
scarp verify workbook-statistics-outlier.srp
scarp exec workbook-statistics-outlier.srp
~~~

### Expected stdout

~~~text
median 3.0
mean 10.0
~~~

### Why this works

The large final value pulls the mean upward while the middle sorted value remains three.

### Try a change

Replace 40 by 5 and recompute both statistics.

## 5. Use a constant reference vector

Save as: workbook-statistics-constant.srp

### Complete program

~~~scarp
bind measured = [1.0, 2.0, 3.0];
bind reference = fill(2.0, 3);
print(reference);
print(sum(reference));
print(median(measured), median(reference));
~~~

### Verify and run

~~~sh
scarp verify workbook-statistics-constant.srp
scarp exec workbook-statistics-constant.srp
~~~

### Expected stdout

~~~text
[2.0, 2.0, 2.0]
6.0
2.0 2.0
~~~

### Why this works

Matching medians do not imply matching vectors. The reference is repeated by design, not a copy of measured.

### Try a change

Replace the measured endpoints with -3.0 and 7.0 and recheck the two medians.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
