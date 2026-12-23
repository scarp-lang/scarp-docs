# Persistent lists and maps

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Treat collection updates as returned snapshots, and handle missing keys without confusing absence with stored zero.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Append to a typed empty list

Save as: workbook-persistent-append.srp

### Complete program

~~~scarp
bind empty: list<string> = [list: <string>];
bind first = list_push(empty, "intake");
bind second = list_push(first, "review");
print(list_len(empty), list_len(first), list_len(second));
print(second[0], second[1]);
~~~

### Verify and run

~~~sh
scarp verify workbook-persistent-append.srp
scarp exec workbook-persistent-append.srp
~~~

### Expected stdout

~~~text
0 1 2
intake review
~~~

### Why this works

The empty literal declares its element type; each append creates a new snapshot with a new length.

### Try a change

Append to empty a second time to create a sibling snapshot instead of extending first.

## 2. Remove the first list item

Save as: workbook-persistent-queue.srp

### Complete program

~~~scarp
bind queue = [list: "red", "green", "blue"];
bind waiting = list_remove(queue, 0);
print(queue[0], list_len(queue));
print(waiting[0], list_len(waiting));
~~~

### Verify and run

~~~sh
scarp verify workbook-persistent-queue.srp
scarp exec workbook-persistent-queue.srp
~~~

### Expected stdout

~~~text
red 3
green 2
~~~

### Why this works

Removal shifts the later indices in the returned value, not in the original list.

### Try a change

Remove index two instead. The new first item should still be red.

## 3. Distinguish absent from stored zero

Save as: workbook-persistent-zero.srp

### Complete program

~~~scarp
bind counts = [map: "open": 0, "done": 4];
print(map_contains(counts, "open"), map_get_or(counts, "open", 0));
print(map_contains(counts, "paused"), map_get_or(counts, "paused", 0));
print(map_len(counts));
~~~

### Verify and run

~~~sh
scarp verify workbook-persistent-zero.srp
scarp exec workbook-persistent-zero.srp
~~~

### Expected stdout

~~~text
true 0
false 0
2
~~~

### Why this works

The same numeric fallback cannot distinguish absence. Use the presence check when the distinction matters.

### Try a change

Change the fallback to -1. Only the absent key should print -1.

## 4. Add and replace map entries

Save as: workbook-persistent-roster.srp

### Complete program

~~~scarp
bind original = [map: "north": 4];
bind replacement = map_set(original, "north", 5);
bind expanded = map_set(replacement, "south", 6);
print(map_len(original), map_len(replacement), map_len(expanded));
print(map_get_or(original, "north", -1), map_get_or(expanded, "north", -1));
~~~

### Verify and run

~~~sh
scarp verify workbook-persistent-roster.srp
scarp exec workbook-persistent-roster.srp
~~~

### Expected stdout

~~~text
1 1 2
4 5
~~~

### Why this works

Replacing an existing key changes its value, not the size; inserting a new key grows the returned map.

### Try a change

Insert south into original directly. The retained north value is then 4.

## 5. Compare maps by content

Save as: workbook-persistent-canonical.srp

### Complete program

~~~scarp
bind west_first = [map: "west": 2, "east": 9];
bind east_first = [map: "east": 9, "west": 2];
bind changed = map_set(east_first, "west", 3);
print(west_first == east_first);
print(west_first == changed);
~~~

### Verify and run

~~~sh
scarp verify workbook-persistent-canonical.srp
scarp exec workbook-persistent-canonical.srp
~~~

### Expected stdout

~~~text
true
false
~~~

### Why this works

Literal order does not make an otherwise identical map unequal. Changing a value does.

### Try a change

Change the last replacement to 2 and predict the second comparison.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
