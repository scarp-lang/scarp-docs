# Compiler v0.0.8-alpha.1 migration checkpoint

This is a staging document, not a change to the site's active compiler version.
The current published documentation must remain pinned until binary-backed
conformance and the bilingual site migration have passed review.

## Release identity

- Compiler release: [v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1)
- Tagged source: [`1fb543716cdac3ecf99d271a071c3129cfc6ab86`](https://github.com/scarp-lang/scarp/tree/1fb543716cdac3ecf99d271a071c3129cfc6ab86)
- Publication: 2026-12-01 15:44:11 UTC; native downloads announced December 2.
- Candidate evidence: `data/compiler-v008-alpha1-release.json` (seven uploaded
  files, their published SHA-256 digests and byte sizes).
- Source evidence: [collection lookup regression tests](https://github.com/scarp-lang/scarp/blob/1fb543716cdac3ecf99d271a071c3129cfc6ab86/tests/v008_collection_lookup.rs)
  and [generic functions contract](https://github.com/scarp-lang/scarp/blob/1fb543716cdac3ecf99d271a071c3129cfc6ab86/docs/generic-functions.md).

The tag is resolved to a commit rather than moving `main`. This checkpoint
records GitHub-published metadata, not an independent authenticity attestation.
The verifier uses only Node built-ins and does not modify downloads.

## Candidate lesson: safe collection lookup

The tagged compiler includes three typed queries:

| Query | Successful result | Missing result |
| --- | --- | --- |
| `map_get(map, key)` | `option<V>::Some(value)` | `option<V>::None()` |
| `array_get(array, index)` | `option<T>::Some(value)` | `option<T>::None()` |
| `list_get(list, index)` | `option<T>::Some(value)` | `option<T>::None()` |

Array and list indices are zero-based integers. Negative indices and indices at
or beyond the length return `None`; empty collections also return `None`.
A wrong index type, incompatible map key type or wrong argument count is a
compile-time error, not an ordinary missing result. A successful `Some` can
consume nominal-payload budget; a `None` has no payload. These functions do
not mutate their input collections.

`MapKey` is an independent generic constraint accepting exactly `integer`,
`boolean`, and `string`. It does not grant numerical or ordering operators.
The constraint allows generic map key and value types to participate in type
inference. It is not a promise that every comparable type is a map key.

~~~scarp
pure funcra fetch<K: MapKey, V>(items: map<K, V>, key: K) -> option<V> {
    return map_get(items, key);
}
bind result = fetch([map: "ready": true], "ready");
assert(result == new option<boolean>::Some(true));
assert(array_get([array: 4, 8], -1) == new option<integer>::None());
~~~

The runnable candidate fixture is `conformance/v008-alpha1/collection_lookup.srp`.
Its expected output is in the sibling `.stdout` file. These examples were
reviewed against tagged source tests; this checkpoint does not assert that the
new fixture has been executed using a release binary.

## हिंदी: सुरक्षित संग्रह खोज

Scarp v0.0.8-alpha.1 में `map_get`, `array_get` और `list_get` संग्रह से मान
प्राप्त करने के लिए `option<T>` लौटाते हैं। मान मिलने पर `Some(value)` और
न मिलने पर `None()` मिलता है। Array और list के इंडेक्स शून्य से शुरू होते
हैं। ऋणात्मक इंडेक्स, सीमा से बाहर का इंडेक्स और खाली संग्रह के लिए
`None()` मिलता है। गलत प्रकार का इंडेक्स या map key देना संकलन त्रुटि है;
यह सामान्य `None()` परिणाम नहीं है।

`MapKey` केवल `integer`, `boolean` और `string` प्रकार स्वीकार करता है। यह
अलग generic constraint है और अपने आप अंकगणित या तुलना ऑपरेटरों की अनुमति
नहीं देता। सफल `Some` के payload पर संसाधन सीमा लागू हो सकती है।

अभी यह पाठ उम्मीदवार है। आधिकारिक वर्तमान दस्तावेज़ में शामिल करने से पहले
प्रकाशित compiler binary से उदाहरणों और साइट के सभी परीक्षणों को चलाएँ।

## Verification workflow

1. Install the documentation tooling and run the regression suite with Node 20.19+:

   ```sh
   npm install --no-audit --no-fund
   node --import tsx --test scripts/test-verify-compiler-assets.ts scripts/test-check-v008-alpha1-compiler.ts
   ```

2. Download the three archives, their three individual `.sha256` files and
   `SHA256SUMS` from the exact tagged release into a separate directory. Do not
   rename or edit them. The official downloads entrypoint is
   <https://scarp-lang.github.io/downloads/>; choose the pinned tag for this audit.

3. Verify all seven downloaded files against the candidate manifest:

   ```sh
   node --import tsx scripts/verify-compiler-assets.ts data/compiler-v008-alpha1-release.json /path/to/downloads
   ```

   A passing result checks sizes, the SHA-256 hashes of all seven files,
   individual checksum statements, and the combined checksum statement.
   It does not inspect archive contents or verify release signatures.

4. On each matching supported platform, inspect archive contents and extract
   the verified package. Confirm `scarp version` reports 0.0.8-alpha.1.
   With the extracted binary on PATH, run the source fixture:

   ```sh
   scarp verify conformance/v008-alpha1/collection_lookup.srp
   scarp exec conformance/v008-alpha1/collection_lookup.srp
   ```

   Expect exactly `collection lookup: PASS` followed by a newline and a zero
   exit status. Record the platform and binary identity. The standalone runner
   checks the version, static validation, exact output, empty stderr, and six
   negative cases from the tagged upstream tests (`E0015` for type mismatches,
   `E0024` for call arity). Pass an explicit, already verified binary path:

   ```sh
   node --import tsx scripts/check-v008-alpha1-compiler.ts /path/to/scarp
   ```

   The candidate GitHub Actions workflow checks the seven actual asset bytes,
   the Linux package BUILD-INFO identity, and the runner against the extracted
   Linux x86-64 binary. It does not execute the Windows or macOS binaries.
   It runs on relevant pull requests/pushes and supports manual dispatch.
   Add resource-limit fixtures and native Windows/macOS runs before promotion.
   The local runner regression tests use simulated subprocesses and are not
   evidence of actual released compiler behavior.

5. After verification, update the current-release manifest and CLI capability
   table together. Add English and Hindi release pages and lessons, update
   installation/download/current-reference/navigation paths, and preserve the
   previous immutable release evidence and historical conformance fixtures.
   Review the post-tag changes separately; never promote compiler main as if
   it were the released alpha.1 binary.

6. Run the repository's full `npm run check`, compiler-conformance jobs and
   offline browser tests. Verify the current-only search index and both locales
   after the migration. Review the candidate and merge only after required checks
   succeed. Do not publish a docs release as part of this checkpoint.

## Remaining evidence gaps

- Native release bytes, archive contents and extracted binaries: not verified
  by this checkpoint.
- New Scarp fixture and candidate workflow: not executed against the real
  compiler by this checkpoint; runner behavior covered by simulated tests.
- Native scalar IR improvements, project manifest validation, tensor VJPs,
  training kernels and scheduler changes: require their own tagged-source
  review, bilingual lesson and applicable conformance tests.
- Full docs build, deployment and active-version promotion: pending.
