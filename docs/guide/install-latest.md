# Install the latest published Scarp

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

**Official download center:** [scarp-lang.github.io/downloads](https://scarp-lang.github.io/downloads/).

As of November 29, 2026, the latest verified published compiler is **[Scarp v0.0.7-alpha.5](/releases/v0.0.7-alpha.5)**, an experimental interpreter prerelease. For the newest available version, including future prereleases, use the official Downloads website rather than the archived installation pages.

## Choose your platform

| Operating system | Permanent latest-version download | Available architecture |
| --- | --- | --- |
| Windows | [Latest Scarp for Windows](https://scarp-lang.github.io/downloads/windows/latest) | x64 / MSVC |
| Linux | [Latest Scarp for Linux](https://scarp-lang.github.io/downloads/linux/latest) | x64 / GNU (glibc) |
| macOS | [Latest Scarp for macOS](https://scarp-lang.github.io/downloads/macos/latest) | ARM64 / Apple Silicon |

The permanent links check for the newest **published** Scarp release (including prereleases), require JavaScript, and open a platform archive if one is available. Windows ARM64, Linux ARM64 and Intel macOS are **not** currently advertised as binary targets.

## Verify the download before running it

After selecting the download, confirm the archive's **actual version** on the [official downloads page](https://scarp-lang.github.io/downloads/). Verify its SHA-256 against the checksum posted for **that exact version** before extraction or execution. Never assume the v0.0.7-alpha.5 checksum below is valid for a newer archive.

Run the matching command in the download folder; substitute the exact archive filename. Compare its SHA-256 with the official checksum for that same file and version before extracting.

~~~powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\your-scarp-archive.zip'
~~~

~~~sh
# Linux
sha256sum -- './your-scarp-archive.tar.gz'
# macOS
shasum -a 256 './your-scarp-archive.tar.gz'
~~~

| Verified v0.0.7-alpha.5 archive | SHA-256 |
| --- | --- |
| Windows x64 `scarp-0.0.7-alpha.5-x86_64-pc-windows-msvc.zip` | `082c2081e5db146627f31b6fa00c772f59ab4110afc3904fa8947a6739d3816b` |
| Linux x64 `scarp-0.0.7-alpha.5-x86_64-unknown-linux-gnu.tar.gz` | `7132863023b7eeb9ac4d8a519e9d7a7f749bd09bfd1b2b3241859d9b6595e6d4` |
| macOS ARM64 `scarp-0.0.7-alpha.5-aarch64-apple-darwin.tar.gz` | `d9f59f97eb4f14b514644b5e2fae3889e327c826e075037c21ede0f8cee5c019` |

Those digests apply **only** to [the published v0.0.7-alpha.5 artifacts](https://github.com/scarp-lang/scarp/releases/tag/v0.0.7-alpha.5). The hash matching is an integrity check, not a guarantee that experimental software is production-ready. If a hash fails to match, **stop**.

## Check your installed interpreter

Extract the verified archive to a directory you control and invoke its own binary, not another Scarp executable already on your `PATH`:

~~~powershell
.\scarp.exe version
~~~

~~~sh
./scarp version
~~~

The printed version should agree with the archive you actually downloaded. For a verified v0.0.7-alpha.5 project, `scarp exec` selects a valid project manifest, then `src/main.srp`, then `main.srp` when no manifest is present; malformed manifests are an error. From the appropriate project directory, with the extracted executable accessible:

~~~sh
scarp exec
~~~

Read the [current reference](/reference/current) and [current release guide](/guide/alpha7-first) for current language behavior and limits.

> Older release documents are retained as historical evidence with their original tagged compiler outputs, not as current installation recommendations.
