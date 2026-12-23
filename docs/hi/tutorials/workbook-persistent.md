# पर्सिस्टेंट लिस्ट और मैप

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

कलेक्शन अपडेट को लौटाए गए स्नैपशॉट की तरह लें और गायब कुंजी को संग्रहित शून्य से अलग रखें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. टाइप वाली खाली लिस्ट में जोड़ें

फ़ाइल का नाम: workbook-persistent-append.srp

### पूरा प्रोग्राम

~~~scarp
bind empty: list<string> = [list: <string>];
bind first = list_push(empty, "intake");
bind second = list_push(first, "review");
print(list_len(empty), list_len(first), list_len(second));
print(second[0], second[1]);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-persistent-append.srp
scarp exec workbook-persistent-append.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
0 1 2
intake review
~~~

### ऐसा क्यों होता है

खाली लिटरल तत्व का टाइप बताता है; हर append नई लंबाई का नया स्नैपशॉट बनाता है।

### एक बदलाव करके देखें

first बढ़ाने की जगह empty में दोबारा जोड़कर अलग स्नैपशॉट बनाएँ।

## 2. लिस्ट का पहला आइटम हटाएँ

फ़ाइल का नाम: workbook-persistent-queue.srp

### पूरा प्रोग्राम

~~~scarp
bind queue = [list: "red", "green", "blue"];
bind waiting = list_remove(queue, 0);
print(queue[0], list_len(queue));
print(waiting[0], list_len(waiting));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-persistent-queue.srp
scarp exec workbook-persistent-queue.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
red 3
green 2
~~~

### ऐसा क्यों होता है

हटाने पर आगे के इंडेक्स लौटाई गई लिस्ट में खिसकते हैं, मूल लिस्ट में नहीं।

### एक बदलाव करके देखें

इंडेक्स दो हटाएँ। नया पहला आइटम अभी भी red होना चाहिए।

## 3. गायब मान को संग्रहित शून्य से अलग करें

फ़ाइल का नाम: workbook-persistent-zero.srp

### पूरा प्रोग्राम

~~~scarp
bind counts = [map: "open": 0, "done": 4];
print(map_contains(counts, "open"), map_get_or(counts, "open", 0));
print(map_contains(counts, "paused"), map_get_or(counts, "paused", 0));
print(map_len(counts));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-persistent-zero.srp
scarp exec workbook-persistent-zero.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
true 0
false 0
2
~~~

### ऐसा क्यों होता है

एक जैसा संख्यात्मक फ़ॉलबैक अनुपस्थिति नहीं बता सकता। फ़र्क ज़रूरी हो तो कुंजी मौजूद है या नहीं, यह जाँचें।

### एक बदलाव करके देखें

फ़ॉलबैक -1 करें। केवल गायब कुंजी के लिए -1 आना चाहिए।

## 4. मैप में एंट्री जोड़ें और बदलें

फ़ाइल का नाम: workbook-persistent-roster.srp

### पूरा प्रोग्राम

~~~scarp
bind original = [map: "north": 4];
bind replacement = map_set(original, "north", 5);
bind expanded = map_set(replacement, "south", 6);
print(map_len(original), map_len(replacement), map_len(expanded));
print(map_get_or(original, "north", -1), map_get_or(expanded, "north", -1));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-persistent-roster.srp
scarp exec workbook-persistent-roster.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
1 1 2
4 5
~~~

### ऐसा क्यों होता है

मौजूदा कुंजी बदलने से मान बदलता है, आकार नहीं; नई कुंजी लौटाए गए मैप का आकार बढ़ाती है।

### एक बदलाव करके देखें

south को सीधे original में जोड़ें। तब north का मान 4 रहेगा।

## 5. मैपों की सामग्री से तुलना करें

फ़ाइल का नाम: workbook-persistent-canonical.srp

### पूरा प्रोग्राम

~~~scarp
bind west_first = [map: "west": 2, "east": 9];
bind east_first = [map: "east": 9, "west": 2];
bind changed = map_set(east_first, "west", 3);
print(west_first == east_first);
print(west_first == changed);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-persistent-canonical.srp
scarp exec workbook-persistent-canonical.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
true
false
~~~

### ऐसा क्यों होता है

लिटरल का क्रम समान सामग्री वाले मैप को असमान नहीं बनाता। मान बदलने पर फ़र्क पड़ता है।

### एक बदलाव करके देखें

अंत में बदलने वाला मान 2 करें और दूसरी तुलना का अनुमान लगाएँ।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
