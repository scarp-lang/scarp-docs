# मान, नाम और आउटपुट

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

नियंत्रण प्रवाह जोड़ने से पहले स्थिर बाइंडिंग, बदलती स्थिति और आउटपुट में फ़र्क समझें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. बिल की गणना

फ़ाइल का नाम: workbook-values-invoice.srp

### पूरा प्रोग्राम

~~~scarp
bind unit_price = 19;
bind quantity = 4;
bind subtotal = unit_price * quantity;
bind delivery = 7;
bind payable = subtotal + delivery;
print("subtotal", subtotal);
print("payable", payable);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-values-invoice.srp
scarp exec workbook-values-invoice.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
subtotal 76
payable 83
~~~

### ऐसा क्यों होता है

मात्रा और कीमत अलग रखें ताकि डिलीवरी शुल्क जोड़ने पर दिखाया गया उप-योग न बदले।

### एक बदलाव करके देखें

मात्रा 5 करें। दोनों पंक्तियों के अंत में 95 और 102 आएँगे।

## 2. स्टॉक की गिनती बदलें

फ़ाइल का नाम: workbook-values-stock.srp

### पूरा प्रोग्राम

~~~scarp
var stock = 24;
bind morning_stock = stock;
stock -= 6;
stock += 3;
print("opening", morning_stock);
print("closing", stock);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-values-stock.srp
scarp exec workbook-values-stock.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
opening 24
closing 21
~~~

### ऐसा क्यों होता है

शुरुआती स्थिर बाइंडिंग एक पूर्णांक मान है, बदलते स्टॉक का दूसरा नाम नहीं।

### एक बदलाव करके देखें

आपूर्ति 3 से 8 करें: शुरुआती 24 रहेगा और अंतिम 26 होना चाहिए।

## 3. बिना अतिरिक्त स्पेस के एक पंक्ति बनाएँ

फ़ाइल का नाम: workbook-values-address.srp

### पूरा प्रोग्राम

~~~scarp
write("seat=");
write(12);
write("; zone=");
print("east");
print("complete");
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-values-address.srp
scarp exec workbook-values-address.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
seat=12; zone=east
complete
~~~

### ऐसा क्यों होता है

हर write मौजूदा पंक्ति जारी रखता है; पहला print उसे पूरा करता है। अलग write कॉल स्पेस नहीं जोड़ते।

### एक बदलाव करके देखें

दूसरे write की जगह print रखें। आउटपुट में नया लाइन ब्रेक पहचानें।

## 4. भागफल और शेष साथ रखें

फ़ाइल का नाम: workbook-values-units.srp

### पूरा प्रोग्राम

~~~scarp
bind minutes = 137;
bind full_hours = minutes / 60;
bind remaining_minutes = minutes % 60;
print("hours", full_hours);
print("minutes", remaining_minutes);
print("reconstructed", full_hours * 60 + remaining_minutes);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-values-units.srp
scarp exec workbook-values-units.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
hours 2
minutes 17
reconstructed 137
~~~

### ऐसा क्यों होता है

आखिरी मान भागफल या शेष पर अलग-अलग भरोसा करने की जगह मूल संख्या वापस बनाकर जाँचता है।

### एक बदलाव करके देखें

120 मिनट पर शेष के लिए शून्य आना चाहिए।

## 5. सीमा की शर्तें अलग-अलग जाँचें

फ़ाइल का नाम: workbook-values-booleans.srp

### पूरा प्रोग्राम

~~~scarp
bind quantity = 6;
bind minimum = 4;
bind maximum = 6;
print("enough", quantity >= minimum);
print("above-max", quantity > maximum);
print("exactly-max", quantity == maximum);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-values-booleans.srp
scarp exec workbook-values-booleans.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
enough true
above-max false
exactly-max true
~~~

### ऐसा क्यों होता है

शामिल निचली सीमा और ऊपरी सीमा का सख्त उल्लंघन अलग सवाल हैं, बराबरी पर भी।

### एक बदलाव करके देखें

3, 7 और 6 आज़माएँ और हर बार तीनों बूलियन मान लिखें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
