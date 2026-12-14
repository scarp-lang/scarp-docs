# Scarp परियोजना में योगदान

Scarp का compiler और documentation अलग repositories में हैं:

- [scarp-lang/scarp](https://github.com/scarp-lang/scarp) — Rust interpreter, tests, releases और language features।
- [scarp-lang/scarp-docs](https://github.com/scarp-lang/scarp-docs) — यह MIT-licensed, Scarp के अपने TypeScript renderer पर चलने वाली आधिकारिक दस्तावेज़ वेबसाइट।

## दस्तावेज़ में बदलाव

पढ़ने में कठिन वाक्य, broken link, Hindi अनुवाद की गलती या पुरानी जानकारी मिलने पर [docs issue](https://github.com/scarp-lang/scarp-docs/issues) बनाएँ। योगदान से पहले repository की [CONTRIBUTING.md](https://github.com/scarp-lang/scarp-docs/blob/main/CONTRIBUTING.md) पढ़ें।

~~~sh
git clone https://github.com/scarp-lang/scarp-docs.git
cd scarp-docs
npm install
npm run docs:dev
npm run check:docs
npm run docs:build
~~~

## वर्तमान compiler की दस्तावेज़ नीति

नए content के लिए [वर्तमान compiler reference](/hi/reference/current) तथा [नवीनतम इंस्टॉलेशन](/hi/guide/install-latest) देखें। पुराने compiler releases को नए download के रूप में न सुझाएँ। सत्यापित प्रकाशित version `data/compiler-latest-release.json` में लिखा है। Unreleased branch को published feature न बताएँ। पुराने संदर्भ पृष्ठ केवल Git में reproducible tests के लिए सुरक्षित हैं और current search/navigation से हटाए गए हैं। वेबसाइट अब Scarp के स्वयं के TypeScript renderer से बनती है, VitePress से नहीं।

## Compiler में योगदान

Compiler के bug और language implementation के PR [compiler repo](https://github.com/scarp-lang/scarp) में दें। Document लिख देने से नया syntax अपने-आप implement नहीं हो जाता। नया feature तभी “प्रकाशित” कहलाएगा जब official tag/tests में मौजूद हो।

अप्रकाशित compiler सुविधा और उसकी जाँच की स्थिति के लिए [Native variable address development preview](/hi/project/native-variable-address-preview) देखें।

## अनुवाद के नियम

अंग्रेज़ी source file का संबंधित Hindi page `docs/hi/` में उसी relative path पर रखें। Keywords (`bind`, `var`, `funcra`), CLI options, filename, और runnable examples को अनुवाद में न बदलें। तकनीकी अर्थ और सही version status बनाए रखें। [आधिकारिक चैनल](/hi/community/social) देखें।

## लाइसेंस

Scarp docs **MIT**, जबकि compiler source **Apache-2.0** लाइसेंस के अंतर्गत है।

## अंग्रेज़ी संदर्भ के अपरिवर्तित कोड उदाहरण

नीचे दिए गए code snippets मूल अंग्रेज़ी संदर्भ से लिए गए हैं। Keywords, source strings और output expectations जानबूझकर अनुवादित नहीं किए गए हैं।

~~~sh
git clone https://github.com/scarp-lang/scarp-docs.git
cd scarp-docs
npm install
npm run docs:dev
npm run check:docs
npm run docs:build
~~~
