# Scarp v0.0.8-alpha.2 में बड़े nominal types की त्रुटि समझें

<!-- scarp-cli-release: v0.0.8-alpha.2 -->
<!-- scarp-current-source: 65dd873ef80347ca31b29b2e0e7b3d798337a568 -->

Record या variant का नाम छोटा दिखता है, पर उसका वास्तविक type layout बड़ा
हो सकता है। प्रकाशित [v0.0.8-alpha.2](/hi/releases/v0.0.8-alpha.2) में किसी
ज्ञात nominal layout के विस्तार से annotation की जटिलता सीमा पार होने पर
**E0047** मिलता है। Compiler इसे अज्ञात record या variant नहीं बताता।

## बिना array बनाए सीमा जाँचें

यह कोड `within.srp` में सहेजें:

~~~scarp
variant Payload { Full(array<integer, 31>) }
funcra accept(input: array<variant Payload, 1985>) -> integer { return 0; }
print("validated");
~~~

~~~sh
scarp verify --diagnostic-format=json -- within.srp
scarp exec within.srp
~~~

`verify` सफल होता है लेकिन कुछ नहीं छापता। फ़ाइल चलाने पर `validated`
दिखता है। फ़ंक्शन को यहाँ बुलाया नहीं गया है, इसलिए उसके signature में
लिखा array बनाया भी नहीं जाता।

अब `oversized.srp` सहेजें:

~~~scarp
// कसौटी
variant Payload { Full(array<integer, 31>) }
bind value: array<variant Payload, 1986> = 0;
~~~

~~~sh
scarp verify --diagnostic-format=json -- oversized.srp
~~~

जाँच असफल होती है और stderr पर **E0047** लिखती है; stdout खाली रहता है।
यहाँ primary span पूरे `array<variant Payload, 1986>` को दिखाता है।
Schema-1 में byte range `[76, 104)` है और Unicode scalar के अनुसार
तीसरी पंक्ति में कॉलम 13 से 41 तक (अंत शामिल नहीं) है। फ़ाइल का path
कमांड पर निर्भर है। किसी फ़ंक्शन parameter के type में यही त्रुटि हो,
तो primary span उसके नाम को दिखाता है। यहाँ initializer से यह त्रुटि
नहीं आती: उसकी type जाँच होने से पहले annotation का विस्तार विफल होता है।

## नाम नहीं, type की जटिलता घटाएँ

इस layout में variant, उसका अंदरूनी array और array के तत्व कुल 33 type
nodes लेते हैं। बाहरी array एक और node जोड़ता है। इसलिए
`1 + 1985 × 33 = 65506` तो 65,536 nodes की सीमा में है, पर
`1 + 1986 × 33 = 65539` नहीं। यह उस tagged compiler की static सीमा है,
runtime memory का अनुमान नहीं और भविष्य की गारंटी भी नहीं। Fixed array
छोटा करें, nesting घटाएँ या अलग-अलग छोटे values रखें। फिर से `verify`
चलाएँ; initializer का कोई अलग type दोष हो तो वह अपनी त्रुटि देगा।

यदि nominal परिभाषा सच में गायब है, तो compiler अज्ञात नाम की
त्रुटि देता है (जैसे अज्ञात variant के लिए **E0074**), E0047 नहीं।
[Type system guide](/hi/guide/current-types) और
[tagged compiler regression](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/tests/nominal_annotation_complexity.rs)
देखें।
