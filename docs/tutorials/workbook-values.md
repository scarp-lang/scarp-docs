# Values, names, and output

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

Distinguish immutable bindings, mutable state, and the output boundary before adding control flow.

Tested with the official Windows x64 build of [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6). These cases describe that release, not every Scarp prerelease. The command runs through the interpreter.

Use the Scarp executable from that release. In a working directory you own, save each example under the filename shown. Verify before you run. Keep the source and the expected output in separate files if you record your own result.

## 1. Invoice arithmetic

Save as: workbook-values-invoice.srp

### Complete program

~~~scarp
bind unit_price = 19;
bind quantity = 4;
bind subtotal = unit_price * quantity;
bind delivery = 7;
bind payable = subtotal + delivery;
print("subtotal", subtotal);
print("payable", payable);
~~~

### Verify and run

~~~sh
scarp verify workbook-values-invoice.srp
scarp exec workbook-values-invoice.srp
~~~

### Expected stdout

~~~text
subtotal 76
payable 83
~~~

### Why this works

Keep quantities and prices separate so that adding a delivery fee cannot change the printed subtotal.

### Try a change

Change quantity to 5. The two lines should end in 95 and 102.

## 2. Update inventory in place

Save as: workbook-values-stock.srp

### Complete program

~~~scarp
var stock = 24;
bind morning_stock = stock;
stock -= 6;
stock += 3;
print("opening", morning_stock);
print("closing", stock);
~~~

### Verify and run

~~~sh
scarp verify workbook-values-stock.srp
scarp exec workbook-values-stock.srp
~~~

### Expected stdout

~~~text
opening 24
closing 21
~~~

### Why this works

The immutable opening binding is an integer value, not another name for the mutable slot.

### Try a change

Change the delivery from 3 to 8 and predict closing 26 without changing opening 24.

## 3. Compose a line without an implicit separator

Save as: workbook-values-address.srp

### Complete program

~~~scarp
write("seat=");
write(12);
write("; zone=");
print("east");
print("complete");
~~~

### Verify and run

~~~sh
scarp verify workbook-values-address.srp
scarp exec workbook-values-address.srp
~~~

### Expected stdout

~~~text
seat=12; zone=east
complete
~~~

### Why this works

Each write continues the current line; the first print completes it. Separate write calls add no padding.

### Try a change

Replace the second write with print. Locate the new line break in the output.

## 4. Keep quotient and remainder together

Save as: workbook-values-units.srp

### Complete program

~~~scarp
bind minutes = 137;
bind full_hours = minutes / 60;
bind remaining_minutes = minutes % 60;
print("hours", full_hours);
print("minutes", remaining_minutes);
print("reconstructed", full_hours * 60 + remaining_minutes);
~~~

### Verify and run

~~~sh
scarp verify workbook-values-units.srp
scarp exec workbook-values-units.srp
~~~

### Expected stdout

~~~text
hours 2
minutes 17
reconstructed 137
~~~

### Why this works

The final result checks reconstruction rather than trusting either field on its own.

### Try a change

Try 120 minutes and check that zero is printed for the remainder.

## 5. Evaluate threshold facts independently

Save as: workbook-values-booleans.srp

### Complete program

~~~scarp
bind quantity = 6;
bind minimum = 4;
bind maximum = 6;
print("enough", quantity >= minimum);
print("above-max", quantity > maximum);
print("exactly-max", quantity == maximum);
~~~

### Verify and run

~~~sh
scarp verify workbook-values-booleans.srp
scarp exec workbook-values-booleans.srp
~~~

### Expected stdout

~~~text
enough true
above-max false
exactly-max true
~~~

### Why this works

An inclusive lower bound and a strict upper-bound violation are different questions, even at equality.

### Try a change

Try 3, 7, and 6 and write down each trio of Boolean values.

Compare just the program's stdout, not any terminal prompt. Then change one input at a time so you can explain exactly why a result changes.

[Workbook index](practical-workbook.md)
