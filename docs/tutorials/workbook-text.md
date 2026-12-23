# Text, Unicode, and exact output

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Work with scalar positions intentionally and distinguish escaping from literal output.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Count scalars and UTF-8 bytes

Save as: workbook-text-utf-count.srp

### Complete program

~~~scarp
bind value = "Aé🙂";
print("scalars", text_len(value));
print("bytes", text_bytes(value));
print("last code point", text_codepoint(value, 2));
~~~

### Verify and run

~~~sh
scarp verify workbook-text-utf-count.srp
scarp exec workbook-text-utf-count.srp
~~~

### Expected stdout

~~~text
scalars 3
bytes 7
last code point 128578
~~~

### Why this works

Scarp reports three scalar values and seven bytes, so those units cannot be used interchangeably.

### Try a change

Replace the emoji with an ASCII letter. The scalar count remains three but the byte count falls to four.

## 2. Find a Unicode substring by position

Save as: workbook-text-find-suffix.srp

### Complete program

~~~scarp
bind value = "mañana";
print("tilde n", text_find(value, "ñ"));
print("ending", text_find(value, "na"));
print("matches", text_starts_with(value, "ma"), text_ends_with(value, "na"));
~~~

### Verify and run

~~~sh
scarp verify workbook-text-find-suffix.srp
scarp exec workbook-text-find-suffix.srp
~~~

### Expected stdout

~~~text
tilde n 2
ending 4
matches true true
~~~

### Why this works

Positions are zero-based scalar indices. The tail still starts at four even with a multi-byte character before it.

### Try a change

Try finding the first a; its position is one.

## 3. Choose a literal or escaped separator

Save as: workbook-text-escaped.srp

### Complete program

~~~scarp
bind line = "north\nsouth";
bind literal = r"north\nsouth";
print(line);
print(literal);
~~~

### Verify and run

~~~sh
scarp verify workbook-text-escaped.srp
scarp exec workbook-text-escaped.srp
~~~

### Expected stdout

~~~text
north
south
north\nsouth
~~~

### Why this works

The ordinary string interprets the escape; the raw string preserves backslash and n as visible characters.

### Try a change

Reverse the print order and note which value still occupies two physical lines.

## 4. Combine fragments without insertion

Save as: workbook-text-combine.srp

### Complete program

~~~scarp
bind name = "west";
bind tag = "[" + name + "]";
bind ruler = "=" * 4;
print(tag);
write(ruler);
print(">");
~~~

### Verify and run

~~~sh
scarp verify workbook-text-combine.srp
scarp exec workbook-text-combine.srp
~~~

### Expected stdout

~~~text
[west]
====>
~~~

### Why this works

Concatenation supplies only characters in the inputs. Separate write and print calls do not insert a space between them.

### Try a change

Use a repetition count of zero and observe that only the closing marker remains on the line.

## 5. Check exact case-sensitive labels

Save as: workbook-text-fragment.srp

### Complete program

~~~scarp
bind key = "Station-West";
print(text_contains(key, "West"));
print(text_contains(key, "west"));
print(text_starts_with(key, "Station"));
print(text_ends_with(key, "-West"));
~~~

### Verify and run

~~~sh
scarp verify workbook-text-fragment.srp
scarp exec workbook-text-fragment.srp
~~~

### Expected stdout

~~~text
true
false
true
true
~~~

### Why this works

These predicates check the literal supplied sequence; differently cased fragments are different strings.

### Try a change

Change the key to Station-North. Identify exactly which results cease to match.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
