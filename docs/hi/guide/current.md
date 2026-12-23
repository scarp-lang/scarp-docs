# वर्तमान Scarp compiler से शुरुआत करें

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

नए उपयोगकर्ताओं को सलाह है कि package चुनने से पहले दस्तावेज़ों में जाँचे गए **[v0.0.7-alpha.5](/hi/releases/v0.0.7-alpha.5)** की compatibility पढ़ें। नया सार्वजनिक compiler prerelease **[v0.0.8-alpha.5](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.5)** अभी प्रयोगात्मक है। इसके platform packages और उनसे मेल खाने वाली SHA-256 फ़ाइलें उसी आधिकारिक रिलीज़ से लें। नीचे के version-pinned उदाहरण जाँचे गए guide baseline के लिए हैं; वे नए compiler की compatibility का प्रमाण नहीं हैं।

## चरण 1: सही पैकेज इंस्टॉल करें

Package और उससे मेल खाने वाली checksum फ़ाइल सत्यापित release page से लें। नीचे के website shortcuts उसकी अपनी जाँची गई snapshot दिखाते हैं; guide के उदाहरण चलाने से पहले version देख लें।

- [Windows x64 नवीनतम](https://scarp-lang.github.io/downloads/windows/latest)
- [Linux x64 नवीनतम](https://scarp-lang.github.io/downloads/linux/latest)
- [macOS Apple Silicon नवीनतम](https://scarp-lang.github.io/downloads/macos/latest)

[इंस्टॉलेशन और SHA-256 जाँच](/hi/guide/install-latest) पढ़ें। नए archive की जाँच में किसी पुराने release का checksum इस्तेमाल न करें।

## चरण 2: डाउनलोड किए compiler का version जाँचें

Extracted binary folder से अपने सिस्टम के अनुसार चलाएँ:

~~~powershell
.\scarp.exe version
~~~

~~~sh
./scarp version
~~~

दिखाया गया version archive के असली version से मिलाएँ। मशीन में कई Scarp binaries हों तो `PATH` के अनुमान के बजाय extracted executable को सीधे चलाएँ।

## चरण 3: v0.0.7-alpha.5 में प्रमाणित project चलाएँ

**प्रकाशित v0.0.7-alpha.5** में बिना filename `scarp exec` केवल **वर्तमान directory** जाँचता है। `scarp.project` अथवा पुराना `Scarp.project` manifest मिलने पर उसे validate करके घोषित entrypoint चुनता है। Manifest न हो तो `src/main.srp`, फिर `main.srp` खोजता है। गलत manifest पर fallback नहीं होता।

~~~sh
scarp exec
scarp exec main.srp
scarp verify src/main.srp
~~~

किसी खास source file के लिए `scarp exec path/to/file.srp` इस्तेमाल करें। यह interpreted program चलाता है; native executable नहीं बनाता। नए projects `scarp.project` बनाते हैं; पुराना `Scarp.project` पढ़ा जा सकता है। [वर्तमान release guide](/hi/guide/alpha7-first) देखें।

### Static verification या runtime check चुनें

<!-- scarp-example: verify-check-exec -->

`verify` statements चलाए बिना source और imports की जाँच करता है। `check` चुने हुए execution path को बिना print किए चलाता है; गणना और execution की सीमाएँ फिर भी लागू होती हैं। `exec` प्रोग्राम चलाकर उसका output देता है। प्रकाशित alpha.5 compiler में `check` के दौरान चलने वाला `read_line` stdin से नहीं पढ़ता। ऐसे प्रोग्राम की static जाँच के लिए `verify` और terminal input के लिए `exec --interactive` चलाएँ (या `exec` में stdin redirect करें)।

इस प्रोग्राम को `runtime.srp` नाम से सहेजें:

~~~scarp
print("before");
bind divisor = 0;
print(8 / divisor);
~~~

~~~sh
scarp verify --diagnostic-format=json -- runtime.srp
scarp check --diagnostic-format=json -- runtime.srp
scarp exec --diagnostic-format=json -- runtime.srp
~~~

Commands अलग-अलग चलाएँ। `verify` बिना print या division चलाए सफल होता है। `check` और `exec` दोनों शून्य से भाग देने की त्रुटि (`E0008`) stderr पर दिखाते हैं। इस गैर-interactive उदाहरण में त्रुटि से पहले लिखा गया print भी stdout तक नहीं पहुँचता।

Static त्रुटि देखने के लिए यह प्रोग्राम `types.srp` नाम से सहेजें:

~~~scarp
bind label = "नमस्ते"; bind amount: integer = "eight";
~~~

~~~sh
scarp verify --diagnostic-format=json -- types.srp
~~~

अब `verify` भी `E0015` देता है: integer binding में string `"eight"` नहीं रख सकते। अपने औज़ार में stderr से JSON diagnostic पढ़ें और अंग्रेज़ी संदेश के बजाय `code` देखें। Schema 1 में `primary.span` UTF-8 bytes की अर्ध-खुली range है, यानी अंत शामिल नहीं है। `line` और `column` की गिनती 1 से शुरू होती है। Column Unicode scalar values गिनता है, bytes या स्क्रीन के खाने नहीं। ऊपर की एक-पंक्ति वाली मिसाल में गलत string byte offset 58 पर, लेकिन column 47 पर शुरू होती है। Diagnostic का filename source चलाने के तरीके पर निर्भर है।

## चरण 4: वर्तमान सुविधाओं को समझें

वर्तमान release में generic functions, contextual inference, string operators और bounded native aggregate locals उपलब्ध हैं; पुराने interpreter सुधार भी बने हुए हैं।

[वर्तमान compiler reference](/hi/reference/current) में इस रिलीज़ के exact decimal, tuple operations, entrypoint चुनाव और Lifetime व्यवहार का सार है। [Release notes](/hi/releases/v0.0.7-alpha.5) में प्रकाशित source और checksums उपलब्ध हैं।

[Systems programming और Rust embedding](/hi/guide/alpha7-first) में array concatenation, integer reductions और native ABI की सीमाएँ पढ़ें।

[वर्तमान type system guide](/hi/guide/current-types) में scalar, composite और nominal types के उदाहरण पढ़ें।

Object-only system programming के लिए [प्रयोगात्मक native-object पाठ](/hi/guide/native-object) पढ़ें।

**दस्तावेज़ नीति:** नए इंस्टॉलेशन में केवल नवीनतम प्रकाशित compiler सुझाया जाएगा। पुराने संस्करणों के पृष्ठ active navigation, search और sitemap से हटा दिए गए हैं। पुराने source और conformance tests Git repository में केवल पुनः परीक्षण के प्रमाण के लिए सुरक्षित हैं।

[Generic functions और strings](/hi/guide/v007-alpha3-generics-strings) तथा [Native aggregate locals](/hi/guide/native-aggregate-locals) के नए पाठ पढ़ें।

[Alpha.5 tensors, gradients और native-exe पाठ](/hi/guide/tensors-and-native-alpha5) पढ़ें।

Keyword, exact phrase और section filter खोजने के लिए [वर्तमान हिन्दी search guide](/hi/guide/search-and-navigation) पढ़ें।

## अलग से जाँची हुई अभ्यास-पुस्तिका

[व्यावहारिक अभ्यास-पुस्तिका](../tutorials/practical-workbook.md) के 75 छोटे प्रोग्राम आधिकारिक Windows x64 v0.0.8-alpha.6 रिलीज़ पर जाँचे गए हैं। इसका वर्ज़न अलग से तय है; इस पेज के समीक्षित उदाहरण अपने कंपाइलर वर्ज़न पर ही आधारित हैं।
