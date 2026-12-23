# शाखाएँ और सीमा की स्थितियाँ

<!-- scarp-cli-release: v0.0.8-alpha.6 -->

सटीक सीमाओं पर अभ्यास करें और देखें कि शर्तों का क्रम क्यों मायने रखता है।

इन उदाहरणों की जाँच आधिकारिक Windows x64 [Scarp v0.0.8-alpha.6](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6) पर हुई है। ये हर प्री-रिलीज़ का दावा नहीं हैं। कमांड इंटरप्रेटर में प्रोग्राम चलाती है।

उसी रिलीज़ का Scarp एक्ज़ीक्यूटेबल इस्तेमाल करें। अपनी वर्किंग डायरेक्टरी में दिए हुए नाम से हर उदाहरण सहेजें। चलाने से पहले जाँचें। अपना परिणाम दर्ज करें तो सोर्स और अपेक्षित आउटपुट अलग फ़ाइलों में रखें।

## 1. एक शुल्क श्रेणी चुनें

फ़ाइल का नाम: workbook-choices-tier.srp

### पूरा प्रोग्राम

~~~scarp
bind weight = 10;
if weight <= 5 {
    print("light", 4);
} else {
    if weight <= 10 {
        print("standard", 7);
    } else {
        print("heavy", 12);
    }
}
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-choices-tier.srp
scarp exec workbook-choices-tier.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
standard 7
~~~

### ऐसा क्यों होता है

पहली शाखा नहीं मिली, इसलिए दूसरी शाखा 5 से अधिक और 10 तक के वज़न पर चलती है।

### एक बदलाव करके देखें

वज़न 5 और 11 पर अलग शाखाएँ चुनी जानी चाहिए।

## 2. मान को तय सीमा में रखें

फ़ाइल का नाम: workbook-choices-clamp.srp

### पूरा प्रोग्राम

~~~scarp
var reading = 112;
if reading > 100 {
    reading = 100;
}
if reading < 0 {
    reading = 0;
}
print("bounded", reading);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-choices-clamp.srp
scarp exec workbook-choices-clamp.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
bounded 100
~~~

### ऐसा क्यों होता है

बंद अंतराल के अंदर के मान दोनों जाँचों से बिना बदले निकल जाते हैं।

### एक बदलाव करके देखें

-3, 0, 83 और 100 चलाएँ। दोनों सिरों और सीमा से बाहर के मान को जाँचें।

## 3. दो अलग शर्तों पर निर्णय लें

फ़ाइल का नाम: workbook-choices-vote.srp

### पूरा प्रोग्राम

~~~scarp
bind submitted = true;
bind eligible = false;
if submitted {
    if eligible {
        print("accepted");
    } else {
        print("not eligible");
    }
} else {
    print("not submitted");
}
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-choices-vote.srp
scarp exec workbook-choices-vote.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
not eligible
~~~

### ऐसा क्यों होता है

योग्य व्यक्ति का आवेदन नहीं आया है तो उसे स्वीकार नहीं करें। बाहरी शाखा उस गलती को पहले दिखाती है।

### एक बदलाव करके देखें

submitted को false और eligible को true करें। संदेश not submitted होना चाहिए।

## 4. तय सीमा पर ही प्रतिशत घटाएँ

फ़ाइल का नाम: workbook-choices-discount.srp

### पूरा प्रोग्राम

~~~scarp
bind subtotal = 125;
var reduction = 0;
if subtotal >= 120 {
    reduction = subtotal * 10 / 100;
}
print("discount", reduction);
print("due", subtotal - reduction);
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-choices-discount.srp
scarp exec workbook-choices-discount.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
discount 12
due 113
~~~

### ऐसा क्यों होता है

गणना पूर्णांक इकाइयों में है; छूट की भिन्न इकाई जानबूझकर हट जाती है।

### एक बदलाव करके देखें

119 और 120 की तुलना करें। समझाएँ कि उप-योग बढ़ने पर देय राशि क्यों घट सकती है।

## 5. अंतराल में स्थान बताएँ

फ़ाइल का नाम: workbook-choices-range.srp

### पूरा प्रोग्राम

~~~scarp
bind point = 20;
bind start = 10;
bind end = 20;
if point < start {
    print("before");
} else {
    if point >= end {
        print("after or at end");
    } else {
        print("inside");
    }
}
~~~

### जाँचें और चलाएँ

~~~sh
scarp verify workbook-choices-range.srp
scarp exec workbook-choices-range.srp
~~~

### अपेक्षित मानक आउटपुट

~~~text
after or at end
~~~

### ऐसा क्यों होता है

अंतराल आधा खुला है: पहला स्थान शामिल है, अंतिम सीमा शामिल नहीं है।

### एक बदलाव करके देखें

तीनों परिणाम देखने के लिए 9, 10, 19 और 20 जाँचें।

सिर्फ़ प्रोग्राम के मानक आउटपुट की तुलना करें, टर्मिनल प्रॉम्प्ट की नहीं। एक बार में एक इनपुट बदलें, ताकि समझ सकें कि परिणाम क्यों बदला।

[अभ्यास सूची](practical-workbook.md)
