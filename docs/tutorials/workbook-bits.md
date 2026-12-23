# Masks and packed integer fields

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Work with small integer masks, name each field, and test that modifying one field preserves the others.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Probe two distinct flags

Save as: workbook-bits-probe.srp

### Complete program

~~~scarp
bind ready = 0b0001;
bind paused = 0b0100;
bind state = 0b1001;
print((state & ready) != 0);
print((state & paused) != 0);
~~~

### Verify and run

~~~sh
scarp verify workbook-bits-probe.srp
scarp exec workbook-bits-probe.srp
~~~

### Expected stdout

~~~text
true
false
~~~

### Why this works

A nonzero masked value means at least one requested bit was present. These masks each contain one bit.

### Try a change

Use state 0b1100 and compare the two answers.

## 2. Clear only selected flags

Save as: workbook-bits-clear.srp

### Complete program

~~~scarp
bind original = 0b1110;
bind obsolete = 0b0100;
bind after = original & ~obsolete;
print(original);
print(after);
print((after & obsolete) == 0);
~~~

### Verify and run

~~~sh
scarp verify workbook-bits-clear.srp
scarp exec workbook-bits-clear.srp
~~~

### Expected stdout

~~~text
14
10
true
~~~

### Why this works

Complementing the mask creates a keep-mask for the other positions; the original value is left intact.

### Try a change

Clear bit 1 instead by using 0b0010. Predict the resulting number.

## 3. Toggle a flag twice

Save as: workbook-bits-toggle.srp

### Complete program

~~~scarp
bind baseline = 0b0101;
bind target = 0b0010;
bind changed = baseline ^ target;
bind restored = changed ^ target;
print(baseline, changed, restored);
print(baseline == restored);
~~~

### Verify and run

~~~sh
scarp verify workbook-bits-toggle.srp
scarp exec workbook-bits-toggle.srp
~~~

### Expected stdout

~~~text
5 7 5
true
~~~

### Why this works

XOR toggles the mask's set positions. Applying the same mask again reverses the first toggle.

### Try a change

Toggle a bit that starts set. The first toggle should clear it.

## 4. Pack and decode two four-bit fields

Save as: workbook-bits-fields.srp

### Complete program

~~~scarp
bind family = 6;
bind item = 11;
bind packed = (family << 4) | item;
print("packed", packed);
print("family", packed >>> 4);
print("item", packed & 0x0F);
~~~

### Verify and run

~~~sh
scarp verify workbook-bits-fields.srp
scarp exec workbook-bits-fields.srp
~~~

### Expected stdout

~~~text
packed 107
family 6
item 11
~~~

### Why this works

The layout reserves four low bits for the item. Inputs must already fit their fields.

### Try a change

Try item 15, then think through why item 16 violates the contract.

## 5. Require all requested bits

Save as: workbook-bits-cover.srp

### Complete program

~~~scarp
bind requested = 0b0101;
bind partial = 0b0001;
bind full = 0b1101;
print((partial & requested) != 0);
print((partial & requested) == requested);
print((full & requested) == requested);
~~~

### Verify and run

~~~sh
scarp verify workbook-bits-cover.srp
scarp exec workbook-bits-cover.srp
~~~

### Expected stdout

~~~text
true
false
true
~~~

### Why this works

A nonzero intersection and full containment are different for a multi-bit mask.

### Try a change

Set requested to zero and consider what full containment then means.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
