# वर्तमान Scarp compiler से शुरुआत करें

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

नए उपयोगकर्ताओं को **नवीनतम प्रकाशित Scarp prerelease** [आधिकारिक Downloads](https://scarp-lang.github.io/downloads/) से लेना चाहिए। 29 नवंबर 2026 तक सत्यापित प्रकाशित संस्करण **[v0.0.7-alpha.5](/hi/releases/v0.0.7-alpha.5)** है। यह Rust-आधारित **experimental interpreter** है, स्थिर भाषा specification या सामान्य native compiler नहीं।

## चरण 1: सही पैकेज इंस्टॉल करें

अपने सिस्टम का **स्थायी latest-version** लिंक इस्तेमाल करें। ये लिंक पुराने compiler के बजाय नए प्रकाशित version तक पहुँचाते हैं।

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

### एक कॉल में अनुबंध किस क्रम में चलते हैं?

<!-- scarp-example: runtime-contracts -->

यह उदाहरण प्रकाशित v0.0.7-alpha.5 और [v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1) दोनों पर जाँचा गया है। इसे `reservation.srp` में सहेजें और `scarp exec reservation.srp` चलाएँ।

~~~scarp
funcra reserve(start: integer, count: integer = 3, end: integer = start + count) -> integer
    needs count >= 0;
    needs end >= start;
    ensures result <= end;
{
    print("body", start, count, end);
    return start + count;
}
print(reserve(10));
print(reserve(end: 18, start: 10, count: 2));
~~~

पहली कॉल में `count` का डिफ़ॉल्ट 3 है। उसके बाद `end` का डिफ़ॉल्ट पहले से तय `start` और `count` पढ़ता है। दूसरी कॉल तीनों मान नाम से देती है, इसलिए कोई डिफ़ॉल्ट नहीं चलता, भले ही कॉल में `end` पहले लिखा है। आउटपुट:

~~~text
body 10 3 13
13
body 10 2 18
12
~~~

अनुबंध की विफलता देखने के लिए अंत की दोनों `print` पंक्तियों को हटाकर नीचे की किसी एक कॉल का परिणाम `print` करें:

| कॉल | प्रोग्राम चलने पर क्या विफल होगा |
| --- | --- |
| `reserve(start: 10, count: -1, end: 9)` | दोनों `needs` शर्तें गलत हैं। फ़ंक्शन शुरू होने से पहले पहली शर्त `needs count >= 0;` पर त्रुटि मिलेगी। |
| `reserve(start: 10, count: 4, end: 13)` | दोनों `needs` शर्तें सही हैं। फ़ंक्शन 14 निकालता है, लेकिन कॉलर को परिणाम मिलने से पहले `ensures result <= end;` विफल होती है। |

दोनों उदाहरण `scarp verify reservation.srp` में सफल होते हैं, क्योंकि यह कमांड सोर्स की जाँच करता है, उसे चलाता नहीं। `scarp exec --diagnostic-format=json reservation.srp` चलाने पर E0026 की मुख्य location विफल शर्त पर और related location कॉल पर होती है। सामान्य buffered execution में दोनों विफलताओं पर stdout खाली रहता है। सिर्फ़ `body` न दिखने से यह तय नहीं होता कि फ़ंक्शन चला था या नहीं। Interactive execution में explicit flush अलग व्यवहार है; इस उदाहरण में उसका उपयोग नहीं है।

डिफ़ॉल्ट का मूल्यांकन किसी भी `needs` से पहले विफल हो सकता है। न्यूनतम signed 64-bit integer को `start`, और `-1` को `count` देने पर अगर `end` नहीं दिया है, तो डिफ़ॉल्ट `start + count` में overflow (E0007) होगा। अनुबंध arguments या defaults में पहले ही किए गए गणित को नहीं रोक सकता।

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

## इंडेक्स और भाग के लिए short-circuit शर्तें

<!-- scarp-example: short-circuit-guards -->

सुरक्षा की जाँच `and` या `or` के **बाएँ** रखें। `and` का बायाँ भाग `true` हो तभी Scarp दायाँ भाग चलाता है। `or` का बायाँ भाग `false` हो तभी वह दायाँ भाग चलाता है। नीचे `and` वेक्टर को पढ़ने से पहले जाँचता है कि इंडेक्स शून्य से कम या लंबाई के बराबर अथवा उससे अधिक न हो। भाजक शून्य होने पर `or` भाग नहीं देता, क्योंकि इस उदाहरण में शून्य भाजक का मामला `true` माना गया है।

इसे `guards.srp` के नाम से सहेजें और `scarp exec guards.srp` चलाएँ:

~~~scarp
pure funcra has_positive(index: integer) -> boolean {
    bind values = [5.0, 0.0, 9.0];
    return (0 <= index and index < 3) and values[index] > 0.0;
}

pure funcra skip_ratio(divisor: integer) -> boolean {
    return divisor == 0 or 8 / divisor >= 4;
}

print(has_positive(-1));
print(has_positive(1));
print(has_positive(2));
print(has_positive(3));
print(skip_ratio(0));
print(skip_ratio(2));
print(skip_ratio(4));
~~~

~~~text
false
false
true
false
true
true
false
~~~

अगर जाँच से पहले वेक्टर पढ़ते हैं, तो जाँच सुरक्षा नहीं देती। नीचे का अलग प्रोग्राम `scarp verify` में सफल होता है, पर चलाने पर दाएँ भाग तक पहुँचने से पहले इंडेक्स 3 पढ़ते समय `E0033` देता है:

~~~scarp
bind values = [5.0, 0.0, 9.0];
bind index = 3;
print(values[index] > 0.0 and index < 3);
~~~

Short-circuit चलाते समय दायाँ भाग छोड़ सकता है, पर प्रकार की जाँच नहीं छोड़ता। इस अलग प्रोग्राम पर `scarp verify` में `E0015` आता है: केवल छोड़ दिए जाने से integer का प्रकार Boolean नहीं हो जाता।

~~~scarp
print(false and 7);
~~~
