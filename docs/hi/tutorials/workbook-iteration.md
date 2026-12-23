# स्पष्ट स्थिति के साथ दोहराव

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

हर बदलाव का हिसाब रखें; निश्चित गिनती और हर चरण में जाँची जाने वाली शर्त में फ़र्क करें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. चुने हुए repeat इंडेक्स जोड़ें

फ़ाइल का नाम: workbook-iteration-even-total.srp

### पूरा प्रोग्राम

~~~scarp
var total = 0;
repeat 8 as index {
    if index % 2 == 0 {
        total += index;
    }
}
print("even total", total);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-iteration-even-total.srp
scarp exec workbook-iteration-even-total.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
even total 12
~~~

### ऐसा क्यों होता है

आठ चरणों के इंडेक्स 0 से 7 हैं; चुने हुए मान 0, 2, 4 और 6 हैं।

### एक बदलाव करके देखें

गिनती 9 करें। केवल 8 नया पद जुड़ेगा।

## 2. सिर्फ़ पूरी खेप निकालें

फ़ाइल का नाम: workbook-iteration-batch.srp

### पूरा प्रोग्राम

~~~scarp
var remaining = 29;
var batches = 0;
while remaining >= 6 {
    remaining -= 6;
    batches += 1;
}
print("batches", batches);
print("remaining", remaining);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-iteration-batch.srp
scarp exec workbook-iteration-batch.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
batches 4
remaining 5
~~~

### ऐसा क्यों होता है

हर सफल चरण छह इकाइयाँ घटाता है। शर्त अधूरी खेप निकालने से पहले रोकती है।

### एक बदलाव करके देखें

पाँच इकाइयों से शुरू करें: कोई खेप नहीं निकलेगी और पाँचों बचेंगी।

## 3. पहला मेल मिलते ही रुकें

फ़ाइल का नाम: workbook-iteration-search.srp

### पूरा प्रोग्राम

~~~scarp
var found = 0;
repeat 12 as index {
    if index > 4 {
        if index % 3 == 0 {
            found = index;
            break;
        }
    }
}
print("match", found);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-iteration-search.srp
scarp exec workbook-iteration-search.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
match 6
~~~

### ऐसा क्यों होता है

लूप से निकलने से पहले पहला उपयुक्त इंडेक्स दर्ज होता है। यह सभी मेलों की गिनती नहीं।

### एक बदलाव करके देखें

निचली सीमा 8 करें। बताया गया मेल 9 होना चाहिए।

## 4. चरण छोड़ने से पहले प्रगति अपडेट करें

फ़ाइल का नाम: workbook-iteration-progress.srp

### पूरा प्रोग्राम

~~~scarp
var cursor = 0;
var total = 0;
while cursor < 7 {
    cursor += 1;
    if cursor == 4 {
        continue;
    }
    total += cursor;
}
print("sum without four", total);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-iteration-progress.srp
scarp exec workbook-iteration-progress.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
sum without four 24
~~~

### ऐसा क्यों होता है

continue से पहले कर्सर आगे बढ़ता है, इसलिए वह शाखा कर्सर को हमेशा चार पर नहीं रोकती।

### एक बदलाव करके देखें

चार की जगह सात छोड़ें। योग 21 हो जाना चाहिए।

## 5. नेस्टेड लूप से जोड़े गिनें

फ़ाइल का नाम: workbook-iteration-grid.srp

### पूरा प्रोग्राम

~~~scarp
var count = 0;
repeat 3 as row {
    repeat 4 as column {
        if row < column {
            count += 1;
        }
    }
}
print("pairs", count);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-iteration-grid.srp
scarp exec workbook-iteration-grid.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
pairs 6
~~~

### ऐसा क्यों होता है

तीनों पंक्तियाँ क्रमशः तीन, दो और एक उपयुक्त कॉलम देती हैं।

### एक बदलाव करके देखें

तुलना row <= column करें और चलाने से पहले अपेक्षित गिनती निकालें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
