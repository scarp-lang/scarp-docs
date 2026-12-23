# टपल, रिकॉर्ड और वैरिएंट

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

हर प्रकार का उपयोग उसके उद्देश्य के लिए करें: क्रम से मान, नाम वाले फ़ील्ड, या कई परिणामों में से एक।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. गणना से मानों की जोड़ी लौटाएँ

फ़ाइल का नाम: workbook-composition-pair.srp

### पूरा प्रोग्राम

~~~scarp
pure funcra tax_pair(net: integer, tax: integer) -> tuple<integer, integer> {
    return (net, net + tax);
}
bind (before, after) = tax_pair(40, 8);
print("before and after", before, after);
print("difference", after - before);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-composition-pair.srp
scarp exec workbook-composition-pair.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
before and after 40 48
difference 8
~~~

### ऐसा क्यों होता है

डिस्ट्रक्चरिंग घोषित टपल क्रम का उपयोग करती है। दोनों मान एक टाइप के हों तब भी स्थान महत्वपूर्ण है।

### एक बदलाव करके देखें

डिस्ट्रक्चरिंग पैटर्न में नामों का क्रम बदलें और बताएं कि अंतर का चिह्न क्यों बदलता है।

## 2. ग़ैरज़रूरी घटक छोड़ें

फ़ाइल का नाम: workbook-composition-omit.srp

### पूरा प्रोग्राम

~~~scarp
bind (distance, _, unit) = (15, false, "km");
print("delivery", distance, unit);
bind (_, adjustment) = ("unchecked", 3);
print("revised", distance + adjustment, unit);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-composition-omit.srp
scarp exec workbook-composition-omit.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
delivery 15 km
revised 18 km
~~~

### ऐसा क्यों होता है

अंडरस्कोर किसी स्थान को पहचानता है पर नाम नहीं बनाता; बाद वाला मान बाएँ नहीं खिसकता।

### एक बदलाव करके देखें

पहले बूलियन को नाम दें और उसे अलग से प्रिंट करें।

## 3. फ़ील्ड के अर्थ बताने वाले नाम चुनें

फ़ाइल का नाम: workbook-composition-member.srp

### पूरा प्रोग्राम

~~~scarp
record Delivery { distance: integer, priority: boolean }
bind parcel = new Delivery { distance: 18, priority: true };
print("distance", parcel->distance);
print("priority", parcel->priority);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-composition-member.srp
scarp exec workbook-composition-member.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
distance 18
priority true
~~~

### ऐसा क्यों होता है

रिकॉर्ड बनाते और पढ़ते समय हर फ़ील्ड का नाम बताता है; टपल की तरह स्थान याद नहीं रखने पड़ते।

### एक बदलाव करके देखें

अलग प्राथमिकता वाला दूसरा पार्सल जोड़ें और दोनों नाम वाले फ़ील्ड की तुलना करें।

## 4. सफलता या कारण लौटाएँ

फ़ाइल का नाम: workbook-composition-outcome.srp

### पूरा प्रोग्राम

~~~scarp
variant ParcelResult { Label(integer), Rejected(string) }
pure funcra make_label(weight: integer) -> variant ParcelResult {
    if weight <= 0 {
        return new ParcelResult::Rejected("weight must be positive");
    }
    return new ParcelResult::Label(weight + 100);
}
funcra report(outcome: variant ParcelResult) -> unit {
    match on outcome {
        case Label(code) { print("label", code); }
        case Rejected(why) { print("rejected", why); }
    }
}
report(make_label(7));
report(make_label(0));
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-composition-outcome.srp
scarp exec workbook-composition-outcome.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
label 107
rejected weight must be positive
~~~

### ऐसा क्यों होता है

परिणाम में या तो ट्रैकिंग कोड है या कारण। अमान्य वज़न संख्यात्मक कोड बनकर नहीं आता।

### एक बदलाव करके देखें

सीमा के दोनों ओर -1 और 1 जाँचें।

## 5. टाइप वाली लिस्ट में रिकॉर्ड रखें

फ़ाइल का नाम: workbook-composition-record-list.srp

### पूरा प्रोग्राम

~~~scarp
record Reading { name: string, value: integer }
bind samples: list<record Reading> = [list:
    new Reading { name: "north", value: 31 },
    new Reading { name: "south", value: 27 },
];
print(samples[0]->name, samples[0]->value);
print(samples[1]->name, samples[1]->value);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-composition-record-list.srp
scarp exec workbook-composition-record-list.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
north 31
south 27
~~~

### ऐसा क्यों होता है

पहले लिस्ट का तत्व चुनें, फिर फ़ील्ड का नाम दें। फ़ील्ड मान अलग हैं, लेकिन तत्व का टाइप समान है।

### एक बदलाव करके देखें

west की रीडिंग जोड़ें और पहले के स्थान बदले बिना नए फ़ील्ड प्रिंट करें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
