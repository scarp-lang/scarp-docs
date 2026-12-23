# Branching and boundary cases

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Exercise exact boundaries and show why the order of conditions matters.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Choose one fee tier

Save as: workbook-choices-tier.srp

### Complete program

~~~scarp
bind weight = 10;
if weight <= 5 {
    print("light", 4);
} else {
    if weight <= 10 {
        print("standard", 7);
    } else {
        print("heavy", 12);
    }
}
~~~

### Verify and run

~~~sh
scarp verify workbook-choices-tier.srp
scarp exec workbook-choices-tier.srp
~~~

### Expected stdout

~~~text
standard 7
~~~

### Why this works

Because the first branch did not match, the second effectively covers weights above 5 and up to 10.

### Try a change

Test weights 5 and 11. They must choose distinct branches.

## 2. Clamp a bounded reading

Save as: workbook-choices-clamp.srp

### Complete program

~~~scarp
var reading = 112;
if reading > 100 {
    reading = 100;
}
if reading < 0 {
    reading = 0;
}
print("bounded", reading);
~~~

### Verify and run

~~~sh
scarp verify workbook-choices-clamp.srp
scarp exec workbook-choices-clamp.srp
~~~

### Expected stdout

~~~text
bounded 100
~~~

### Why this works

Readings already inside the closed interval pass through both checks unchanged.

### Try a change

Run -3, 0, 83, and 100. Check both endpoints as well as the outlier.

## 3. Gate on two independent facts

Save as: workbook-choices-vote.srp

### Complete program

~~~scarp
bind submitted = true;
bind eligible = false;
if submitted {
    if eligible {
        print("accepted");
    } else {
        print("not eligible");
    }
} else {
    print("not submitted");
}
~~~

### Verify and run

~~~sh
scarp verify workbook-choices-vote.srp
scarp exec workbook-choices-vote.srp
~~~

### Expected stdout

~~~text
not eligible
~~~

### Why this works

An eligible person without a submission is not accepted. The outer branch gives that failure priority.

### Try a change

Set submitted to false and eligible to true. The message must be not submitted.

## 4. Apply a percentage only at the threshold

Save as: workbook-choices-discount.srp

### Complete program

~~~scarp
bind subtotal = 125;
var reduction = 0;
if subtotal >= 120 {
    reduction = subtotal * 10 / 100;
}
print("discount", reduction);
print("due", subtotal - reduction);
~~~

### Verify and run

~~~sh
scarp verify workbook-choices-discount.srp
scarp exec workbook-choices-discount.srp
~~~

### Expected stdout

~~~text
discount 12
due 113
~~~

### Why this works

The calculation uses integer units; it deliberately discards fractional units of the discount.

### Try a change

Compare 119 and 120. Explain why the amount due can fall as the subtotal rises.

## 5. Report interval position

Save as: workbook-choices-range.srp

### Complete program

~~~scarp
bind point = 20;
bind start = 10;
bind end = 20;
if point < start {
    print("before");
} else {
    if point >= end {
        print("after or at end");
    } else {
        print("inside");
    }
}
~~~

### Verify and run

~~~sh
scarp verify workbook-choices-range.srp
scarp exec workbook-choices-range.srp
~~~

### Expected stdout

~~~text
after or at end
~~~

### Why this works

The interval is half-open: its first position is included and its ending boundary is excluded.

### Try a change

Check 9, 10, 19, and 20 to establish all three outcomes.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
