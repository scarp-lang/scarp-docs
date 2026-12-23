# फ़ंक्शन और दोबारा उपयोग वाली गणना

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

कॉलर को मान लौटाएँ और एक से अधिक कॉल पर रूटीन का अनुबंध देखें।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. आयत का परिमाप निकालें

फ़ाइल का नाम: workbook-functions-rectangle.srp

### पूरा प्रोग्राम

~~~scarp
pure funcra perimeter(width: integer, height: integer) -> integer {
    return 2 * (width + height);
}
print("first", perimeter(6, 4));
print("second", perimeter(8, 2));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-functions-rectangle.srp
scarp exec workbook-functions-rectangle.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
first 20
second 20
~~~

### ऐसा क्यों होता है

दो आयतों का परिमाप समान हो सकता है, भले ही उनकी कोई भी भुजा समान न हो।

### एक बदलाव करके देखें

3 और 9 पर 24 देखें। इस सूत्र की क्षेत्रफल से तुलना करें।

## 2. सामान्यीकरण फ़ंक्शन फिर इस्तेमाल करें

फ़ाइल का नाम: workbook-functions-offset.srp

### पूरा प्रोग्राम

~~~scarp
pure funcra to_local(index: integer, first: integer) -> integer {
    return index - first;
}
bind first_page = 40;
print(to_local(40, first_page));
print(to_local(44, first_page));
print(to_local(39, first_page));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-functions-offset.srp
scarp exec workbook-functions-offset.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
0
4
-1
~~~

### ऐसा क्यों होता है

फ़ंक्शन सापेक्ष निर्देशांक देता है; ऋणात्मक परिणाम जानकारी है, अपने-आप अस्वीकृति नहीं।

### एक बदलाव करके देखें

ऋणात्मक ऑफ़सेट मान्य नहीं हैं तो कॉलर पर स्पष्ट सीमा-जाँच जोड़ें।

## 3. दो शुद्ध चरण जोड़ें

फ़ाइल का नाम: workbook-functions-compose.srp

### पूरा प्रोग्राम

~~~scarp
pure funcra increment(value: integer) -> integer {
    return value + 1;
}
pure funcra scale(value: integer, multiplier: integer) -> integer {
    return value * multiplier;
}
print(scale(increment(5), 3));
print(increment(scale(5, 3)));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-functions-compose.srp
scarp exec workbook-functions-compose.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
18
16
~~~

### ऐसा क्यों होता है

फ़ंक्शन सरल हैं, लेकिन उनका क्रम बदला नहीं जा सकता। हर अंदरूनी कॉल लौटाया हुआ मान देता है।

### एक बदलाव करके देखें

गुणक एक करें। तब दोनों क्रम समान मान लौटाएँगे।

## 4. छोटा पूर्णांक चुनें

फ़ाइल का नाम: workbook-functions-minimum.srp

### पूरा प्रोग्राम

~~~scarp
pure funcra minimum(left: integer, right: integer) -> integer {
    if left < right {
        return left;
    }
    return right;
}
print(minimum(4, 9));
print(minimum(12, -3));
print(minimum(7, 7));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-functions-minimum.srp
scarp exec workbook-functions-minimum.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
4
-3
7
~~~

### ऐसा क्यों होता है

आखिरी return बराबरी और दायाँ मान छोटा होने, दोनों स्थितियों को कवर करता है।

### एक बदलाव करके देखें

हर कॉल में तर्कों का क्रम बदलें। संख्यात्मक आउटपुट नहीं बदलना चाहिए।

## 5. छोटी श्रेणी लौटाएँ

फ़ाइल का नाम: workbook-functions-bands.srp

### पूरा प्रोग्राम

~~~scarp
pure funcra band(score: integer) -> integer {
    if score >= 70 {
        return 2;
    }
    if score >= 50 {
        return 1;
    }
    return 0;
}
print(band(49), band(50), band(69), band(70));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-functions-bands.srp
scarp exec workbook-functions-bands.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
0 1 1 2
~~~

### ऐसा क्यों होता है

ऊँची सीमा पहले है क्योंकि 70 का स्कोर निचली शर्त को भी पूरा करता है।

### एक बदलाव करके देखें

दोनों शर्तों का क्रम उलटें और देखें कौन-सी सीमा पर परिणाम गलत होता है।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
