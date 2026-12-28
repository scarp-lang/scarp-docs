# Install the latest published Scarp

<!-- scarp-cli-release: v0.0.9-alpha.2 -->

**Official download center:** [scarp-lang.github.io/downloads](https://scarp-lang.github.io/downloads/).

As of December 28, 2026, the latest verified published compiler is **[Scarp v0.0.9-alpha.2](/releases/v0.0.9-alpha.2)**, an experimental compiler prerelease. For the newest available version, including future prereleases, use the official Downloads website rather than the archived installation pages.

## Choose your platform

| Operating system | Permanent latest-version download | Available architecture |
| --- | --- | --- |
| Windows | [Latest Scarp for Windows](https://scarp-lang.github.io/downloads/windows/latest) | x64 / MSVC |
| Linux | [Latest Scarp for Linux](https://scarp-lang.github.io/downloads/linux/latest) | x64 / GNU (glibc) |
| macOS | [Latest Scarp for macOS](https://scarp-lang.github.io/downloads/macos/latest) | ARM64 / Apple Silicon |

The permanent links check for the newest **published** Scarp release (including prereleases), require JavaScript, and open a platform archive if one is available. Windows ARM64, Linux ARM64 and Intel macOS are **not** currently advertised as binary targets.

## Verify the download before running it

After selecting the download, confirm the archive's **actual version** on the [official downloads page](https://scarp-lang.github.io/downloads/). Verify its SHA-256 against the checksum posted for **that exact version** before extraction or execution. Never assume the v0.0.9-alpha.2 checksum below is valid for a newer archive.

| Verified v0.0.9-alpha.2 archive | SHA-256 |
| --- | --- |
| Windows x64 `scarp-0.0.9-alpha.2-x86_64-pc-windows-msvc.zip` | `dba73df8f2506ca1f4534d452e145c006c37174832d2e4d40bac7c9d706d1159` |
| Linux x64 `scarp-0.0.9-alpha.2-x86_64-unknown-linux-gnu.tar.gz` | `4282818d0887a98bf352d63791a48aad6092c69afd1d27fcce8ebf848c758961` |
| macOS ARM64 `scarp-0.0.9-alpha.2-aarch64-apple-darwin.tar.gz` | `0c0c252a9c7e8c32551c1021c1b650b40f70c761b6bb13c68341c7b19af13d45` |

Those digests apply **only** to [the published v0.0.9-alpha.2 artifacts](https://github.com/scarp-lang/scarp/releases/tag/v0.0.9-alpha.2). The hash matching is an integrity check, not a guarantee that experimental software is production-ready. If a hash fails to match, **stop**.

Run the command for your archive from its download directory, then compare the complete digest against the table above.

~~~powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\scarp-0.0.9-alpha.2-x86_64-pc-windows-msvc.zip
~~~

~~~sh
# Linux x64
sha256sum scarp-0.0.9-alpha.2-x86_64-unknown-linux-gnu.tar.gz
# macOS ARM64
shasum -a 256 scarp-0.0.9-alpha.2-aarch64-apple-darwin.tar.gz
~~~

## Verify which compiler you installed

Extract the verified archive to a directory you control and invoke its own binary, not another Scarp executable already on your `PATH`:

~~~powershell
.\scarp.exe version
~~~

~~~sh
./scarp version
~~~

The printed version should agree with the archive you actually downloaded. For a verified v0.0.9-alpha.2 project, `scarp exec` selects a valid project manifest, then `src/main.srp`, then `main.srp` when no manifest is present; malformed manifests are an error. From the appropriate project directory, with the extracted executable accessible:

~~~sh
scarp exec
~~~

Read the [current reference](/reference/current) and [current release guide](/releases/v0.0.9-alpha.2) for current language behavior and limits.

> Older release documents are retained as historical evidence with their original tagged compiler outputs, not as current installation recommendations.
