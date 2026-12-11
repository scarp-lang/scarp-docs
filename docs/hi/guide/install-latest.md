# नवीनतम प्रकाशित Scarp इंस्टॉल करें

<!-- scarp-cli-release: v0.0.8-alpha.2 -->

**आधिकारिक डाउनलोड:** [scarp-lang.github.io/downloads](https://scarp-lang.github.io/downloads/)।

10 दिसंबर 2026 तक नवीनतम सत्यापित प्रकाशित compiler **[Scarp v0.0.8-alpha.2](/hi/releases/v0.0.8-alpha.2)** है। यह experimental interpreter prerelease है। भविष्य के नए प्रकाशित संस्करणों के लिए पुराने इंस्टॉलेशन पेज नहीं, आधिकारिक Downloads वेबसाइट इस्तेमाल करें।

## अपना सिस्टम चुनें

| ऑपरेटिंग सिस्टम | हमेशा नवीनतम डाउनलोड लिंक | उपलब्ध architecture |
| --- | --- | --- |
| Windows | [Windows के लिए नवीनतम Scarp](https://scarp-lang.github.io/downloads/windows/latest) | x64 / MSVC |
| Linux | [Linux के लिए नवीनतम Scarp](https://scarp-lang.github.io/downloads/linux/latest) | x64 / GNU (glibc) |
| macOS | [macOS के लिए नवीनतम Scarp](https://scarp-lang.github.io/downloads/macos/latest) | ARM64 / Apple Silicon |

ये स्थायी लिंक प्रकाशित releases, जिनमें prereleases भी शामिल हैं, में नवीनतम पैकेज खोजते हैं। इनके लिए JavaScript आवश्यक है। Windows ARM64, Linux ARM64 और Intel macOS के लिए binary उपलब्ध होने का दावा नहीं किया गया है।

## चलाने से पहले SHA-256 जाँचें

[आधिकारिक Downloads](https://scarp-lang.github.io/downloads/) पर archive का वास्तविक version जाँचें। Extract या execute करने से पहले **उसी version** की प्रकाशित SHA-256 value से मिलाएँ। नए संस्करण के लिए पुराने v0.0.8-alpha.2 checksum का उपयोग न करें।

| सत्यापित v0.0.8-alpha.2 archive | SHA-256 |
| --- | --- |
| Windows x64 `scarp-0.0.8-alpha.2-x86_64-pc-windows-msvc.zip` | `3e464b80a48d366b22104d13e562be3300fd6712299c83f73d6cb88332031cb2` |
| Linux x64 `scarp-0.0.8-alpha.2-x86_64-unknown-linux-gnu.tar.gz` | `0eb7f04b2589792e0cf10490b0d01f2286599f6e0099d647b5fc0b4943c23d71` |
| macOS ARM64 `scarp-0.0.8-alpha.2-aarch64-apple-darwin.tar.gz` | `d5103d317ca5d9ebb96a7bb569d2365e33066e267d683b008cb506521460d806` |

ये hash **सिर्फ** [प्रकाशित v0.0.8-alpha.2 archives](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.2) के लिए हैं। Hash सही होना experimental software के production-ready होने की गारंटी नहीं है। Mismatch होने पर **आगे न बढ़ें**।

JavaScript के बिना [alpha.2 के सटीक archive और checksum links](/hi/releases/v0.0.8-alpha.2) खोलें; permanent download redirect पर निर्भर न रहें।

## डाउनलोड किया interpreter जाँचें

सत्यापित archive को अपने folder में extract करें और उसी के executable को चलाएँ, `PATH` के किसी पुराने binary को नहीं:

~~~powershell
.\scarp.exe version
~~~

~~~sh
./scarp version
~~~

Output में version डाउनलोड किए archive से मिलना चाहिए। v0.0.8-alpha.2 में `scarp exec` valid project manifest, फिर `src/main.srp`, और उसके बाद `main.srp` को प्राथमिकता से चुनता है। खराब manifest त्रुटि देता है। सही project directory में, जब executable उपलब्ध हो:

~~~sh
scarp exec
~~~

[वर्तमान संदर्भ](/hi/reference/current) और [वर्तमान release guide](/hi/guide/alpha7-first) में वर्तमान व्यवहार और सीमाएँ देखें।

## `scarp exec` गलत फ़ाइल चलाए या प्रोजेक्ट की त्रुटि दे

यह जाँच प्रकाशित **v0.0.8-alpha.2** के Linux x64 archive पर दोहराई गई है।
पहले `scarp --version` से संस्करण देखें। फिर उस फ़ोल्डर में कमांड चलाएँ
जिसका प्रोजेक्ट या मुख्य फ़ाइल आप इस्तेमाल करना चाहते हैं।

| मौजूदा फ़ोल्डर में क्या है? | बिना path वाला `scarp exec` क्या करता है? |
| --- | --- |
| पढ़ने योग्य और सही `scarp.project` | उसमें लिखी entry चलाता है, भले ही `src/main.srp` मौजूद हो। |
| `scarp.project` नहीं है, लेकिन सही `Scarp.project` है | पुराने नाम की फ़ाइल पढ़ता है और उसकी सामग्री से manifest का format पहचानता है। |
| दोनों manifest नहीं हैं | पहले `src/main.srp` चलाता है, वह न मिले तो `main.srp`। ऊपर वाले फ़ोल्डर में नहीं खोजता। |
| manifest गलत है या उसमें लिखी entry नहीं मिलती | त्रुटि बताता है। दूसरी फ़ाइल अपने-आप नहीं चलाता। |

अगर छोटे अक्षरों वाली manifest फ़ाइल नहीं खुलती, तो नाम बदलने या फ़ाइल
हटाने से पहले त्रुटि का कारण पढ़ें। पुराने नाम की तलाश तभी होती है जब
पहला नाम मिलता ही नहीं। पहली फ़ाइल मौजूद है और उसमें त्रुटि है, तो दूसरा
नाम उसकी जगह नहीं लेता। कुछ फ़ाइल सिस्टम पर बड़े और छोटे अक्षरों वाले
दोनों नाम एक ही फ़ाइल को दिखाते हैं।

- सिर्फ़ एक source फ़ाइल चलाने के लिए `scarp exec src/main.srp` लिखें।
  इससे प्रोजेक्ट के manifest की जाँच नहीं होती।
- मौजूदा फ़ोल्डर को प्रोजेक्ट की तरह चलाने के लिए `scarp exec .` लिखें।
  बिना path वाले `scarp exec` से अलग, इसमें सही manifest ज़रूरी है।
- source statements चलाए बिना जाँचने के लिए manifest वाले प्रोजेक्ट में
  `scarp verify .`, या उस एक फ़ाइल के लिए `scarp verify src/main.srp` चलाएँ।
- JSON में त्रुटि के लिए `scarp exec --diagnostic-format=json` चलाएँ।
  JSON stderr पर आता है। manifest त्रुटि में `code` null हो सकता है;
  सिर्फ़ E-code खोजने के बजाय संदेश और exit status देखें।

[alpha.2 के उसी compiler का CLI संदर्भ](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/docs/reference/cli.md)
और [प्रकाशित alpha.2 archives](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.2) देखें।

> पुराने release पेज अपने मूल compiler के परीक्षण सुरक्षित रखने के लिए हैं; वे नई binary इंस्टॉल करने की सलाह नहीं हैं।
