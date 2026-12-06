# Scarp modules में array snapshots सुरक्षित रखें

<!-- scarp-cli-release: v0.0.7-alpha.5 -->
<!-- scarp-current-source: e36ad4164244742bdfea65465783e274686dacda -->

यह पूरा उदाहरण [प्रकाशित v0.0.7-alpha.5 interpreter](/hi/releases/v0.0.7-alpha.5) के लिए है। Pure library function नया fixed-array snapshot लौटा सकता है और caller की पुरानी bindings नहीं बदलता। नीचे की तीनों फ़ाइलें एक ही directory tree में बनाएँ।

## Index तय करें

इसे `lib/positions.srp` में सहेजें। `pub` immutable scalar constant को दूसरी फ़ाइलों के लिए उपलब्ध बनाता है।

~~~scarp
pub bind chosen = 1;
~~~

## केवल update function सार्वजनिक करें

इसे `lib/updates.srp` में सहेजें। `positions.srp` का path उसी फ़ाइल के सापेक्ष है जिसमें import लिखा है, न कि entry program या shell की directory के। `revision_slot` private है और `revise` public है।

~~~scarp
import "positions.srp" as positions;

pure funcra revision_slot() -> integer {
    return positions.chosen;
}

pub pure funcra revise(items: array<integer, 3>, replacement: integer) -> array<integer, 3> {
    return array_set(items, revision_slot(), replacement);
}
~~~

## Caller में पुराने snapshots रखें

इसे `lib` directory के पास `main.srp` में सहेजें। `var` binding में नया मान रखें; पहले से साझा array के element को सीधे न बदलें।

~~~scarp
import "lib/updates.srp" as updates;

var items = [array: 4, 8, 12];
bind original = items;
items = updates.revise(items, 99);
bind first_revision = items;
items = updates.revise(items, 100);
print(original[1], first_revision[1], items[1]);
print(original[0], first_revision[2], array_len(items));
~~~

`main.srp` वाली directory से चलाएँ:

~~~sh
scarp verify main.srp
scarp exec main.srp
~~~

अपेक्षित stdout:

~~~text
8 99 100
4 12 3
~~~

## यह उदाहरण क्या दिखाता है

- **Module की सीमा:** caller `updates.revise` चला सकता है, लेकिन `updates.revision_slot` नहीं। `main.srp` से private helper को बुलाने पर `E0041` आता है। प्रोग्राम चलने से पहले पूरे source graph की जाँच होती है, इसलिए त्रुटिपूर्ण call से पहले का print भी बाहर नहीं आता।
- **Lifetime:** पुरानी bindings पुराने immutable मान ही देखती हैं। Function frame समाप्त होने के बाद भी लौटाया गया array उपयोग कर सकते हैं। बाद की calls उसे नहीं बदलतीं। यह मानों का व्यवहार दिखाता है, OS को मेमोरी लौटने का समय नहीं।
- **संसाधन सीमाएँ:** `array_set` length और element type नहीं बदलता, लेकिन नया snapshot बनाने से cumulative array budget खर्च होता है। `--max-array-bytes 0` पर बिना output के `E0064` आता है। पुराना मान scope से बाहर जाने पर यह खर्च वापस नहीं मिलता।

ये interpreter के module calls और arrays हैं, alpha.5 के सीमित native executable subset का हिस्सा नहीं। Loader और ownership की सीमाओं के लिए इसी compiler source के [modules नियम](https://github.com/scarp-lang/scarp/blob/e36ad4164244742bdfea65465783e274686dacda/docs/modules.md) और [Lifetime नियम](https://github.com/scarp-lang/scarp/blob/e36ad4164244742bdfea65465783e274686dacda/docs/memory-lifetimes.md) देखें।
