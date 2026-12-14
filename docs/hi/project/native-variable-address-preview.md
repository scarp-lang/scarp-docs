# Native variable address inspection — विकास पूर्वावलोकन

**स्थिति: अप्रकाशित, experimental candidate।** Compiler branch में यह सुविधा
लिखी गई है, लेकिन build और runtime की पुष्टि अभी बाकी है। यह वर्तमान
प्रकाशित compiler का भाग नहीं है। नीचे के उदाहरण candidate source से
compiler build करने पर ही लागू होते हैं; इन्हें प्रकाशित release पर चलाया
नहीं गया है।

ये command उदाहरण केवल अप्रकाशित candidate के लिए हैं; ये प्रकाशित release के runnable snippets नहीं हैं।

## स्थानीय integer binding का पता

इस उदाहरण को `memory.srp` नाम से save करें।

~~~text
var x: integer = 100;
bind first = address_of(x);

x = 200;

print(first);
print(first == address_of(x));

bind y = 200;
print(first != address_of(y));
~~~

केवल विश्वसनीय standalone files के लिए स्पष्ट local inspection mode चलाएँ।

~~~text
scarp exec --inspect-addresses memory.srp
~~~

अपेक्षित output का स्वरूप:

~~~text
<nonzero decimal address>
true
true
~~~

पहली पंक्ति decimal virtual address है; हर run में इसका मान बदल सकता है।
दूसरी पंक्ति reassignment के बाद उसी binding की तुलना करती है। तीसरी
पंक्ति समान value वाली अलग-अलग bindings की तुलना करती है।

## Native x86-64 execution

Candidate compiler `address_of(x)` को x86-64 LEA instruction के माध्यम से
मूल integer stack slot के effective address में बदलता है। Linux native
executable के लिए नीचे का उदाहरण `native-memory.srp` में save करें।

~~~text
funcra main() -> integer {
    bind x = 100;
    bind y = 100;
    if address_of(x) == address_of(y) { return 1; }
    return 0;
}
~~~

~~~text
scarp native-exe linux-x86_64 1000 4096 native-memory.srp -o native-memory
./native-memory
~~~

अपेक्षित process exit status: 0। यह native target exit status देता है,
address print नहीं करता। UEFI kernel target में भी intrinsic उपलब्ध है;
firmware loader में नहीं।

## Windows x86-64 native विकास पूर्वावलोकन

एक अलग अप्रकाशित compiler candidate सीधे PE32+ console executable बनाता है।
इन illustrative उदाहरणों से पहले उसी candidate को build करें। Windows
runtime की पुष्टि अभी बाकी है।

इसे `memory.srp` नाम से save करें:

~~~text
funcra main() -> integer {
    var x = 100;
    bind original = address_of(x);
    x = 200;
    if original != address_of(x) { return 1; }
    bind y = 200;
    if original == address_of(y) { return 2; }
    return 0;
}
~~~

उदाहरण PowerShell commands (प्रकाशित release के runnable snippets नहीं):

~~~text
scarp native-exe windows-x86_64 1000 4096 memory.srp -o memory.exe
.\memory.exe
$LASTEXITCODE
~~~

अपेक्षित exit status: 0। Windows target में Linux जैसा bounded integer
entry और checked exit-status contract है। यह external linker या C runtime
के बिना सीधे PE32+ bytes बनाता है। Windows ABI bridge Microsoft x64 calling
convention से `ExitProcess` call करता है; निजी Scarp functions का मौजूदा
checked scalar ABI वही रहता है। इसमें general Windows API binding, console
output implementation या exception-unwinding support नहीं है। सामान्य
local interpreter inspection इससे अलग है।

[Windows compiler candidate](https://github.com/scarp-lang/scarp/commit/b67e3a2ee61b75318e7c22dde8b10ff6d3e56515) · [Windows PE emitter](https://github.com/scarp-lang/scarp/blob/b67e3a2ee61b75318e7c22dde8b10ff6d3e56515/src/scalar_ir/elf64/windows.rs) · [Windows regression tests](https://github.com/scarp-lang/scarp/blob/b67e3a2ee61b75318e7c22dde8b10ff6d3e56515/tests/windows_executable.rs)

## अर्थ और सीमाएँ

- `address_of(binding) -> usize` को एक positional, initialized और नाम वाली
  `integer` binding चाहिए। Candidate में integer parameters भी समर्थित हैं।
- Literals, computed expressions, अन्य types और pure functions स्वीकार
  नहीं होते।
- Local inspection में वास्तविक interpreter frame के integer payload का
  address मिलता है। Native execution में native slot का address मिलता है।
  दोनों backends के addresses समान होना आवश्यक नहीं है।
- Address केवल एक observation है, pointer या स्थायी पहचान नहीं। इससे binding
  या frame का lifetime नहीं बढ़ता। बाद के calls या loop iterations में
  address दोबारा इस्तेमाल हो सकता है।
- Dereference, arbitrary memory reads/writes और physical RAM address की
  सुविधा नहीं जोड़ी गई है।
- Explicit local mode default execution budgets का उपयोग करता है और
  imports तथा input-dependent execution को अस्वीकार करता है। इसे shared
  service, playground, sandbox या अविश्वसनीय programs में चालू न करें।
  सामान्य interpreter और embedding entry points इसे सक्षम नहीं करते।
- Native work और stack budgets लागू रहते हैं। Address लेने वाले functions
  में अलग logical bindings के लिए अलग storage सुरक्षित रखा जाता है।

## Implementation evidence

[Compiler candidate commit](https://github.com/scarp-lang/scarp/commit/776044279a435df015c1d6859b9bda2ad85c1ff5) · [Local inspection tests](https://github.com/scarp-lang/scarp/blob/776044279a435df015c1d6859b9bda2ad85c1ff5/tests/local_address_inspection.rs) · [Linux native tests](https://github.com/scarp-lang/scarp/blob/776044279a435df015c1d6859b9bda2ad85c1ff5/tests/linux_executable.rs) · [UEFI tests](https://github.com/scarp-lang/scarp/blob/776044279a435df015c1d6859b9bda2ad85c1ff5/tests/uefi_application.rs)

जब तक compiler CI और native runtime tests सफल नहीं होते तथा आधिकारिक release
स्वीकृत नहीं होता, उदाहरण केवल development के लिए हैं।
प्रकाशित सुविधाओं के लिए [वर्तमान compiler reference](/hi/reference/current) देखें।
