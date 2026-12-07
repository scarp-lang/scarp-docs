# फ़्लोटिंग पॉइंट के बिना सटीक पूर्णांक मूल
<!-- scarp-cli-release: v0.0.7-alpha.5 -->

इस उदाहरण की जाँच मौजूदा दस्तावेज़ संस्करण [Scarp v0.0.7-alpha.5](/hi/releases/v0.0.7-alpha.5) और [Scarp v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1), स्रोत कमिट [`1fb543716cda`](https://github.com/scarp-lang/scarp/commit/1fb543716cdac3ecf99d271a071c3129cfc6ab86), दोनों पर की गई है।

`bigint_root(n, k)` में `n` एक गैर-ऋणात्मक `bigint` और `k` एक धनात्मक `integer` घात है। यह वह एकमात्र पूर्णांक `r` लौटाता है जिसके लिए `r^k <= n < (r + 1)^k` है। किसी पूर्ण घात और उससे ठीक एक छोटी संख्या के मूल अलग हो सकते हैं, भले ही फ़्लोटिंग पॉइंट में बदलने पर दोनों संख्याएँ एक जैसी दिखें।

## signed 64-bit की सीमा के आगे जाँचें

प्रोग्राम को `exact-roots.srp` नाम से सहेजें:

~~~scarp
bind below = bigint("999999999999999999999999999999");
bind perfect = bigint("1000000000000000000000000000000");
bind root = bigint_root(below, 3);
bind next = root + bigint_from_integer(1);
print(root, bigint_root(perfect, 3));
print(bigint_pow(root, 3) <= below, below < bigint_pow(next, 3));
print(bigint_sqrt(bigint("80")), bigint_sqrt(bigint("81")));
~~~

इसे उसी संस्करण के कंपाइलर से चलाएँ:

~~~sh
scarp exec exact-roots.srp
~~~

अपेक्षित आउटपुट:

~~~text
9999999999 10000000000
true true
8 9
~~~

दूसरी पंक्ति सटीक घातों से सिद्ध करती है कि लौटाया गया पूर्णांक सही निचली सीमा है। इन अतिरिक्त जाँचों पर भी BigInt और execution budgets लागू हैं। ये गणनाएँ `bigint_root` का हिस्सा नहीं हैं।

## घन निकालते समय E0007 कैसे ठीक करें

इस अलग उदाहरण की जाँच प्रकाशित [Scarp v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1) पर की गई। `2097152` का मान `integer` की सीमा में है, पर उसका घन 2⁶³ है, जो signed 64-bit की अधिकतम सीमा से एक अधिक है। **गुणा करने से पहले इनपुट को `bigint` में बदलें**। `n * n * n` का परिणाम बाद में बदलने से पहले हो चुका overflow ठीक नहीं होगा।

सार्वजनिक फ़ंक्शन को `lib/cube.srp` में सहेजें:

~~~scarp
pub pure funcra cube(n: bigint) -> bigint {
    return n * n * n;
}
~~~

मुख्य फ़ाइल को `lib` फ़ोल्डर के बगल में `main.srp` नाम से सहेजें। Import का पथ `main.srp` के सापेक्ष है और `powers` मॉड्यूल का उपनाम है।

~~~scarp
import "lib/cube.srp" as powers;

bind n: integer = 2097152;
bind cubed: bigint = powers.cube(bigint_from_integer(n));
bind expected: bigint = bigint("9223372036854775808");
print(cubed);
print(cubed == expected);
~~~

जिस फ़ोल्डर में `main.srp` है, वहाँ से दोनों कमांड चलाएँ:

~~~sh
scarp verify main.srp
scarp exec main.srp
~~~

सफल verification पर कोई आउटपुट नहीं आता। प्रोग्राम चलाने पर यह आउटपुट मिलता है:

~~~text
9223372036854775808
true
~~~

`bigint_from_integer(n)` मौजूदा `integer` को बिना मान बदले `bigint` बनाता है। कोई ज्ञात संख्या पहले से ही `integer` की सीमा के बाहर है, तो उसे दशमलव टेक्स्ट से बनाएँ, जैसे `bigint("9223372036854775808")`। सीधे `powers.cube(n)` देने पर verification में `E0015` आता है: फ़ंक्शन को `bigint` चाहिए, लेकिन `integer` मिला। Scarp अपने आप प्रकार नहीं बदलता।

तुलना के लिए इस अलग प्रोग्राम को `overflow.srp` नाम से सहेजें:

~~~scarp
print("this line is buffered");
bind n: integer = 2097152;
print(n * n * n);
~~~

~~~sh
scarp verify overflow.srp
scarp exec overflow.srp
~~~

Verification फिर भी सफल होता है, क्योंकि सबका प्रकार एक ही है। चलाने पर exit status 1 मिलता है, stderr पर [`E0007`](/hi/reference/diagnostics) आता है और stdout खाली रहता है। पहले वाले `print` का आउटपुट भी नहीं आता।

## सही ऑपरेशन चुनें

- वर्गमूल के लिए `bigint_sqrt(n)` इस्तेमाल करें। यह गोल किया हुआ वास्तविक मान नहीं, नीचे का पूर्णांक लौटाता है।
- `bigint_root(n, 1)` से `n` ही मिलता है। बड़ी धनात्मक घातों के लिए `bigint_root(n, k)` इस्तेमाल करें।
- ऋणात्मक `n` अस्वीकार होता है, भले ही `k` विषम हो। शून्य या ऋणात्मक `k` भी अस्वीकार होता है। ये domain errors हैं, अनुमानित उत्तर नहीं।
- सही इनपुट पर भी संसाधन सीमा पूरी हो सकती है। ऐसी त्रुटि का मतलब यह नहीं है कि संख्या का कोई मूल नहीं है।

[इस संस्करण की BigInt गाइड](https://github.com/scarp-lang/scarp/blob/1fb543716cdac3ecf99d271a071c3129cfc6ab86/docs/bigint.md) में सीमाएँ और अन्य संख्या-सिद्धांत ऑपरेशन हैं। छोटे और बड़े पूर्णांकों की तुलना के लिए [वर्तमान Scarp types](/hi/guide/current-types) देखें।
