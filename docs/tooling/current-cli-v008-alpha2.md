# Project commands for published Scarp v0.0.8-alpha.2

<!-- scarp-cli-release: v0.0.8-alpha.2 -->
<!-- scarp-current-source: 65dd873ef80347ca31b29b2e0e7b3d798337a568 -->

Use these commands with the [published alpha.2 compiler](/releases/v0.0.8-alpha.2).
Run `scarp version` first, and use a new directory named `demo`. This guide is
for the interpreted project workflow, not general native compilation.

## Create, inspect and run

~~~sh
scarp init demo
scarp project info --json demo
scarp verify demo
scarp exec demo
~~~

The initialized project has a lowercase `scarp.project` manifest and
`src/main.srp` entrypoint. `project info --json` reports schema version 1,
the manifest format `v2`, and the selected entry. `verify` is a static
check and prints nothing on success. `exec demo` runs the entrypoint and
prints `Hello from Scarp!`. To run a single source file, give its path to
`exec`. A pathless `exec` instead starts in the current directory; see the
[project discovery checklist](/guide/install-latest).

## Read the program structure without running it

~~~sh
scarp inspect modules --json demo
scarp inspect symbols --json demo/src/main.srp
scarp inspect references --json demo/src/main.srp
scarp inspect ast demo/src/main.srp
scarp diagnose --json
~~~

The module report describes the import graph. Symbol and reference reports
are different JSON types (`scarp.symbols` and `scarp.references`); both
describe source spans in UTF-8 bytes and columns in Unicode scalars.
`inspect ast` prints a development syntax-tree view, not a stable JSON
interface. `diagnose --json` describes the installed tool and host rather
than executing project code. Module paths and reported host values can differ
between machines.

## Make sure there is a test to run

A newly initialized project does not contain a `.srp` test.
Create `demo/tests/arithmetic.srp`:

~~~scarp
assert(2 + 3 == 5);
~~~

~~~sh
scarp test --list demo
scarp test --require-tests demo
scarp test --json demo
scarp test --json=v2 demo
~~~

Listing reports discovery without running the assertion. `--require-tests`
fails if nothing is discovered, which prevents an empty CI test directory
from looking successful. The two JSON forms run the same project test but
report different schema versions (1 and 2). Parse `schema_version` before
reading a structured report. Here, both report one discovered and one passed
test. A later language or CLI release may change these contracts; use the
[exact release source](https://github.com/scarp-lang/scarp/tree/65dd873ef80347ca31b29b2e0e7b3d798337a568)
and the [current guide](/guide/current) rather than guessing from `main`.
