# Install the latest published Scarp

<!-- scarp-cli-release: v0.0.8-alpha.2 -->

**Official download center:** [scarp-lang.github.io/downloads](https://scarp-lang.github.io/downloads/).

As of December 10, 2026, the latest verified published compiler is **[Scarp v0.0.8-alpha.2](/releases/v0.0.8-alpha.2)**, an experimental interpreter prerelease. For the newest available version, including future prereleases, use the official Downloads website rather than the archived installation pages.

## Choose your platform

| Operating system | Permanent latest-version download | Available architecture |
| --- | --- | --- |
| Windows | [Latest Scarp for Windows](https://scarp-lang.github.io/downloads/windows/latest) | x64 / MSVC |
| Linux | [Latest Scarp for Linux](https://scarp-lang.github.io/downloads/linux/latest) | x64 / GNU (glibc) |
| macOS | [Latest Scarp for macOS](https://scarp-lang.github.io/downloads/macos/latest) | ARM64 / Apple Silicon |

The permanent links check for the newest **published** Scarp release (including prereleases), require JavaScript, and open a platform archive if one is available. Windows ARM64, Linux ARM64 and Intel macOS are **not** currently advertised as binary targets.

## Verify the download before running it

After selecting the download, confirm the archive's **actual version** on the [official downloads page](https://scarp-lang.github.io/downloads/). Verify its SHA-256 against the checksum posted for **that exact version** before extraction or execution. Never assume the v0.0.8-alpha.2 checksum below is valid for a newer archive.

| Verified v0.0.8-alpha.2 archive | SHA-256 |
| --- | --- |
| Windows x64 `scarp-0.0.8-alpha.2-x86_64-pc-windows-msvc.zip` | `3e464b80a48d366b22104d13e562be3300fd6712299c83f73d6cb88332031cb2` |
| Linux x64 `scarp-0.0.8-alpha.2-x86_64-unknown-linux-gnu.tar.gz` | `0eb7f04b2589792e0cf10490b0d01f2286599f6e0099d647b5fc0b4943c23d71` |
| macOS ARM64 `scarp-0.0.8-alpha.2-aarch64-apple-darwin.tar.gz` | `d5103d317ca5d9ebb96a7bb569d2365e33066e267d683b008cb506521460d806` |

Those digests apply **only** to [the published v0.0.8-alpha.2 artifacts](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.2). The hash matching is an integrity check, not a guarantee that experimental software is production-ready. If a hash fails to match, **stop**.

Without JavaScript, use the [exact alpha.2 archive and checksum links](/releases/v0.0.8-alpha.2) rather than a permanent download redirect.

## Check your installed interpreter

Extract the verified archive to a directory you control and invoke its own binary, not another Scarp executable already on your `PATH`:

~~~powershell
.\scarp.exe version
~~~

~~~sh
./scarp version
~~~

The printed version should agree with the archive you actually downloaded. For a verified v0.0.8-alpha.2 project, `scarp exec` selects a valid project manifest, then `src/main.srp`, then `main.srp` when no manifest is present; malformed manifests are an error. From the appropriate project directory, with the extracted executable accessible:

~~~sh
scarp exec
~~~

Read the [current reference](/reference/current) and [current release guide](/guide/alpha7-first) for current language behavior and limits.

## `scarp exec` chooses the wrong file or reports a project error

This checklist was replayed on the published **v0.0.8-alpha.2** Linux x64
archive. Confirm the executable with `scarp --version` and run commands from
the folder you intend to use.

| What is in the current folder? | What a bare `scarp exec` does |
| --- | --- |
| A readable, valid `scarp.project` | Runs its declared entry, even if `src/main.srp` is present. |
| No `scarp.project`, but a valid `Scarp.project` | Uses that older spelling and reads the file's actual format. |
| Neither manifest | Runs `src/main.srp`, or `main.srp` if the first is absent. Does not search parent folders. |
| A malformed manifest, or a manifest entry that does not exist | Reports the error and does not run either fallback file. |

If the lower-case manifest cannot be opened, read the reported cause before
renaming or replacing anything. The upper-case spelling is a fallback only
when lookup returns “not found”; it is not a repair for an existing preferred
manifest with an error. On a case-insensitive filesystem, the two spellings
can refer to the same file.

- To run exactly one source file, use `scarp exec src/main.srp`. This does not
  validate the project manifest.
- To run a project in the current folder, use `scarp exec .`. Unlike a bare
  `scarp exec`, the explicit directory requires a valid manifest.
- To check without executing source statements, use `scarp verify .` for a
  manifest project or `scarp verify src/main.srp` for that individual file.
- For the structured error, use `scarp exec --diagnostic-format=json`.
  The diagnostic goes to stderr. A failed manifest may have a null
  `code`; check the message and the exit status rather than requiring an E-code.

See the [exact compiler CLI reference for alpha.2](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/docs/reference/cli.md)
and the [published alpha.2 archives](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.2).

> Older release documents are retained as historical evidence with their original tagged compiler outputs, not as current installation recommendations.
