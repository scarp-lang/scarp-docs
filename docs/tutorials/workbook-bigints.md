# BigInt arithmetic without silent narrowing

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Keep large decimal integers exact and inspect conversion and signed division explicitly.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Carry across a long decimal boundary

Save as: workbook-bigints-carry.srp

### Complete program

~~~scarp
bind limit = bigint("99999999999999999999");
bind one = bigint_from_integer(1);
bind next_value = limit + one;
print(limit);
print(next_value);
print(next_value > limit);
~~~

### Verify and run

~~~sh
scarp verify workbook-bigints-carry.srp
scarp exec workbook-bigints-carry.srp
~~~

### Expected stdout

~~~text
99999999999999999999
100000000000000000000
true
~~~

### Why this works

The quoted decimal is parsed as a BigInt; adding a BigInt one does not go through fixed-width integer arithmetic.

### Try a change

Subtract one again and compare directly with limit.

## 2. Multiply a large total and recover the factor

Save as: workbook-bigints-invoice-exact.srp

### Complete program

~~~scarp
bind amount = bigint("100000000000000000000");
bind periods = bigint_from_integer(3);
bind total = amount * periods;
print(total);
print(total / amount);
print(total % amount);
~~~

### Verify and run

~~~sh
scarp verify workbook-bigints-invoice-exact.srp
scarp exec workbook-bigints-invoice-exact.srp
~~~

### Expected stdout

~~~text
300000000000000000000
3
0
~~~

### Why this works

Multiplication remains exact here. Division by a known factor recovers the period count and leaves remainder zero.

### Try a change

Add one BigInt unit before dividing; compare the quotient and remainder.

## 3. Inspect signed division and remainder

Save as: workbook-bigints-signed.srp

### Complete program

~~~scarp
bind total = bigint("-23");
bind group = bigint_from_integer(5);
bind whole = total / group;
bind extra = total % group;
print(whole, extra);
print(whole * group + extra);
~~~

### Verify and run

~~~sh
scarp verify workbook-bigints-signed.srp
scarp exec workbook-bigints-signed.srp
~~~

### Expected stdout

~~~text
-4 -3
-23
~~~

### Why this works

With this negative dividend, the quotient is truncated toward zero and the remainder carries the dividend sign.

### Try a change

Replace total with 23 and compare both signs and reconstruction.

## 4. Narrow an explicitly small BigInt

Save as: workbook-bigints-convert.srp

### Complete program

~~~scarp
bind count = bigint("120");
bind normal = bigint_to_integer(count);
bind doubled = normal * 2;
bind checked = bigint_from_integer(doubled);
print(normal, doubled);
print(checked == count + count);
~~~

### Verify and run

~~~sh
scarp verify workbook-bigints-convert.srp
scarp exec workbook-bigints-convert.srp
~~~

### Expected stdout

~~~text
120 240
true
~~~

### Why this works

The switch to fixed-width arithmetic is explicit. This case demonstrates an in-range conversion, not arbitrary narrowing.

### Try a change

Keep arbitrarily large counts in BigInt instead of relying on this conversion.

## 5. Compare absolute distance

Save as: workbook-bigints-magnitude.srp

### Complete program

~~~scarp
bind credit = bigint("900000000000000000000");
bind debit = bigint("-900000000000000000001");
print(credit + debit);
print(bigint_abs(debit));
print(bigint_abs(debit) > credit);
~~~

### Verify and run

~~~sh
scarp verify workbook-bigints-magnitude.srp
scarp exec workbook-bigints-magnitude.srp
~~~

### Expected stdout

~~~text
-1
900000000000000000001
true
~~~

### Why this works

The signed balance and the unsigned magnitude answer different questions. The deficit is small despite both magnitudes being large.

### Try a change

Change the last digit of debit to zero and predict the balance and comparison.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
