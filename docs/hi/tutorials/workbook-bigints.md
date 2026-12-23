# बिना छिपे संकुचन के BigInt गणना

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

बड़े दशमलव पूर्णांक सटीक रखें; कन्वर्ज़न और ऋणात्मक भाग को स्पष्ट रूप से जाँचें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. लंबी दशमलव सीमा पर कैरी देखें

फ़ाइल का नाम: workbook-bigints-carry.srp

### पूरा प्रोग्राम

~~~scarp
bind limit = bigint("99999999999999999999");
bind one = bigint_from_integer(1);
bind next_value = limit + one;
print(limit);
print(next_value);
print(next_value > limit);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bigints-carry.srp
scarp exec workbook-bigints-carry.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
99999999999999999999
100000000000000000000
true
~~~

### ऐसा क्यों होता है

उद्धरण में दशमलव को BigInt की तरह पढ़ा जाता है; एक BigInt जोड़ते समय स्थिर-चौड़ाई पूर्णांक गणना नहीं होती।

### एक बदलाव करके देखें

एक फिर घटाएँ और सीधे limit से तुलना करें।

## 2. बड़ा कुल गुणा करें और गुणक वापस पाएँ

फ़ाइल का नाम: workbook-bigints-invoice-exact.srp

### पूरा प्रोग्राम

~~~scarp
bind amount = bigint("100000000000000000000");
bind periods = bigint_from_integer(3);
bind total = amount * periods;
print(total);
print(total / amount);
print(total % amount);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bigints-invoice-exact.srp
scarp exec workbook-bigints-invoice-exact.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
300000000000000000000
3
0
~~~

### ऐसा क्यों होता है

यहाँ गुणा सटीक रहता है। ज्ञात गुणक से भाग करने पर अवधियों की गिनती वापस आती है और शेष शून्य होता है।

### एक बदलाव करके देखें

भाग से पहले एक BigInt इकाई जोड़ें। भागफल और शेष की तुलना करें।

## 3. चिह्न वाले भाग और शेष को समझें

फ़ाइल का नाम: workbook-bigints-signed.srp

### पूरा प्रोग्राम

~~~scarp
bind total = bigint("-23");
bind group = bigint_from_integer(5);
bind whole = total / group;
bind extra = total % group;
print(whole, extra);
print(whole * group + extra);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bigints-signed.srp
scarp exec workbook-bigints-signed.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
-4 -3
-23
~~~

### ऐसा क्यों होता है

इस ऋणात्मक भाज्य में भागफल शून्य की ओर कटता है और शेष का चिह्न भाज्य जैसा है।

### एक बदलाव करके देखें

total को 23 करें और दोनों चिह्नों व वापस बने मूल मान की तुलना करें।

## 4. स्पष्ट रूप से छोटे BigInt को संकुचित करें

फ़ाइल का नाम: workbook-bigints-convert.srp

### पूरा प्रोग्राम

~~~scarp
bind count = bigint("120");
bind normal = bigint_to_integer(count);
bind doubled = normal * 2;
bind checked = bigint_from_integer(doubled);
print(normal, doubled);
print(checked == count + count);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bigints-convert.srp
scarp exec workbook-bigints-convert.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
120 240
true
~~~

### ऐसा क्यों होता है

स्थिर-चौड़ाई गणना में बदलाव स्पष्ट है। यह उदाहरण सीमा के भीतर का कन्वर्ज़न दिखाता है, किसी भी बड़े मान का नहीं।

### एक बदलाव करके देखें

मनचाहे बड़े मानों को इस कन्वर्ज़न पर निर्भर होने के बजाय BigInt में रखें।

## 5. परम दूरी की तुलना करें

फ़ाइल का नाम: workbook-bigints-magnitude.srp

### पूरा प्रोग्राम

~~~scarp
bind credit = bigint("900000000000000000000");
bind debit = bigint("-900000000000000000001");
print(credit + debit);
print(bigint_abs(debit));
print(bigint_abs(debit) > credit);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bigints-magnitude.srp
scarp exec workbook-bigints-magnitude.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
-1
900000000000000000001
true
~~~

### ऐसा क्यों होता है

चिह्न वाला बैलेंस और परम मान अलग सवालों के उत्तर देते हैं। दोनों मान बड़े होने पर भी घाटा छोटा है।

### एक बदलाव करके देखें

debit का आखिरी अंक शून्य करें और बैलेंस व तुलना का अनुमान लगाएँ।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
