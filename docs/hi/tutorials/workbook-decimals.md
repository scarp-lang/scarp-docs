# सटीक दशमलव गणना और राउंडिंग

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

सटीक दशमलव मानों को फ़ॉर्मैटिंग से अलग रखें और स्पष्ट सीमा पर राउंडिंग नीति चुनें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. दशमलव के दसवें हिस्से सटीक जोड़ें

फ़ाइल का नाम: workbook-decimals-three-tenths.srp

### पूरा प्रोग्राम

~~~scarp
bind first = decimal("0.1");
bind second = decimal("0.2");
bind total = first + second;
print(total);
print(total == decimal("0.3"));
print(decimal_format(total, 2, "half_even"));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-decimals-three-tenths.srp
scarp exec workbook-decimals-three-tenths.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
0.3
true
0.30
~~~

### ऐसा क्यों होता है

मान 0.3 के बराबर है; दो स्थानों की फ़ॉर्मैटिंग संग्रहित मान बदले बिना एक शून्य दिखाती है।

### एक बदलाव करके देखें

उसी मान को तीन स्थानों पर प्रिंट करें। सिर्फ़ उसका प्रदर्शन बदलना चाहिए।

## 2. हाफ-ईवन बराबरी की तुलना करें

फ़ाइल का नाम: workbook-decimals-half-even.srp

### पूरा प्रोग्राम

~~~scarp
bind first = decimal("2.345");
bind second = decimal("2.355");
print(decimal_format(first, 2, "half_even"));
print(decimal_format(second, 2, "half_even"));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-decimals-half-even.srp
scarp exec workbook-decimals-half-even.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
2.34
2.36
~~~

### ऐसा क्यों होता है

सटीक बराबरी पर हाफ-ईवन अंतिम रखने वाला अंक सम चुनता है, हमेशा ऊपर का मान नहीं।

### एक बदलाव करके देखें

2.365 आज़माएँ। इस नीति में परिणाम 2.36 आता है।

## 3. अनंत दशमलव वाले भाग को सोच-समझकर राउंड करें

फ़ाइल का नाम: workbook-decimals-divide.srp

### पूरा प्रोग्राम

~~~scarp
bind whole = decimal("2");
bind shares = decimal("3");
print(decimal_div_rounded(whole, shares, 2, "half_even"));
print(decimal_div_rounded(whole, shares, 4, "half_even"));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-decimals-divide.srp
scarp exec workbook-decimals-divide.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
0.67
0.6667
~~~

### ऐसा क्यों होता है

वही स्केल चुनें जहाँ परिणाम इस्तेमाल होगा। दो और चार दशमलव स्थान अलग-अलग अनुमान हैं।

### एक बदलाव करके देखें

shares को 8 करें। दो स्थानों की बराबरी और चार स्थानों के सटीक मान की तुलना करें।

## 4. कर की गणना के बाद राशि फ़ॉर्मैट करें

फ़ाइल का नाम: workbook-decimals-percent.srp

### पूरा प्रोग्राम

~~~scarp
bind cost = decimal("12.75");
bind rate = decimal("0.08");
bind tax = cost * rate;
bind total = cost + tax;
print(decimal_format(tax, 2, "half_even"));
print(decimal_format(total, 2, "half_even"));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-decimals-percent.srp
scarp exec workbook-decimals-percent.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
1.02
13.77
~~~

### ऐसा क्यों होता है

कर की गणना दशमलव दर से होती है। दोनों रिपोर्टिंग बिंदुओं पर समान प्रदर्शन स्केल रखा जा सकता है।

### एक बदलाव करके देखें

cost को 12.70 करें और फ़ॉर्मैटिंग से पहले कर की गणना अलग से करें।

## 5. दशमलव लिखावट से अलग संख्यात्मक तुलना करें

फ़ाइल का नाम: workbook-decimals-order.srp

### पूरा प्रोग्राम

~~~scarp
bind left = decimal("1.20");
bind right = decimal("1.2");
bind lower = decimal("1.19");
print(left == right);
print(left > lower);
print(decimal_format(left - lower, 2, "half_even"));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-decimals-order.srp
scarp exec workbook-decimals-order.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
true
true
0.01
~~~

### ऐसा क्यों होता है

इनपुट के अंत का शून्य संख्यात्मक रूप से समान दशमलव मानों को असमान नहीं बनाता।

### एक बदलाव करके देखें

lower की जगह 1.21 रखें और चिह्न सहित अंतर देखें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
