# वेكتور गणनाएँ जिन्हें जाँचा जा सके

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

छोटे फ़्लोटिंग-पॉइंट वेكتور लें, हर परिणाम हाथ से निकालें और वेكتور परिणाम को स्केलर सारांश से अलग करें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. माप-श्रृंखला का योग और औसत निकालें

फ़ाइल का नाम: workbook-vectors-totals.srp

### पूरा प्रोग्राम

~~~scarp
bind samples = [4.0, 8.0, 12.0, 16.0];
print("count", len(samples));
print("total", sum(samples));
print("mean", mean(samples));
print("first", samples[0]);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-vectors-totals.srp
scarp exec workbook-vectors-totals.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
count 4
total 40.0
mean 10.0
first 4.0
~~~

### ऐसा क्यों होता है

औसत योग को तत्वों की गिनती से भाग देता है। एक इंडेक्स पढ़ना पूरे वेكتور का सारांश नहीं।

### एक बदलाव करके देखें

हर माप दोगुना करें और गिनती बदले बिना योग व औसत का अनुमान लगाएँ।

## 2. मूल बदले बिना वेكتور स्केल करें

फ़ाइल का नाम: workbook-vectors-scale.srp

### पूरा प्रोग्राम

~~~scarp
bind original = [1.0, -2.0, 3.0];
bind amplified = scale(original, 3.0);
print(original);
print(amplified);
print(sum(amplified));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-vectors-scale.srp
scarp exec workbook-vectors-scale.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
[1.0, -2.0, 3.0]
[3.0, -6.0, 9.0]
6.0
~~~

### ऐसा क्यों होता है

scale हर तत्व गुणा करके वेكتور लौटाता है। धनात्मक गुणक पर ऋणात्मक तत्वों का चिह्न नहीं बदलता।

### एक बदलाव करके देखें

गुणक -1 करें और हर नए तत्व व योग का अनुमान लगाएँ।

## 3. dot से वज़न वाला योग बनाएँ

फ़ाइल का नाम: workbook-vectors-weighted.srp

### पूरा प्रोग्राम

~~~scarp
bind prices = [5.0, 12.0, 3.0];
bind quantities = [2.0, 1.0, 4.0];
bind weighted = dot(prices, quantities);
print("weighted", weighted);
print("left count", len(prices));
print("right count", len(quantities));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-vectors-weighted.srp
scarp exec workbook-vectors-weighted.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
weighted 34.0
left count 3
right count 3
~~~

### ऐसा क्यों होता है

dot समान स्थान वाले तत्व गुणा करके जोड़ता है: यहाँ 10, 12 और 12।

### एक बदलाव करके देखें

केवल आखिरी मात्रा पाँच करें। कुल तीन बढ़ना चाहिए।

## 4. स्थिति सुरक्षित रखते हुए माप सीमित करें

फ़ाइल का नाम: workbook-vectors-clip.srp

### पूरा प्रोग्राम

~~~scarp
bind values = [-5.0, 0.5, 1.5, 3.0];
bind safe = clamp(values, 0.0, 2.0);
print(values);
print(safe);
print(len(safe), safe[1], safe[3]);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-vectors-clip.srp
scarp exec workbook-vectors-clip.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
[-5.0, 0.5, 1.5, 3.0]
[0.0, 0.5, 1.5, 2.0]
4 0.5 2.0
~~~

### ऐसा क्यों होता है

क्लैम्प सीमा से बाहर के मान बदलता है, मापों की लंबाई या स्थिति नहीं।

### एक बदलाव करके देखें

ऊपरी सीमा 1.0 करें और नया सीमित होने वाला माप पहचानें।

## 5. मीन स्क्वेयर्ड एरर हाथ से जाँचें

फ़ाइल का नाम: workbook-vectors-error.srp

### पूरा प्रोग्राम

~~~scarp
bind actual = [1.0, 3.0, 5.0, 7.0];
bind predicted = [1.0, 4.0, 5.0, 6.0];
bind squared_average = mse(actual, predicted);
print("mse", squared_average);
print("pair count", len(actual));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-vectors-error.srp
scarp exec workbook-vectors-error.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
mse 0.5
pair count 4
~~~

### ऐसा क्यों होता है

दो सटीक मेल शून्य देते हैं और इकाई की दो गलतियाँ एक-एक देती हैं। योग को चार से भाग दें।

### एक बदलाव करके देखें

दोनों गलत अनुमान सटीक मानों से बदलें और शून्य जाँचें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
