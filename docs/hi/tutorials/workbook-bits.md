# मास्क और पैक किए पूर्णांक फ़ील्ड

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

छोटे पूर्णांक मास्क इस्तेमाल करें, हर फ़ील्ड का नाम दें और जाँचें कि एक फ़ील्ड बदलने से बाकी सुरक्षित हैं।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. दो अलग फ़्लैग जाँचें

फ़ाइल का नाम: workbook-bits-probe.srp

### पूरा प्रोग्राम

~~~scarp
bind ready = 0b0001;
bind paused = 0b0100;
bind state = 0b1001;
print((state & ready) != 0);
print((state & paused) != 0);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bits-probe.srp
scarp exec workbook-bits-probe.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
true
false
~~~

### ऐसा क्यों होता है

मास्क के बाद शून्य से अलग मान का अर्थ है कि चुने हुए बिटों में से कोई मौजूद था। दोनों मास्क में एक-एक बिट है।

### एक बदलाव करके देखें

state को 0b1100 करें और दोनों उत्तरों की तुलना करें।

## 2. सिर्फ़ चुने हुए फ़्लैग हटाएँ

फ़ाइल का नाम: workbook-bits-clear.srp

### पूरा प्रोग्राम

~~~scarp
bind original = 0b1110;
bind obsolete = 0b0100;
bind after = original & ~obsolete;
print(original);
print(after);
print((after & obsolete) == 0);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bits-clear.srp
scarp exec workbook-bits-clear.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
14
10
true
~~~

### ऐसा क्यों होता है

मास्क का पूरक बाकी स्थानों को रखने वाला मास्क बनाता है; मूल मान नहीं बदलता।

### एक बदलाव करके देखें

0b0010 से बिट 1 हटाएँ और नए मान का अनुमान लगाएँ।

## 3. फ़्लैग दो बार टॉगल करें

फ़ाइल का नाम: workbook-bits-toggle.srp

### पूरा प्रोग्राम

~~~scarp
bind baseline = 0b0101;
bind target = 0b0010;
bind changed = baseline ^ target;
bind restored = changed ^ target;
print(baseline, changed, restored);
print(baseline == restored);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bits-toggle.srp
scarp exec workbook-bits-toggle.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
5 7 5
true
~~~

### ऐसा क्यों होता है

XOR मास्क के सेट स्थान टॉगल करता है। वही मास्क फिर लगाने से पहला बदलाव उलट जाता है।

### एक बदलाव करके देखें

पहले से सेट बिट टॉगल करें। पहला टॉगल उसे साफ़ करना चाहिए।

## 4. दो चार-बिट फ़ील्ड पैक और डिकोड करें

फ़ाइल का नाम: workbook-bits-fields.srp

### पूरा प्रोग्राम

~~~scarp
bind family = 6;
bind item = 11;
bind packed = (family << 4) | item;
print("packed", packed);
print("family", packed >>> 4);
print("item", packed & 0x0F);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bits-fields.srp
scarp exec workbook-bits-fields.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
packed 107
family 6
item 11
~~~

### ऐसा क्यों होता है

लेआउट आइटम के लिए चार निचले बिट रखता है। इनपुट पहले से अपने फ़ील्ड की सीमा में होने चाहिए।

### एक बदलाव करके देखें

आइटम 15 आज़माएँ, फिर सोचें कि 16 इस अनुबंध का उल्लंघन क्यों है।

## 5. सभी माँगे गए बिट जाँचें

फ़ाइल का नाम: workbook-bits-cover.srp

### पूरा प्रोग्राम

~~~scarp
bind requested = 0b0101;
bind partial = 0b0001;
bind full = 0b1101;
print((partial & requested) != 0);
print((partial & requested) == requested);
print((full & requested) == requested);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-bits-cover.srp
scarp exec workbook-bits-cover.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
true
false
true
~~~

### ऐसा क्यों होता है

मल्टी-बिट मास्क के लिए गैर-शून्य मेल और सभी बिट शामिल होना अलग स्थितियाँ हैं।

### एक बदलाव करके देखें

requested को शून्य करें और सोचें कि तब सभी बिट शामिल होने का क्या अर्थ है।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
