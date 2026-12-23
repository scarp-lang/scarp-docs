# Exact decimal arithmetic and rounding

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Separate exact decimal values from formatting and choose a rounding policy at an explicit boundary.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Add decimal tenths exactly

Save as: workbook-decimals-three-tenths.srp

### Complete program

~~~scarp
bind first = decimal("0.1");
bind second = decimal("0.2");
bind total = first + second;
print(total);
print(total == decimal("0.3"));
print(decimal_format(total, 2, "half_even"));
~~~

### Verify and run

~~~sh
scarp verify workbook-decimals-three-tenths.srp
scarp exec workbook-decimals-three-tenths.srp
~~~

### Expected stdout

~~~text
0.3
true
0.30
~~~

### Why this works

The value equals 0.3; formatting with two places displays a trailing zero without changing the stored value.

### Try a change

Print the same value with three places. Only its presentation should change.

## 2. Compare half-even ties

Save as: workbook-decimals-half-even.srp

### Complete program

~~~scarp
bind first = decimal("2.345");
bind second = decimal("2.355");
print(decimal_format(first, 2, "half_even"));
print(decimal_format(second, 2, "half_even"));
~~~

### Verify and run

~~~sh
scarp verify workbook-decimals-half-even.srp
scarp exec workbook-decimals-half-even.srp
~~~

### Expected stdout

~~~text
2.34
2.36
~~~

### Why this works

At an exact tie, half-even selects the result whose final retained digit is even, not always the result above the tie.

### Try a change

Try 2.365. It rounds to 2.36 in this policy.

## 3. Round a nonterminating quotient deliberately

Save as: workbook-decimals-divide.srp

### Complete program

~~~scarp
bind whole = decimal("2");
bind shares = decimal("3");
print(decimal_div_rounded(whole, shares, 2, "half_even"));
print(decimal_div_rounded(whole, shares, 4, "half_even"));
~~~

### Verify and run

~~~sh
scarp verify workbook-decimals-divide.srp
scarp exec workbook-decimals-divide.srp
~~~

### Expected stdout

~~~text
0.67
0.6667
~~~

### Why this works

Pick the scale where the result will be used. Two and four fractional places are deliberately different approximations.

### Try a change

Set shares to 8. Compare the tie at two places with the exact value at four.

## 4. Format money after calculating tax

Save as: workbook-decimals-percent.srp

### Complete program

~~~scarp
bind cost = decimal("12.75");
bind rate = decimal("0.08");
bind tax = cost * rate;
bind total = cost + tax;
print(decimal_format(tax, 2, "half_even"));
print(decimal_format(total, 2, "half_even"));
~~~

### Verify and run

~~~sh
scarp verify workbook-decimals-percent.srp
scarp exec workbook-decimals-percent.srp
~~~

### Expected stdout

~~~text
1.02
13.77
~~~

### Why this works

The tax calculation uses a decimal rate. Both labeled reporting points can use the same display scale.

### Try a change

Change cost to 12.70 and independently calculate tax before formatting.

## 5. Compare numeric values independent of spelling

Save as: workbook-decimals-order.srp

### Complete program

~~~scarp
bind left = decimal("1.20");
bind right = decimal("1.2");
bind lower = decimal("1.19");
print(left == right);
print(left > lower);
print(decimal_format(left - lower, 2, "half_even"));
~~~

### Verify and run

~~~sh
scarp verify workbook-decimals-order.srp
scarp exec workbook-decimals-order.srp
~~~

### Expected stdout

~~~text
true
true
0.01
~~~

### Why this works

Trailing zeros in input do not make two numerically equal decimal values unequal.

### Try a change

Use 1.21 instead of lower and inspect the signed difference.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
