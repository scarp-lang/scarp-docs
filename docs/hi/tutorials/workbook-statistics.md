# क्रम-सांख्यिकी और सीमित विंडो

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

मूल वेكتور का क्रम बदले बिना माप निकालें और एक सांख्यिकी को दूसरी से न मिलाएँ।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. सम आकार वाले नमूने की मध्यिका पाएँ

फ़ाइल का नाम: workbook-statistics-median-even.srp

### पूरा प्रोग्राम

~~~scarp
bind sample = [8.0, 2.0, 6.0, 4.0];
print("median", median(sample));
print("original", sample);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-statistics-median-even.srp
scarp exec workbook-statistics-median-even.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
median 5.0
original [8.0, 2.0, 6.0, 4.0]
~~~

### ऐसा क्यों होता है

छँटे क्रम में बीच के दो मान 4 और 6 हैं। मूल वेكتور जानबूझकर अपने पुराने क्रम में प्रिंट हुआ है।

### एक बदलाव करके देखें

विषम नमूना [8.0, 2.0, 6.0] लें और चलाने से पहले मध्यिका का अनुमान लगाएँ।

## 2. सिरे और एक चतुर्थक पढ़ें

फ़ाइल का नाम: workbook-statistics-quartile.srp

### पूरा प्रोग्राम

~~~scarp
bind sample = [8.0, 2.0, 6.0, 4.0];
print(quantile(sample, 0.0));
print(quantile(sample, 0.25));
print(quantile(sample, 1.0));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-statistics-quartile.srp
scarp exec workbook-statistics-quartile.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
2.0
3.5
8.0
~~~

### ऐसा क्यों होता है

सिरे न्यूनतम और अधिकतम चुनते हैं। इस मामले में चौथाई स्थान पर इंटरपोलेशन 3.5 देता है।

### एक बदलाव करके देखें

प्रायिकता 0.75 आज़माएँ और परिणाम की ऊपर के दो छँटे मानों से तुलना करें।

## 3. सीमित उप-श्रृंखला का सार निकालें

फ़ाइल का नाम: workbook-statistics-window.srp

### पूरा प्रोग्राम

~~~scarp
bind series = [10.0, 30.0, 20.0, 50.0];
bind visible = window(series, 1, 2);
print(visible);
print(median(visible));
print(series);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-statistics-window.srp
scarp exec workbook-statistics-window.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
[30.0, 20.0]
25.0
[10.0, 30.0, 20.0, 50.0]
~~~

### ऐसा क्यों होता है

यह उदाहरण इंडेक्स एक से दो माप लेता है और लौटी हुई उप-श्रृंखला का सार निकालता है।

### एक बदलाव करके देखें

पहली रीडिंग शामिल करने के लिए शुरुआत शून्य और लंबाई दो रखें।

## 4. अचानक बड़े मान पर मध्यिका और औसत तुलना करें

फ़ाइल का नाम: workbook-statistics-outlier.srp

### पूरा प्रोग्राम

~~~scarp
bind sample = [2.0, 2.0, 3.0, 3.0, 40.0];
print("median", median(sample));
print("mean", mean(sample));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-statistics-outlier.srp
scarp exec workbook-statistics-outlier.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
median 3.0
mean 10.0
~~~

### ऐसा क्यों होता है

आखिरी बड़ा मान औसत ऊपर खींचता है जबकि बीच का छँटा मान तीन रहता है।

### एक बदलाव करके देखें

40 को 5 करें और दोनों सांख्यिकियाँ फिर निकालें।

## 5. स्थिर संदर्भ वेكتور इस्तेमाल करें

फ़ाइल का नाम: workbook-statistics-constant.srp

### पूरा प्रोग्राम

~~~scarp
bind measured = [1.0, 2.0, 3.0];
bind reference = fill(2.0, 3);
print(reference);
print(sum(reference));
print(median(measured), median(reference));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-statistics-constant.srp
scarp exec workbook-statistics-constant.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
[2.0, 2.0, 2.0]
6.0
2.0 2.0
~~~

### ऐसा क्यों होता है

समान मध्यिका का अर्थ समान वेكتور नहीं। संदर्भ जानबूझकर दोहराया गया मान है, measured की कॉपी नहीं।

### एक बदलाव करके देखें

measured के दोनों सिरों को -3.0 और 7.0 करें और दोनों मध्यिकाएँ फिर जाँचें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
