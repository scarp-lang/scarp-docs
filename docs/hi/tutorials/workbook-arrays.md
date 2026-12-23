# स्थिर ऐरे और स्नैपशॉट अपडेट

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

स्थिर ऐरे को स्नैपशॉट की तरह इस्तेमाल करें; इंडेक्स, जोड़ और अलग स्नैपशॉट जाँचें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. स्थिर ऐरे के दोनों सिरे पढ़ें

फ़ाइल का नाम: workbook-arrays-addressing.srp

### पूरा प्रोग्राम

~~~scarp
bind samples = [array: 6, 9, 12, 15];
bind last = array_len(samples) - 1;
print("length", array_len(samples));
print("first and last", samples[0], samples[last]);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-arrays-addressing.srp
scarp exec workbook-arrays-addressing.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
length 4
first and last 6 15
~~~

### ऐसा क्यों होता है

चार तत्वों वाले ऐरे के इंडेक्स शून्य से तीन हैं; उसकी लंबाई मान्य इंडेक्स नहीं।

### एक बदलाव करके देखें

एक तत्व जोड़ें और देखें कि last तय इंडेक्स की जगह लंबाई के साथ बदलता है।

## 2. पुराना और बदला स्नैपशॉट रखें

फ़ाइल का नाम: workbook-arrays-replace.srp

### पूरा प्रोग्राम

~~~scarp
bind baseline = [array: 10, 20, 30];
bind adjusted = array_set(baseline, 0, 15);
bind next = array_set(adjusted, 2, 40);
print("old", baseline[0], baseline[2]);
print("once", adjusted[0], adjusted[2]);
print("twice", next[0], next[2]);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-arrays-replace.srp
scarp exec workbook-arrays-replace.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
old 10 30
once 15 30
twice 15 40
~~~

### ऐसा क्यों होता है

हर अपडेट नया ऐरे मान लौटाता है। पहले की बाइंडिंग पर इन-प्लेस बदलाव नहीं पहुँचता।

### एक बदलाव करके देखें

next को baseline से बनाएँ। देखें पहले का कौन-सा बदलाव नहीं रहता।

## 3. क्रमबद्ध खेप जोड़ें

फ़ाइल का नाम: workbook-arrays-concat.srp

### पूरा प्रोग्राम

~~~scarp
bind morning = [array: 4, 7];
bind evening = [array: 9, 11, 13];
bind full = array_concat(morning, evening);
print("size", array_len(full));
print(full[1], full[2], full[4]);
print(array_len(morning), array_len(evening));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-arrays-concat.srp
scarp exec workbook-arrays-concat.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
size 5
7 9 13
2 3
~~~

### ऐसा क्यों होता है

जोड़ने पर बाएँ से दाएँ क्रम रहता है और दोनों इनपुट की लंबाई नहीं बदलती।

### एक बदलाव करके देखें

इनपुट का क्रम बदलें और नई जोड़ सीमा पर आने वाला मान जाँचें।

## 4. नेस्टेड ऐरे का खास सेल पढ़ें

फ़ाइल का नाम: workbook-arrays-row-column.srp

### पूरा प्रोग्राम

~~~scarp
bind grid = [array: [array: 2, 3], [array: 5, 7]];
bind row = 1;
bind column = 0;
print("cell", grid[row][column]);
print("row width", array_len(grid[row]));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-arrays-row-column.srp
scarp exec workbook-arrays-row-column.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
cell 5
row width 2
~~~

### ऐसा क्यों होता है

पहला इंडेक्स पूरी पंक्ति चुनता है; दूसरा उसी पंक्ति का तत्व चुनता है।

### एक बदलाव करके देखें

पंक्ति और कॉलम बदलें। सेल 5 से 3 होना चाहिए।

## 5. स्पष्ट शुरुआती मान से अधिकतम खोजें

फ़ाइल का नाम: workbook-arrays-scan.srp

### पूरा प्रोग्राम

~~~scarp
bind values = [array: -8, -2, -11, -4];
var best = values[0];
repeat array_len(values) as index {
    if values[index] > best {
        best = values[index];
    }
}
print("maximum", best);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-arrays-scan.srp
scarp exec workbook-arrays-scan.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
maximum -2
~~~

### ऐसा क्यों होता है

शुरुआत वास्तविक तत्व से करें; केवल ऋणात्मक डेटा में माना हुआ शून्य सभी मानों से बड़ा निकलेगा।

### एक बदलाव करके देखें

शुरुआती मान शून्य करके देखें और गलत परिणाम का कारण समझाएँ।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
