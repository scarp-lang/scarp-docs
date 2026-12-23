# Tuples, records, and variants

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Use each aggregate for the information it is designed to carry: positions, named fields, or one of several outcomes.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Return a pair from a calculation

Save as: workbook-composition-pair.srp

### Complete program

~~~scarp
pure funcra tax_pair(net: integer, tax: integer) -> tuple<integer, integer> {
    return (net, net + tax);
}
bind (before, after) = tax_pair(40, 8);
print("before and after", before, after);
print("difference", after - before);
~~~

### Verify and run

~~~sh
scarp verify workbook-composition-pair.srp
scarp exec workbook-composition-pair.srp
~~~

### Expected stdout

~~~text
before and after 40 48
difference 8
~~~

### Why this works

Destructuring uses the declared tuple order. Positions matter when both components have the same type.

### Try a change

Swap bindings in the destructuring pattern and explain why the difference changes sign.

## 2. Ignore an unneeded component

Save as: workbook-composition-omit.srp

### Complete program

~~~scarp
bind (distance, _, unit) = (15, false, "km");
print("delivery", distance, unit);
bind (_, adjustment) = ("unchecked", 3);
print("revised", distance + adjustment, unit);
~~~

### Verify and run

~~~sh
scarp verify workbook-composition-omit.srp
scarp exec workbook-composition-omit.srp
~~~

### Expected stdout

~~~text
delivery 15 km
revised 18 km
~~~

### Why this works

The underscore consumes a position without introducing a name; a later value does not shift left.

### Try a change

Keep the first Boolean with a name and print it separately.

## 3. Choose names that document fields

Save as: workbook-composition-member.srp

### Complete program

~~~scarp
record Delivery { distance: integer, priority: boolean }
bind parcel = new Delivery { distance: 18, priority: true };
print("distance", parcel->distance);
print("priority", parcel->priority);
~~~

### Verify and run

~~~sh
scarp verify workbook-composition-member.srp
scarp exec workbook-composition-member.srp
~~~

### Expected stdout

~~~text
distance 18
priority true
~~~

### Why this works

The record names each field at construction and at access. There is no need to remember tuple positions.

### Try a change

Add a second parcel with a different priority and compare the two named fields.

## 4. Return success or a reason

Save as: workbook-composition-outcome.srp

### Complete program

~~~scarp
variant ParcelResult { Label(integer), Rejected(string) }
pure funcra make_label(weight: integer) -> variant ParcelResult {
    if weight <= 0 {
        return new ParcelResult::Rejected("weight must be positive");
    }
    return new ParcelResult::Label(weight + 100);
}
funcra report(outcome: variant ParcelResult) -> unit {
    match on outcome {
        case Label(code) { print("label", code); }
        case Rejected(why) { print("rejected", why); }
    }
}
report(make_label(7));
report(make_label(0));
~~~

### Verify and run

~~~sh
scarp verify workbook-composition-outcome.srp
scarp exec workbook-composition-outcome.srp
~~~

### Expected stdout

~~~text
label 107
rejected weight must be positive
~~~

### Why this works

A result carries either a tracking code or an explanation. An invalid weight never masquerades as a numeric code.

### Try a change

Test -1 and 1 to verify both sides of the boundary.

## 5. Store records in a typed list

Save as: workbook-composition-record-list.srp

### Complete program

~~~scarp
record Reading { name: string, value: integer }
bind samples: list<record Reading> = [list:
    new Reading { name: "north", value: 31 },
    new Reading { name: "south", value: 27 },
];
print(samples[0]->name, samples[0]->value);
print(samples[1]->name, samples[1]->value);
~~~

### Verify and run

~~~sh
scarp verify workbook-composition-record-list.srp
scarp exec workbook-composition-record-list.srp
~~~

### Expected stdout

~~~text
north 31
south 27
~~~

### Why this works

Select the list element first, then name the field. The element type is uniform even though the field values differ.

### Try a change

Append a west reading and print its field values without changing existing positions.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
