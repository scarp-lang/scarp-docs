# Scarp v0.0.8-alpha.2 में बहुत छोटे float की rounding

प्रकाशित [v0.0.8-alpha.2](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.2)
prerelease इस्तेमाल करें। इस उदाहरण को source commit
[`65dd873e`](https://github.com/scarp-lang/scarp/commit/65dd873ef80347ca31b29b2e0e7b3d798337a568)
से बने Linux x64 package पर checksum जाँचने के बाद चलाया गया है।
यह उदाहरण interpreter के लिए है, native code generation के लिए नहीं।

## पहले अनुमान लगाएँ कि क्या परिणाम आएगा

शून्य के पास binary64 में पास-पास के दो मानों के बीच की दूरी एक
**subnormal unit**, `u = 2⁻¹⁰⁷⁴`, होती है। Scarp में `5e-324`, `1e-323`
और `1.5e-323` literals क्रम से `u`, `2u` और `3u` बनते हैं। इकाइयों में
सोचने से छोटे अंकों को print करने के तरीके पर निर्भर हुए बिना परिणाम
समझ सकते हैं।

1. `[u, 2u]` का median बीच का मान `1.5u` है। दोनों संभावित परिणाम
   समान दूरी पर हैं; tie में सम इकाइयों वाला मान `2u` चुना जाता है।
2. तीन sorted तत्वों के लिए `quantile(v, 0.25)` की rank
   `(3 - 1) × 0.25 = 0.5` है। यह indices 0 और 1 के ठीक बीच है।
   इसलिए quantile 0.5 न होने पर भी इसी tie rule से `2u` मिलता है।
3. Coordinates `[0, 3/4]` और readings `[3u, 0]` के लिए trapezoid का
   ठीक क्षेत्रफल `(3/4) × (3u/2) = 9u/8` है, जो round होकर `u` देता है।
   औसत ऊँचाई को पहले `2u` करने से `1.5u` मिलता है, जो `2u` बनता है।
   उदाहरण total और cumulative area, दोनों में इस समय से पहले की rounding
   को पकड़ता है।

## उदाहरण चलाएँ

इसे `small-floats.srp` नाम से सहेजें। `scarp version` से पुष्टि करें कि
`scarp 0.0.8-alpha.2` दिखता है। फिर `scarp exec small-floats.srp` चलाएँ।

~~~scarp
bind readings = [5e-324, 1e-323, 1.5e-323];
print(median([readings[0], readings[1]]) == 1e-323);
print(quantile(readings, 0.25) == 1e-323);
bind x = [0.0, 0.75];
bind y = [1.5e-323, 0.0];
bind prefix = sample_cumulative_area(x, y);
print(sample_area(x, y) == 5e-324);
print(prefix[0] == 0.0, prefix[1] == 5e-324);
~~~

अपेक्षित stdout:

~~~text
true
true
true
true true
~~~

प्रकाशित v0.0.8-alpha.1 Linux x64 package में इसी file की पहली तीन
lines `false` और आखिरी line `true false` देती है। नए release में वही
source syntax इस्तेमाल करने पर परिणाम सुधरते हैं।

Cumulative vector का पहला मान शून्य है और आखिरी मान यहाँ के एकमात्र
interval का क्षेत्रफल है। ये उदाहरण दो midpoint ties और एक interval
की जाँच करते हैं। हर input या कई intervals के योग में exact arithmetic
की गारंटी नहीं देते।
[Order statistics](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/docs/order-statistics.md)
और [sampled calculus](https://github.com/scarp-lang/scarp/blob/65dd873ef80347ca31b29b2e0e7b3d798337a568/docs/sampled-calculus.md)
में नियम पढ़ें।
