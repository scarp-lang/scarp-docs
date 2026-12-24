---
title: Scarp v0.0.8-alpha.8 candidate workflows
description: Project roots, conditional values and native output during the alpha.8 review.
---

# Scarp v0.0.8-alpha.8 candidate workflows

The [published v0.0.8-alpha.7 compiler](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.7) is the public comparison point. [Compiler changes](https://github.com/scarp-lang/scarp/pull/498), [conditional diagnostics](https://github.com/scarp-lang/scarp/pull/499), and [alpha.8 packaging](https://github.com/scarp-lang/scarp/pull/501) are separate review surfaces. A passing check or a package from a PR is not a release.

## Verify from the correct entry point

```text
scarp --version
scarp verify path/to/project
scarp inspect modules --json path/to/project
scarp inspect references --json path/to/project
```

With the proposed project-root changes, a manifest-selected entry in `src/` can import a sibling within the validated project directory. Passing a standalone file keeps its parent directory as the boundary. Path spelling remains relative to the importing file; paths escaping the applicable root still fail. Static inspection does not run the source.

## Choose a statement or an explicit value

A conditional expression returns one value of the same type from every branch. Use a statement `if` to print a different value on either path:

```scarp
if 7 > 9 {
    print(7);
} else {
    print("9 is greater than 7.");
}
```

To store an integer or text, explicitly make both branches a `result<integer, string>` and match its cases. For a missing integer, use `option<integer>`; an effectful helper can print and return `None`. Neither implicit unions nor treating `print` as a result is part of the release candidate.

## Keep native validation separate

The standalone Linux/Windows x86-64 candidate lowers functions reachable from `main`, but the whole source is still typechecked. Reachable unsupported operations still fail. Emitting PE or ELF is not the same as executing it on its target OS. Windows output publication needs a hard-link-capable scratch/output volume such as NTFS.

[हिन्दी](../hi/tooling/compiler-v008-alpha8-rollout.md)
