# Native variable address inspection — development preview

**Status: unreleased, experimental candidate.** The compiler branch implements
this feature, but build and runtime qualification are pending. It is not part
of the current published compiler. The examples below require building the
candidate source; they are illustrative and are not executed against the
published release.

These command examples are illustrative for the unreleased candidate only; they are not runnable snippets for the published release.

## Inspect an integer binding locally

Save this example as `memory.srp`.

~~~text
var x: integer = 100;
bind first = address_of(x);

x = 200;

print(first);
print(first == address_of(x));

bind y = 200;
print(first != address_of(y));
~~~

Use the explicit local inspection mode, only for trusted standalone files.

~~~text
scarp exec --inspect-addresses memory.srp
~~~

Expected output shape:

~~~text
<nonzero decimal address>
true
true
~~~

The first line is a decimal virtual address; its value varies between runs.
The second line compares the same binding after reassignment. The third
compares different bindings containing equal values.

## Native x86-64 execution

The candidate also lowers `address_of(x)` to the effective address of the
original integer stack slot using the x86-64 LEA instruction. For a Linux
native executable, save the following as `native-memory.srp`.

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

Expected process exit status: 0. This native target reports an exit status,
not a printed address. The UEFI kernel target also supports the intrinsic;
the firmware loader does not.

## Windows x86-64 native development preview

A separate, unreleased compiler candidate adds direct PE32+ console
executable generation. Build that exact candidate before using these
illustrative examples. Windows runtime qualification is pending.

Save as `memory.srp`:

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

Illustrative PowerShell commands (not published-release runnable snippets):

~~~text
scarp native-exe windows-x86_64 1000 4096 memory.srp -o memory.exe
.\memory.exe
$LASTEXITCODE
~~~

Expected exit status: 0. The Windows target has the same bounded integer
entry and checked exit-status contract as Linux. It emits PE32+ bytes directly
without an external linker or C runtime. Its Windows ABI bridge calls
`ExitProcess` using the Microsoft x64 calling convention; private Scarp
function calls retain the existing checked scalar ABI. There is no general
Windows API binding, console output implementation, or exception-unwinding
support in this candidate. Normal local interpreter inspection is separate.

[Windows compiler candidate](https://github.com/scarp-lang/scarp/commit/e52ded1d3767972e2866f2afcb767dd21580bba2) · [Windows PE emitter](https://github.com/scarp-lang/scarp/blob/e52ded1d3767972e2866f2afcb767dd21580bba2/src/scalar_ir/elf64/windows.rs) · [Windows regression tests](https://github.com/scarp-lang/scarp/blob/e52ded1d3767972e2866f2afcb767dd21580bba2/tests/windows_executable.rs)

## Semantics and boundaries

- `address_of(binding) -> usize` requires one positional, initialized,
  named `integer` binding. The candidate supports integer parameters too.
- Literals, arbitrary expressions, non-integer bindings and pure functions
  are rejected.
- In local inspection the result refers to the actual integer payload in
  the interpreter frame; in native execution it refers to the native slot.
  These addresses need not agree across backends.
- The address is an observation, not a pointer or a stable identifier. It
  does not extend the binding or frame lifetime. Later calls or loop
  iterations may reuse addresses.
- No dereference, arbitrary memory reads or writes, or physical RAM
  addresses are introduced.
- The explicit local inspection mode uses default execution budgets and
  rejects imports and input-dependent execution. Do not enable it in a
  shared service, playground, sandbox, or for untrusted programs. Normal
  interpreter and embedding entry points do not enable it.
- Native work and stack budgets remain enforced. Functions taking addresses
  must preserve distinct storage for distinct logical bindings.

## Implementation evidence

[Compiler candidate commit](https://github.com/scarp-lang/scarp/commit/776044279a435df015c1d6859b9bda2ad85c1ff5) · [Local inspection tests](https://github.com/scarp-lang/scarp/blob/776044279a435df015c1d6859b9bda2ad85c1ff5/tests/local_address_inspection.rs) · [Linux native tests](https://github.com/scarp-lang/scarp/blob/776044279a435df015c1d6859b9bda2ad85c1ff5/tests/linux_executable.rs) · [UEFI tests](https://github.com/scarp-lang/scarp/blob/776044279a435df015c1d6859b9bda2ad85c1ff5/tests/uefi_application.rs)

Until the candidate passes compiler CI and native runtime tests and an
official release is authorized, treat all examples as development-only.
See the [current compiler reference](/reference/current) for released features.
