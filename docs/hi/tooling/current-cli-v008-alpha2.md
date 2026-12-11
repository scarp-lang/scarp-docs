# प्रकाशित Scarp v0.0.8-alpha.2 के project commands

<!-- scarp-cli-release: v0.0.8-alpha.2 -->
<!-- scarp-current-source: 65dd873ef80347ca31b29b2e0e7b3d798337a568 -->

ये commands [प्रकाशित alpha.2 compiler](/hi/releases/v0.0.8-alpha.2) के लिए
हैं। पहले `scarp version` देखें और `demo` नाम की नई directory चुनें।
यह interpreter का project workflow है, सामान्य native compilation नहीं।

## प्रोजेक्ट बनाएँ, उसकी जानकारी देखें और चलाएँ

~~~sh
scarp init demo
scarp project info --json demo
scarp verify demo
scarp exec demo
~~~

नए प्रोजेक्ट का manifest छोटे अक्षरों में `scarp.project` है और entrypoint
`src/main.srp` है। `project info --json` schema version 1, manifest का
`v2` format और चुनी हुई entry दिखाता है। `verify` static जाँच है; सफल
होने पर कुछ नहीं छपता। `exec demo` entrypoint चलाकर `Hello from Scarp!`
छापता है। एक source फ़ाइल चलाने के लिए उसका path `exec` को दें। बिना path
का `exec` वर्तमान directory से शुरू होता है। [Project discovery की सूची](/hi/guide/install-latest)
में उसका क्रम देखें।

## कोड चलाए बिना उसकी संरचना देखें

~~~sh
scarp inspect modules --json demo
scarp inspect symbols --json demo/src/main.srp
scarp inspect references --json demo/src/main.srp
scarp inspect ast demo/src/main.srp
scarp diagnose --json
~~~

Module report import graph बताती है। Symbols और references की JSON reports
के प्रकार अलग हैं (`scarp.symbols` और `scarp.references`)। दोनों source
span के लिए UTF-8 bytes और कॉलम के लिए Unicode scalars का उपयोग करती हैं।
`inspect ast` विकास के लिए syntax tree दिखाता है, स्थिर JSON interface
नहीं है। `diagnose --json` प्रोजेक्ट को चलाने के बजाय स्थापित compiler
और उसके host की जानकारी देता है। अलग मशीनों पर path और host values अलग
हो सकते हैं।

## जाँचें कि चलाने के लिए कोई test है

नए प्रोजेक्ट में कोई `.srp` test तैयार नहीं मिलता।
`demo/tests/arithmetic.srp` बनाएँ:

~~~scarp
assert(2 + 3 == 5);
~~~

~~~sh
scarp test --list demo
scarp test --require-tests demo
scarp test --json demo
scarp test --json=v2 demo
~~~

List command assertion चलाए बिना मिले हुए tests दिखाता है।
`--require-tests` खाली test directory को सफल दिखाने के बजाय असफल होता है।
दोनों JSON commands वही test चलाती हैं लेकिन उनके schema versions 1 और 2
अलग हैं। Report पढ़ने से पहले `schema_version` देखें। यहाँ दोनों एक मिला
और एक सफल test बताती हैं। भविष्य में commands का व्यवहार बदल सकता है;
`main` से अनुमान लगाने के बजाय [सटीक release source](https://github.com/scarp-lang/scarp/tree/65dd873ef80347ca31b29b2e0e7b3d798337a568)
और [वर्तमान गाइड](/hi/guide/current) देखें।
