# टेक्स्ट, यूनिकोड और सटीक आउटपुट

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

स्केलर स्थितियों का सोच-समझकर उपयोग करें और एस्केपिंग को शाब्दिक आउटपुट से अलग रखें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. स्केलर और UTF-8 बाइट गिनें

फ़ाइल का नाम: workbook-text-utf-count.srp

### पूरा प्रोग्राम

~~~scarp
bind value = "Aé🙂";
print("scalars", text_len(value));
print("bytes", text_bytes(value));
print("last code point", text_codepoint(value, 2));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-text-utf-count.srp
scarp exec workbook-text-utf-count.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
scalars 3
bytes 7
last code point 128578
~~~

### ऐसा क्यों होता है

Scarp तीन स्केलर मान और सात बाइट बताता है, इसलिए दोनों इकाइयाँ एक-दूसरे की जगह उपयोग न करें।

### एक बदलाव करके देखें

इमोजी की जगह ASCII अक्षर रखें। स्केलर तीन रहेंगे, बाइट चार हो जाएँगी।

## 2. यूनिकोड सबस्ट्रिंग का स्थान पाएँ

फ़ाइल का नाम: workbook-text-find-suffix.srp

### पूरा प्रोग्राम

~~~scarp
bind value = "mañana";
print("tilde n", text_find(value, "ñ"));
print("ending", text_find(value, "na"));
print("matches", text_starts_with(value, "ma"), text_ends_with(value, "na"));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-text-find-suffix.srp
scarp exec workbook-text-find-suffix.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
tilde n 2
ending 4
matches true true
~~~

### ऐसा क्यों होता है

स्थान शून्य से गिने गए स्केलर इंडेक्स हैं। पहले मल्टी-बाइट वर्ण के बावजूद अंतिम भाग चार से शुरू होता है।

### एक बदलाव करके देखें

पहला a खोजें; उसका स्थान एक है।

## 3. शाब्दिक या एस्केप किया विभाजक चुनें

फ़ाइल का नाम: workbook-text-escaped.srp

### पूरा प्रोग्राम

~~~scarp
bind line = "north\nsouth";
bind literal = r"north\nsouth";
print(line);
print(literal);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-text-escaped.srp
scarp exec workbook-text-escaped.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
north
south
north\nsouth
~~~

### ऐसा क्यों होता है

साधारण स्ट्रिंग एस्केप को समझती है; रॉ स्ट्रिंग बैकस्लैश और n को दिखने वाले वर्ण रखती है।

### एक बदलाव करके देखें

प्रिंट का क्रम बदलें और देखें कौन-सा मान अब भी दो वास्तविक पंक्तियाँ लेता है।

## 4. अतिरिक्त वर्ण डाले बिना हिस्से जोड़ें

फ़ाइल का नाम: workbook-text-combine.srp

### पूरा प्रोग्राम

~~~scarp
bind name = "west";
bind tag = "[" + name + "]";
bind ruler = "=" * 4;
print(tag);
write(ruler);
print(">");
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-text-combine.srp
scarp exec workbook-text-combine.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
[west]
====>
~~~

### ऐसा क्यों होता है

जोड़ने पर केवल इनपुट के वर्ण आते हैं। अलग write और print कॉल बीच में स्पेस नहीं डालते।

### एक बदलाव करके देखें

दोहराव शून्य करें और देखें कि उस पंक्ति में केवल अंतिम चिह्न बचता है।

## 5. लेबल की सटीक केस-संवेदी जाँच करें

फ़ाइल का नाम: workbook-text-fragment.srp

### पूरा प्रोग्राम

~~~scarp
bind key = "Station-West";
print(text_contains(key, "West"));
print(text_contains(key, "west"));
print(text_starts_with(key, "Station"));
print(text_ends_with(key, "-West"));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-text-fragment.srp
scarp exec workbook-text-fragment.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
true
false
true
true
~~~

### ऐसा क्यों होता है

ये जाँचें दिया गया शाब्दिक क्रम देखती हैं; अलग केस वाले अंश अलग स्ट्रिंग हैं।

### एक बदलाव करके देखें

कुंजी Station-North करें और पहचानें कि कौन-से परिणाम अब मेल नहीं खाते।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
