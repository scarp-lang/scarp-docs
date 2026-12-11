# Scarp की फीचर और रिलीज़ स्थिति

<!-- scarp-release-status: v0.0.5-alpha.5 -->
<!-- scarp-main-reference-baseline: v0.0.5-alpha.1 -->

**नवीनतम binaries:** [आधिकारिक Scarp Downloads](https://scarp-lang.github.io/downloads/) · [वर्तमान इंस्टॉलेशन](/hi/guide/install-latest)। नीचे पुरानी releases का मूल compiler source और परीक्षण प्रमाण सुरक्षित है।

**नवीनतम प्रकाशित compiler: [v0.0.8-alpha.2](/hi/releases/v0.0.8-alpha.2), 10 दिसंबर 2026।** Source tensors, gradients, fixed-width integers, सीमित Linux x86-64 executable और checksummed BigInt files; general native compiler नहीं।

नए डाउनलोड के लिए [v0.0.7-alpha.3 archive और checksum](/hi/releases/v0.0.7-alpha.3) देखें। [alpha.1 installation](/hi/guide/installation-alpha6) अपने पुराने संस्करण पर pinned है। पुराने alpha.5 के लिए [प्रकाशित alpha.5 इंस्टॉलेशन](/hi/guide/installation-alpha5) और [alpha.5 CLI](/hi/tooling/cli-alpha5) पढ़ें। पुरानी project-generation प्रक्रिया [alpha.4 quickstart](/hi/guide/quickstart-alpha4) में है। पुराने individual file commands के लिए [alpha.3 CLI reference](/hi/tooling/cli) उपलब्ध है। पुराने programs migrate करने से पहले [version compatibility](/hi/reference/compatibility) जाँचें।

## प्रकाशित releases का compiler प्रमाण

| प्रकाशित रिलीज़ | Source commit | परीक्षण का दायरा | प्रमाण |
| --- | --- | --- | --- |
| **[v0.0.5-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.5-alpha.1)** (1 नवंबर 2026) | `afe8b5380c9d6c4774162e51c6c9bc8b90901671` | **11** मूल runnable examples, मुख्य reference का आधार | [परीक्षण प्रमाण](/hi/reference/evidence) |
| **[v0.0.5-alpha.2](/hi/releases/v0.0.5-alpha.2)** (2 नवंबर 2026) | `e4db8e191cd7ea623123cae7348450ca6c95b170` | **12** tagged programs का अलग compiler-tested suite | [Alpha.2 guide](/hi/releases/v0.0.5-alpha.2) |
| **[v0.0.5-alpha.3](/hi/releases/v0.0.5-alpha.3)** (2 नवंबर 2026) | `7715c28df09c7703b39e14fddb963275b25df476` | **4** पूरे tagged programs, JSON diagnostic और CLI tests | [Alpha.3 guide](/hi/releases/v0.0.5-alpha.3) |
| **[v0.0.5-alpha.4](/hi/releases/v0.0.5-alpha.4)** (3 नवंबर 2026) | `79141329176f5dce51457e90a6652902f6432135` | Generated project manifest, source और stdout का अलग alpha.4 lifecycle test | [Alpha.4 guide](/hi/releases/v0.0.5-alpha.4) |
| **[v0.0.5-alpha.5](/hi/releases/v0.0.5-alpha.5)** (4 नवंबर 2026) | `2eeed0aa52ccb59523307841ad8ffbd83f8911a8` | **1** प्रकाशित scalar-repeat source तथा project-directory module inspection और Rust-only C11 backend की जाँच | [Alpha.5 guide](/hi/releases/v0.0.5-alpha.5) |
| **[v0.0.6-alpha.1](/hi/releases/v0.0.6-alpha.1)** (5 नवंबर 2026) | `aa329a22cf2bf92d2c9814a26ff9c8b67a72e6e8` | **2** प्रकाशित executable examples, symbols/references JSON schema, static source navigation तथा सुरक्षित RMS गणना | [Alpha.6 guide](/hi/releases/v0.0.6-alpha.1) |
| **[v0.0.6-alpha.2](/hi/releases/v0.0.6-alpha.2)** (6 नवंबर 2026) | `398b8ff705154a02423fe458ce3a427401e81e31` | वैकल्पिक Rust caching और module invalidation APIs; **नया Scarp CLI command या syntax नहीं** | [Alpha.2 cache guide](/hi/releases/v0.0.6-alpha.2) |
| **[v0.0.6-alpha.3](/hi/releases/v0.0.6-alpha.3)** (7 नवंबर 2026) | `ceff07d9014f466974e0c9e02fc5d23573f55777` | `topk`, `topk_values`, `softmax_temp`, `logsoftmax_temp`; private scalar IR जाँच, **नया native CLI नहीं** | [Alpha.3 रिलीज़](/hi/releases/v0.0.6-alpha.3) |
| **[v0.0.6-alpha.4](/hi/releases/v0.0.6-alpha.4)** (8 नवंबर 2026) | `f04be0758cbce405ddcdb229699b0ff83c09d207` | Sampled calculus, cosine similarity और सीमित Rust ELF64 object API; **सामान्य native compiler नहीं** | [Alpha.4 विवरण](/hi/releases/v0.0.6-alpha.4) |
| **[v0.0.6-alpha.5](/hi/releases/v0.0.6-alpha.5)** (9 नवंबर 2026) | `205e92f166f186c3905e5880d41c31717b697b8e` | निश्चित Top-P, centered Pearson correlation और सीमित Rust ELF64 object API; सामान्य native compiler नहीं | [Alpha.5 release](/hi/releases/v0.0.6-alpha.5) |
| **[v0.0.6-alpha.6](/hi/releases/v0.0.6-alpha.6)** (10 नवंबर 2026) | `cdf6a3924ec2a36c7beca5a9aec4f01a0bce515e` | सीमित redirected UTF-8 input, छह स्पष्ट text/scalar intrinsics और immutable tuples; interactive prompt या सामान्य native CLI नहीं | [Alpha.6 release](/hi/releases/v0.0.6-alpha.6) |
| **[v0.0.6-alpha.7](/hi/releases/v0.0.6-alpha.7)** (11 नवंबर 2026) | `b1c1fd232b418267d95520c69ee563ac99ecae30` | Typed conditional expressions और Unicode scalar escapes; expression केवल interpreter में चलता है | [Alpha.7 release](/hi/releases/v0.0.6-alpha.7) |
| **[v0.0.8-alpha.2](/hi/releases/v0.0.8-alpha.2)** | `65dd873ef80347ca31b29b2e0e7b3d798337a568` | Manifest diagnostics, subnormal rounding और nominal type complexity | [Alpha.2](/hi/releases/v0.0.8-alpha.2) |
| **[v0.0.7-alpha.5](/hi/releases/v0.0.7-alpha.5)** (29 नवंबर 2026) | `e36ad4164244742bdfea65465783e274686dacda` | Typed tensors, gradients, bounded native-exe, fixed-width integers और checked BigInt files | [वर्तमान पाठ](/hi/guide/tensors-and-native-alpha5) |
| **[v0.0.7-alpha.4](/hi/releases/v0.0.7-alpha.4)** (28 नवंबर 2026) | `e620bdcb512fbe909b08f1b4cc625865e4cdf339` | Bounded native recursion, nested locals, generic inference और BigInt file arithmetic | [ऐतिहासिक release](/hi/releases/v0.0.7-alpha.4) |
| **[v0.0.7-alpha.3](/hi/releases/v0.0.7-alpha.3)** (Nov 27, 2026) | `44a3bb0a91e67570e46ce058a3f6211f8e5db0f5` | Generic functions, contextual type inference, generic Option/Result, bounded string operators तथा private aggregate locals के साथ experimental native integer specialization; सामान्य native executable compiler नहीं। | [Release guide](/hi/guide/alpha7-first) |
| **[v0.0.7-alpha.2](/hi/releases/v0.0.7-alpha.2)** (Nov 26, 2026) | `638dc4c227f34f1c660be66834bcc0cbdb22dec8` | Experimental ELF64 object CLI, bounded direct calls और Rust aggregate layout queries; सामान्य native executable compiler नहीं। | [Release guide](/hi/guide/alpha7-first) |
| **[v0.0.7-alpha.1](/hi/releases/v0.0.7-alpha.1)** (Nov 25, 2026) | `996bd5b83c8cb26e98637563729f67bdacc61cd4` | Fixed-array concatenation, integer reductions, bounded frame reuse और experimental ELF64 scalar control flow; सामान्य native CLI नहीं। | [Release guide](/hi/guide/alpha7-first) |
| **[v0.0.6-alpha.20](/hi/releases/v0.0.6-alpha.20)** (Nov 24, 2026) | `b1a9347f93540fdf95b0ddecba4adc55a3b4bb98` | Exact decimal literals, persistent tuple updates, numeric tuple ordering, lowercase `scarp.project` और experimental Rust native functions; सामान्य native CLI नहीं। | [Language lesson](/hi/guide/alpha20-language) |
| **[v0.0.6-alpha.19](/hi/releases/v0.0.6-alpha.19)** (Nov 23, 2026) | `e534e73a81c9500e3aef9f3d51cafa0bc7bbcf75` | Checked Rust callable handles and cumulative quotas | [Release](/hi/releases/v0.0.6-alpha.19) |
| **[v0.0.6-alpha.18](/hi/releases/v0.0.6-alpha.18)** (22 नवंबर 2026) | `84d8de05968a488773e7c5b6eda1376d8957553c` | Default `scarp exec`, immutable `array_set`, Lifetime empty-window सुधार; सामान्य native CLI नहीं | [Exec और Lifetime](/hi/guide/exec-and-lifetime-alpha18) |
| **[v0.0.6-alpha.17](/hi/releases/v0.0.6-alpha.17)** (21 नवंबर 2026) | `7831a37939965f557ce746e1d86bf82d3d629f74` | `array_len`, `array_get_or`, typed Boolean input और बेहतर diagnostics | [Array पाठ](/hi/language/array-traversal-alpha17) |
| **[v0.0.6-alpha.16](/hi/releases/v0.0.6-alpha.16)** (20 नवंबर 2026) | `244f713b4fa48f02a98b8e3e3c11025363f35260` | Pure `median`/`quantile`, Unicode scalar utilities, checked 64-bit integer operations और Rust `ConstantCache` limits; native CLI नहीं | [नई मार्गदर्शिका](/hi/tooling/alpha16-statistics-utilities) |
| **[v0.0.6-alpha.15](/hi/releases/v0.0.6-alpha.15)** (19 नवंबर 2026) | `a21b7b6d942bd1ca9abbbbb522f92f9c8e21e281` | 1 MiB inspection, UTF-8 text work budget, revision validation और Rust checked ELF64 shifts; native CLI नहीं | [Rust host](/hi/tooling/rust-host-alpha15) |
| **[v0.0.6-alpha.14](/hi/releases/v0.0.6-alpha.14)** (18 नवंबर 2026) | `43627b74af5fccccc5e233e98207413983ebafc1` | बेहतर nested pattern errors, live Rust editor cache quotas, checked ELF64 integer kernel API; दो immutable source/stdout fixtures | [Alpha.14 Rust guide](/hi/tooling/rust-host-alpha14) |
| **[v0.0.6-alpha.13](/hi/releases/v0.0.6-alpha.13)** (17 नवंबर 2026) | `e755fda37cdaeed29434e848cb5dd41f2f2e7eb2` | Rust cache revision limits, editor generation checks, Option/Result reuse; चार tagged source/stdout pairs | [Alpha.13 guide](/hi/tooling/editor-caches-alpha13) |
| **[v0.0.6-alpha.12](/hi/releases/v0.0.6-alpha.12)** (16 नवंबर 2026) | `a1f9c2fc1c6bc8f3e04878d30d658bb38fab441d` | Records, tagged variants, typed Option/Result, lists/maps, tested multi-file task-board | [ट्यूटोरियल](/hi/tutorials/task-board-alpha12) |
| **[v0.0.6-alpha.11](/hi/releases/v0.0.6-alpha.11)** (15 नवंबर 2026) | `79b57395957f47e1270ee542a856c844b82386de` | exact `decimal`, explicit rounding, `input_decimal`; प्रकाशित source और output के दो उदाहरण; interpreter-only | [Decimal guide](/hi/language/decimal-alpha11) |
| **[v0.0.6-alpha.10](/hi/releases/v0.0.6-alpha.10)** (14 नवंबर 2026) | `44fcd0f77ccb92648cdb1fc7632495c506c87cb3` | Interactive input, fixed arrays, exact output fixtures और BigInt operations; pinned source examples | [Alpha.10 रिलीज़](/hi/releases/v0.0.6-alpha.10) |
| **[v0.0.6-alpha.9](/hi/releases/v0.0.6-alpha.9)** (13 नवंबर 2026) | `0814997dc43982eb707a9a1aee72aab3a7ac8b41` | सटीक signed BigInt गणना, explicit conversions, सीमित संसाधन और JSON-v2 test errors; tagged arithmetic और sequence examples | [BigInt पाठ](/hi/language/bigint-alpha9) |
| **[v0.0.6-alpha.8](/hi/releases/v0.0.6-alpha.8)** (12 नवंबर 2026) | `37253e7805c0ca594560700dd1deb3928458e60d` | नया declarative `scarp.project`, `init/run/verify`, `test` के साथ JSON/filter/stdin fixtures, `project info` और native `assert`/E0065; tagged calculator project सत्यापित | [Alpha.8 project](/hi/tutorials/calculator-alpha8) |

यह संख्या प्रत्येक release के **अलग सत्यापित examples** की है; पूरे language features की संख्या या हर पुराने program की compatibility का प्रमाण नहीं। [Alpha.1 → alpha.2 upgrade gate](/hi/reference/upgrade-readiness) में मूल 11 programs को alpha.2 पर दोबारा चलाया जाता है; इससे alpha.3 की सामान्य backward compatibility सिद्ध नहीं होती।

## मुख्य संदर्भ: v0.0.5-alpha.1 में उपलब्ध सुविधाएँ

यह table **केवल alpha.1 baseline** का है, नवीनतम alpha.6 की पूरी सूची नहीं:

| उपलब्ध सुविधा | Alpha.1 का प्रकाशित प्रमाण |
| --- | --- |
| `bind`, `var`, scopes, shadowing, mutation | [Variables](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/variables.md) |
| Checked `integer`, finite `float`, `string`, `boolean` | [Language reference](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/language.md) |
| `if`, `elif`, `else`, `while`, `repeat` | [Iteration tests](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/tests/loops.rs) |
| Typed `funcra`, defaults, contracts, purity, recursion | [Function tests](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/tests/functions.rs) |
| `print`, `println`, `write`, `eprint`, `ewrite` | [Output guide](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/output.md) |
| Numerical vectors, tiles और kernels | [Vector reference](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/vectors.md) |
| Local relative imports, public functions और scalar constants | [Modules](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/modules.md) |
| पुराने `run`, `check`, `tokens` और help/version commands | [Alpha.1 CLI archive](/hi/tooling/cli-alpha1) |
| Runtime budgets, automatic value retirement | [Budgets](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.1/docs/budgets.md) |

## प्रकाशित alpha.2 के सत्यापित उदाहरण

नीचे के **12 programs** प्रकाशित **[v0.0.5-alpha.2](https://github.com/scarp-lang/scarp/releases/tag/v0.0.5-alpha.2)** tag से हैं और अलग compiler conformance CI में चलते हैं।

| ठीक वही प्रकाशित source | इससे दिखाई गई सुविधा | ट्यूटोरियल |
| --- | --- | --- |
| [`bit_fields.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/bit_fields.srp) | Bit patterns, masks और shifts | [विवरण](/hi/releases/v0.0.5-alpha.2) |
| [`scalar_conversions.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/scalar_conversions.srp) | जाँचे हुए स्पष्ट numeric conversions | [विवरण](/hi/releases/v0.0.5-alpha.2) |
| [`typed_declarations.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/typed_declarations.srp) | सुस्पष्ट type वाले bindings | [विवरण](/hi/releases/v0.0.5-alpha.2) |
| [`unicode_text.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/unicode_text.srp) | Unicode लंबाई और text queries | [विवरण](/hi/releases/v0.0.5-alpha.2) |
| [`numerical_kernels.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/numerical_kernels.srp) | सांख्यिकी तथा activation functions | [विवरण](/hi/releases/v0.0.5-alpha.2) |
| [`integer_collections.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/integer_collections.srp) | अपरिवर्तनीय integer collections | [विवरण](/hi/tutorials/alpha2-collections-and-learning) |
| [`score_selection.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/score_selection.srp) | स्थिर score selection | [विवरण](/hi/tutorials/alpha2-collections-and-learning) |
| [`vector_probabilities.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/vector_probabilities.srp) | Vector probabilities | [विवरण](/hi/tutorials/alpha2-collections-and-learning) |
| [`classification_training.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/classification_training.srp) | प्रोग्राम में लिखी loss gradient | [विवरण](/hi/tutorials/alpha2-collections-and-learning) |
| [`constant_expressions.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/constant_expressions.srp) | सीमित compile-time module constants | [विवरण](/hi/tutorials/alpha2-module-constants-and-inspection) |
| [`module_inspection.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/module_inspection.srp) | Static module inspection | [विवरण](/hi/tutorials/alpha2-module-constants-and-inspection) |
| [`inspection_json.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.2/examples/inspection_json.srp) | Schema version वाला module JSON | [विवरण](/hi/tutorials/alpha2-module-constants-and-inspection) |

Module-based examples के लिए `modules/` में अतिरिक्त प्रकाशित files भी चाहिए। लिंक वाले पूरे tutorials देखें। एक example किसी विशेष व्यवहार का प्रमाण है, पूरी सामान्य collections या ML framework का नहीं।

## प्रकाशित alpha.3 के सत्यापित उदाहरण

ये **4 programs** **[v0.0.5-alpha.3](https://github.com/scarp-lang/scarp/releases/tag/v0.0.5-alpha.3)** से लिए गए हैं और अलग CI में चलाए जाते हैं।

| ठीक वही प्रकाशित source | इससे दिखाई गई सुविधा | ट्यूटोरियल |
| --- | --- | --- |
| [`text_construction.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.3/examples/text_construction.srp) | Unicode text बनाना और दोहराना | [विवरण](/hi/releases/v0.0.5-alpha.3) |
| [`float_refinement.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.3/examples/float_refinement.srp) | Finite-float का चरणबद्ध refinement | [विवरण](/hi/releases/v0.0.5-alpha.3) |
| [`collection_module.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.3/examples/collection_module.srp) | Imported module से typed integer return | [विवरण](/hi/releases/v0.0.5-alpha.3) |
| [`coefficient_fit.srp`](https://github.com/scarp-lang/scarp/blob/v0.0.5-alpha.3/examples/coefficient_fit.srp) | स्पष्ट coefficient fitting (स्वचालित differentiation नहीं) | [विवरण](/hi/releases/v0.0.5-alpha.3) |

Alpha.3 में **Scarp-first CLI** के `exec`, static-only `verify`, `inspect tokens`, `inspect ast`, `inspect modules`, `guide`, `version` और offline `diagnose --json` उपलब्ध हैं। पुराने `run`, `check`, `tokens`, `modules` compatibility के लिए बचे हैं। **`verify` सामान्य runtime statements नहीं चलाता; पुराना `check` कुछ runtime paths चला सकता है।** AST inspection केवल parser output है, स्थिर JSON नहीं। [वर्तमान CLI guide](/hi/tooling/cli) देखें।

## प्रकाशित alpha.4 की सत्यापित project सुविधाएँ

अब `scarp create DIRECTORY` नया offline project बनाता है, `scarp verify DIRECTORY` manifest और entrypoint की **static जाँच** करता है, तथा `scarp launch DIRECTORY` वास्तविक interpreter से entry चलाता है। Tagged compiler source commit `79141329176f5dce51457e90a6652902f6432135` है। [Alpha.4 quickstart](/hi/guide/quickstart-alpha4) और [release guide](/hi/releases/v0.0.5-alpha.4) में generated `Scarp.project`, `src/main.srp` और सही stdout मौजूद हैं। अलग compiler CI project बनाना, existing folder अस्वीकार करना, static verify, launch, गलत manifest और runtime error जाँचती है। **यह native compilation या package management नहीं है।**

## प्रकाशित alpha.5 में सत्यापित नई सुविधाएँ

**Project module inspection:** `scarp inspect modules --json DIRECTORY` तथा पुराना `scarp modules --json DIRECTORY` स्पष्ट Scarp.project entrypoint को static रूप से inspect कर **schema-version-1 JSON** देते हैं। सामान्य program statements नहीं चलते। यह published **alpha.5 में नया** है; पुराने alpha.4 में केवल file inspection उपलब्ध था। [alpha.5 CLI](/hi/tooling/cli-alpha5) और [release evidence](/hi/releases/v0.0.5-alpha.5) देखें।

**Rust embedding हेतु सीमित C11 emitter:** `scarp::c_backend::emit_c` और `emit_program` experimental freestanding C11 source लौटाते हैं; Scarp CLI से native executable नहीं बनाते। इसका समर्थन integers, booleans और सीमित scalar loops तक है। Unsupported forms पर `E0049` आता है। [C11 API सीमाएँ](/hi/reference/c11-backend-alpha5) पढ़ें।

Compiler के प्रकाशित `native_scalar_repeat.srp` तथा exact stdout को docs में रखा गया है और अलग tagged-compiler CI में चलाया जाता है। **इंटरप्रेटर और C emitter की क्षमताएँ समान नहीं हैं।**

## नवीनतम alpha.5 में भी अनुपलब्ध सुविधाएँ

नीचे की क्षमताएँ प्रकाशित alpha.4 compiler में **अभी उपलब्ध नहीं** हैं; development branches या proposals अलग हो सकते हैं:

- `.srp` से native executable बनाना, `scarp build` या `scarp compile` commands।
- Package manager/registry, पूरी general-purpose standard library, workspace discovery और arbitrary application arguments का forwarding।
- User-defined classes, structs, traits, general generics तथा closures।
- Arbitrary tensors या general heterogeneous collections। लेकिन alpha.2 से सीमित `integers` collection **उपलब्ध है**।
- Network imports, wildcard imports, module re-exports और arbitrary runtime globals।
- Self-hosted compiler, स्थिर भाषा specification और हर prerelease के बीच compatibility guarantee।

**Release सीमा:** Tag बनने के बाद compiler `main` में जोड़ी गई सुविधा अगली प्रकाशित release और उसके परीक्षण तक **development-only** है। केवल proposal या open PR देखकर shipped नहीं मानें।

## इस reference का रखरखाव

नई सुविधा के लिए **release tag, source commit, runnable example/test तथा version-specific guide** आवश्यक हैं। English/Hindi दोनों tables को TypeScript checker pinned release manifests से मिलाता है। CI वास्तविक tagged compilers भी चलाती है। [परीक्षण नीति](/hi/reference/evidence) और [official compiler releases](https://github.com/scarp-lang/scarp/releases) देखें।
