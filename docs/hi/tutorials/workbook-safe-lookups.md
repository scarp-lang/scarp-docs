# सुरक्षित लुकअप और वैधता की सीमाएँ

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

वैकल्पिक डेटा के लिए फ़ॉलबैक चुनें और जो नियम हमेशा सही होने चाहिए, उनकी assert से जाँच करें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. फ़ॉलबैक से वैकल्पिक स्लॉट पढ़ें

फ़ाइल का नाम: workbook-safe-lookups-fallback.srp

### पूरा प्रोग्राम

~~~scarp
bind bins = [array: 10, 20];
print(array_get_or(bins, 0, -1));
print(array_get_or(bins, 2, -1));
print(array_get_or(bins, -1, -1));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-safe-lookups-fallback.srp
scarp exec workbook-safe-lookups-fallback.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
10
-1
-1
~~~

### ऐसा क्यों होता है

इस उदाहरण में फ़ॉलबैक अमान्य इंडेक्स दिखाता है; वह चुपचाप किसी दूसरे स्लॉट से नहीं पढ़ता।

### एक बदलाव करके देखें

फ़ॉलबैक शून्य करें और देखें कि केवल अमान्य परिणाम बदलते हैं।

## 2. खाली मैप का टाइप अनुमान से न लें

फ़ाइल का नाम: workbook-safe-lookups-empty-map.srp

### पूरा प्रोग्राम

~~~scarp
bind empty: map<string, integer> = [map: <string, integer>];
bind initial = map_set(empty, "copies", 3);
print(map_len(empty), map_len(initial));
print(map_get_or(empty, "copies", -1));
print(map_get_or(initial, "copies", -1));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-safe-lookups-empty-map.srp
scarp exec workbook-safe-lookups-empty-map.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
0 1
-1
3
~~~

### ऐसा क्यों होता है

लिटरल में कुंजी और मान दोनों के टाइप हैं, इसलिए शुरुआती एंट्री न होने पर भी जोड़ने की टाइप-जाँच होती है।

### एक बदलाव करके देखें

copies का पहला मान शून्य रखें। गायब लुकअप फिर भी -1 क्यों बताता है?

## 3. सफल सीमा नियम की जाँच करें

फ़ाइल का नाम: workbook-safe-lookups-range-assert.srp

### पूरा प्रोग्राम

~~~scarp
bind capacity = 32;
bind occupied = 18;
bind free = capacity - occupied;
assert(occupied >= 0);
assert(free >= 0, "capacity exceeded");
print("free", free);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-safe-lookups-range-assert.srp
scarp exec workbook-safe-lookups-range-assert.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
free 14
~~~

### ऐसा क्यों होता है

assert उन शर्तों को बताता है जो रन के लिए अनिवार्य हैं। सफल assert अलग पंक्ति नहीं प्रिंट करता।

### एक बदलाव करके देखें

occupied को 33 करें और बताएं कि आखिरी print क्यों नहीं चलेगा।

## 4. स्नैपशॉट अपडेट के बाद संरक्षण जाँचें

फ़ाइल का नाम: workbook-safe-lookups-invariant.srp

### पूरा प्रोग्राम

~~~scarp
bind before = [array: 2, 4, 6];
bind after = array_set(before, 1, 9);
assert(array_len(before) == array_len(after));
assert(before[0] == after[0]);
assert(before[2] == after[2]);
print("changed", before[1], after[1]);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-safe-lookups-invariant.srp
scarp exec workbook-safe-lookups-invariant.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
changed 4 9
~~~

### ऐसा क्यों होता है

जाँचें बताती हैं कि कौन-से गुण सुरक्षित हैं, दोनों स्नैपशॉट को समान बताए बिना।

### एक बदलाव करके देखें

बदलने वाला इंडेक्स शून्य करें। संरक्षण की कौन-सी assert अब विफल होती है?

## 5. हटाने के पहले और बाद में कुंजियाँ निकालें

फ़ाइल का नाम: workbook-safe-lookups-keys.srp

### पूरा प्रोग्राम

~~~scarp
bind original = [map: false: "disabled", true: "enabled"];
bind before = map_keys(original);
bind trimmed = map_remove(original, false);
print(before[0], before[1]);
print(map_keys(trimmed)[0]);
print(map_len(original), map_len(trimmed));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-safe-lookups-keys.srp
scarp exec workbook-safe-lookups-keys.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
false true
true
2 1
~~~

### ऐसा क्यों होता है

निकाली गई कुंजियाँ पुराने स्नैपशॉट की हैं। कुंजी हटाने पर नए मैप से अलग सूची निकलती है।

### एक बदलाव करके देखें

true हटाएँ और देखें नई कुंजी सूची किस मान से शुरू होती है।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
