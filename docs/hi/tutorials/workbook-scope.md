# ब्लॉक के आर-पार स्कोप और स्थिति

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

छिपे हुए नाम, बदलाव, हर चरण के मान और लंबे समय की स्थिति को चलने वाले ट्रेस में अलग करें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. बाहरी नाम बदले बिना अंदरूनी नाम पढ़ें

फ़ाइल का नाम: workbook-scope-shadow.srp

### पूरा प्रोग्राम

~~~scarp
bind label = "outer";
{
    bind label = "inner";
    print(label);
}
print(label);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-scope-shadow.srp
scarp exec workbook-scope-shadow.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
inner
outer
~~~

### ऐसा क्यों होता है

अंदर की घोषणा ब्रेस के भीतर ही बाहरी बाइंडिंग को छिपाती है।

### एक बदलाव करके देखें

अंदर वाले नाम को बदलें और देखें किन print एक्सप्रेशन को बदलना पड़ता है।

## 2. ब्लॉक के अंदर बाहरी बदलती स्थिति अपडेट करें

फ़ाइल का नाम: workbook-scope-outer-update.srp

### पूरा प्रोग्राम

~~~scarp
var score = 4;
if score > 0 {
    bind change = 3;
    score += change;
    print("inside", score);
}
print("outside", score);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-scope-outer-update.srp
scarp exec workbook-scope-outer-update.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
inside 7
outside 7
~~~

### ऐसा क्यों होता है

मौजूदा बाहरी नाम को असाइन करना अंदर की घोषणा नहीं है। उसका असर ब्लॉक के बाद भी रहता है।

### एक बदलाव करके देखें

शर्त score > 5 करें और देखें कौन-सी पंक्ति गायब होती है।

## 3. हर चरण की स्थानीय गणना रखें

फ़ाइल का नाम: workbook-scope-turn-local.srp

### पूरा प्रोग्राम

~~~scarp
var total = 0;
repeat 4 as index {
    bind fee = index + 2;
    total += fee;
    print(index, fee);
}
print("combined", total);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-scope-turn-local.srp
scarp exec workbook-scope-turn-local.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
0 2
1 3
2 4
3 5
combined 14
~~~

### ऐसा क्यों होता है

शुल्क एक चरण का है; केवल संचायक को अगले चरण तक बने रहना है।

### एक बदलाव करके देखें

गिनती दो करें और छोटा ट्रेस व कुल पहले निकालें।

## 4. सहेजे मान और बदलते स्लॉट की तुलना करें

फ़ाइल का नाम: workbook-scope-before-after.srp

### पूरा प्रोग्राम

~~~scarp
var current = 17;
bind snapshot = current;
current += 2;
{
    bind delta = 5;
    current -= delta;
}
print(snapshot);
print(current);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-scope-before-after.srp
scarp exec workbook-scope-before-after.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
17
14
~~~

### ऐसा क्यों होता है

पूर्णांक पहले लेने पर उसी समय का मान दर्ज होता है। बाद के कथन केवल current बदलते हैं।

### एक बदलाव करके देखें

snapshot को वृद्धि के बाद लें और दोनों आउटपुट का अनुमान लगाएँ।

## 5. अलग स्कोप में एक ही नाम उपयोग करें

फ़ाइल का नाम: workbook-scope-arity.srp

### पूरा प्रोग्राम

~~~scarp
bind unit = "pieces";
{
    bind amount = 4;
    print(amount, unit);
}
{
    bind amount = 8;
    print(amount, unit);
}
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-scope-arity.srp
scarp exec workbook-scope-arity.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
4 pieces
8 pieces
~~~

### ऐसा क्यों होता है

दोनों amount अलग-अलग ब्लॉक के स्थानीय नाम हैं; दोनों बाहरी स्थिर unit पढ़ सकते हैं।

### एक बदलाव करके देखें

केवल दूसरे amount का नाम बदलें, पहला ब्लॉक वैसा ही रखें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
