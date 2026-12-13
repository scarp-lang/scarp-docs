# नवीनतम प्रकाशित Scarp इंस्टॉल करें

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

**आधिकारिक डाउनलोड:** [scarp-lang.github.io/downloads](https://scarp-lang.github.io/downloads/)।

29 नवंबर 2026 तक नवीनतम सत्यापित प्रकाशित compiler **[Scarp v0.0.7-alpha.5](/hi/releases/v0.0.7-alpha.5)** है। यह experimental interpreter prerelease है। भविष्य के नए प्रकाशित संस्करणों के लिए पुराने इंस्टॉलेशन पेज नहीं, आधिकारिक Downloads वेबसाइट इस्तेमाल करें।

## अपना सिस्टम चुनें

| ऑपरेटिंग सिस्टम | हमेशा नवीनतम डाउनलोड लिंक | उपलब्ध architecture |
| --- | --- | --- |
| Windows | [Windows के लिए नवीनतम Scarp](https://scarp-lang.github.io/downloads/windows/latest) | x64 / MSVC |
| Linux | [Linux के लिए नवीनतम Scarp](https://scarp-lang.github.io/downloads/linux/latest) | x64 / GNU (glibc) |
| macOS | [macOS के लिए नवीनतम Scarp](https://scarp-lang.github.io/downloads/macos/latest) | ARM64 / Apple Silicon |

ये स्थायी लिंक प्रकाशित releases, जिनमें prereleases भी शामिल हैं, में नवीनतम पैकेज खोजते हैं। इनके लिए JavaScript आवश्यक है। Windows ARM64, Linux ARM64 और Intel macOS के लिए binary उपलब्ध होने का दावा नहीं किया गया है।

## चलाने से पहले SHA-256 जाँचें

[आधिकारिक Downloads](https://scarp-lang.github.io/downloads/) पर archive का वास्तविक version जाँचें। Extract या execute करने से पहले **उसी version** की प्रकाशित SHA-256 value से मिलाएँ। नए संस्करण के लिए पुराने v0.0.7-alpha.5 checksum का उपयोग न करें।

Download folder में अपने OS का command चलाएँ और असली archive filename लिखें। Extract करने से पहले उसी फ़ाइल और version के आधिकारिक SHA-256 से मिलाएँ।

~~~powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\your-scarp-archive.zip'
~~~

~~~sh
# Linux
sha256sum -- './your-scarp-archive.tar.gz'
# macOS
shasum -a 256 './your-scarp-archive.tar.gz'
~~~

| सत्यापित v0.0.7-alpha.5 archive | SHA-256 |
| --- | --- |
| Windows x64 `scarp-0.0.7-alpha.5-x86_64-pc-windows-msvc.zip` | `082c2081e5db146627f31b6fa00c772f59ab4110afc3904fa8947a6739d3816b` |
| Linux x64 `scarp-0.0.7-alpha.5-x86_64-unknown-linux-gnu.tar.gz` | `7132863023b7eeb9ac4d8a519e9d7a7f749bd09bfd1b2b3241859d9b6595e6d4` |
| macOS ARM64 `scarp-0.0.7-alpha.5-aarch64-apple-darwin.tar.gz` | `d9f59f97eb4f14b514644b5e2fae3889e327c826e075037c21ede0f8cee5c019` |

ये hash **सिर्फ** [प्रकाशित v0.0.7-alpha.5 archives](https://github.com/scarp-lang/scarp/releases/tag/v0.0.7-alpha.5) के लिए हैं। Hash सही होना experimental software के production-ready होने की गारंटी नहीं है। Mismatch होने पर **आगे न बढ़ें**।

## डाउनलोड किया interpreter जाँचें

सत्यापित archive को अपने folder में extract करें और उसी के executable को चलाएँ, `PATH` के किसी पुराने binary को नहीं:

~~~powershell
.\scarp.exe version
~~~

~~~sh
./scarp version
~~~

Output में version डाउनलोड किए archive से मिलना चाहिए। v0.0.7-alpha.5 में `scarp exec` valid project manifest, फिर `src/main.srp`, और उसके बाद `main.srp` को प्राथमिकता से चुनता है। खराब manifest त्रुटि देता है। सही project directory में, जब executable उपलब्ध हो:

~~~sh
scarp exec
~~~

[वर्तमान संदर्भ](/hi/reference/current) और [वर्तमान release guide](/hi/guide/alpha7-first) में वर्तमान व्यवहार और सीमाएँ देखें।

> पुराने release पेज अपने मूल compiler के परीक्षण सुरक्षित रखने के लिए हैं; वे नई binary इंस्टॉल करने की सलाह नहीं हैं।
