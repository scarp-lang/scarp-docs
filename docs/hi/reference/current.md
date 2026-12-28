# वर्तमान Scarp compiler reference

<!-- scarp-cli-release: v0.0.7-alpha.5 -->

**प्रकाशित वर्तमान snapshot:** [v0.0.9-alpha.2](/hi/releases/v0.0.9-alpha.2) (28 दिसंबर 2026)। पुराने उदाहरण अपनी मूल version सीमा के साथ दिए गए हैं।

## Alpha.2: tests बाँटें और बदलाव का असर देखें

अपने project root से पहले filtered inventory देखें, फिर अलग CI jobs में दो हिस्से चलाएँ। Shards 1 से शुरू होते हैं; compiler sort और filter करने के बाद filename के क्रम से हर test एक shard में रखता है।

~~~sh
scarp test --list
scarp test --list --filter core --shard 1/2
scarp test --filter core --shard 1/2
scarp test --filter core --shard 2/2
~~~

Import inventory से बदली हुई file का source ID लें। केवल `2` उदाहरण है; अपने project का वास्तविक ID इस्तेमाल करें।

~~~sh
scarp inspect modules .
scarp inspect modules --affected=2 --json .
~~~

`next_hop` से हर importer का सबसे छोटा रास्ता समझें। Report में dependencies पहले आती हैं; यह केवल static analysis है, rebuild नहीं।

Native x86-64 और freestanding C11 में integer और Boolean matching सीमित रूप से उपलब्ध है। Native string या payload वाली variant matching इसमें नहीं है। Windows और Linux x86-64 native executable targets अलग हैं; macOS ARM64 archive compiler चलाता है, native macOS executables नहीं बनाता।

[SHA-256 और scoped release notes](/hi/releases/v0.0.9-alpha.2).

## CLI और entrypoint चुनाव

| Command | वर्तमान व्यवहार |
| --- | --- |
| `scarp version` | चल रहे Scarp interpreter का version दिखाता है |
| `scarp exec` | पहले वर्तमान directory का valid manifest, फिर `src/main.srp`, फिर `main.srp` चुनता है; गलत manifest पर error आता है |
| `scarp exec FILE.srp` | स्पष्ट रूप से चुनी गई Scarp source file चलाता है |
| `scarp verify FILE.srp` | Program चलाए बिना source और imports की static जाँच करता है |

ज़रूरत होने पर `scarp exec` सीमित interactive input संभाल सकता है। यह `.srp` source interpret करता है; सामान्य `scarp compile` command इस prerelease में **उपलब्ध नहीं**।

## Immutable fixed arrays

`array_set(values, index, replacement)` समान length और element type का **नया fixed-array snapshot** देता है। Original array और पुराने aliases नहीं बदलते। गलत index पर **E0063** और cumulative array allocation budget समाप्त होने पर **E0064** आता है। Indexed in-place mutation समर्थित नहीं।

~~~scarp
pure funcra replace_last(values: array<integer, 3>) -> array<integer, 3> {
    return array_set(values, 2, 100);
}

bind original = [array: 4, 8, 12];
bind updated = array_set(original, 1, 99);
print(original[1], updated[1], array_len(updated));

bind nested = [array: [array: "one"], [array: "two"]];
bind localized = array_set(nested, 0, [array: "नमस्ते"]);
print(nested[0][0], localized[0][0]);
print(replace_last(updated)[2]);
~~~

~~~text
8 99 3
one नमस्ते
100
~~~

## Fixed-array concatenation

`array_concat(left, right)` समान element type वाली fixed arrays जोड़कर combined length की नई array बनाता है। Original arrays नहीं बदलतीं। [उदाहरण](/hi/guide/alpha7-first) देखें।

## Lifetime और memory की सीमाएँ

Scarp Lifetime compiler-planned scope retirement तथा सुरक्षित Rust immutable shared storage पर आधारित है। User source में free या borrow call लिखना ज़रूरी नहीं। Alpha.18 में खाली finite/integer windows बड़े मूल buffer से अलग हो जाती हैं, लेकिन **गैर-खाली views अब भी पुराने storage को रोके रख सकती हैं**। यह सामान्य cycle collector या OS RAM limit नहीं है, और memory तुरंत लौटने की गारंटी नहीं। `--max-vector-bytes` **cumulative** budget है तथा `--max-live-slots` allocated frame slots गिनता है, actual RAM नहीं।

## प्रकाशित decimal और tuple features

Alpha.20 में `0.1d + 0.2d` exact `0.3` देता है; unsuffixed binary64 floats नहीं बदले। Mutable tuple में constant index पर persistent replacement और compatible numeric tuples की lexicographic ordering उपलब्ध है। [उदाहरण और सीमाएँ](/hi/guide/alpha7-first) पढ़ें।


[वर्तमान type system guide](/hi/guide/current-types) में scalar, composite और nominal types के उदाहरण पढ़ें।

## BigInt जोड़ी से सटीक भिन्न

एक तिहाई जैसी संख्या का सटीक मान सीमित दशमलव या बाइनरी फ़्लोट में नहीं समा सकता। `tuple<bigint, bigint>` में अंश और धनात्मक हर रखें और भिन्न को सरलतम रूप में रखें। यह अपना फ़ंक्शन लिखने का तरीका है, कंपाइलर का अलग rational type नहीं। नीचे का पहला फ़ंक्शन शून्य हर पर `None` देता है। जोड़ने वाला फ़ंक्शन मानक रूप वाली भिन्नें लेता है और शून्य या ऋणात्मक हर अस्वीकार करता है।

<!-- scarp-example: exact-bigint-fractions -->

~~~scarp
pure funcra fraction(n: bigint, d: bigint) -> option<tuple<bigint, bigint>> {
    bind zero = bigint_from_integer(0);
    if d == zero {
        return new option<tuple<bigint, bigint>>::None();
    }
    bind g = bigint_gcd(n, d);
    if d < zero {
        return new option<tuple<bigint, bigint>>::Some((-n / g, -d / g));
    }
    return new option<tuple<bigint, bigint>>::Some((n / g, d / g));
}

pure funcra add_fraction(
    a: tuple<bigint, bigint>, b: tuple<bigint, bigint>
) -> option<tuple<bigint, bigint>> {
    bind zero = bigint_from_integer(0);
    if a[1] <= zero or b[1] <= zero {
        return new option<tuple<bigint, bigint>>::None();
    }
    bind shared = bigint_gcd(a[1], b[1]);
    bind left = a[1] / shared;
    bind right = b[1] / shared;
    return fraction(a[0] * right + b[0] * left, left * b[1]);
}

match on fraction(bigint("-42"), bigint("-56")) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
match on add_fraction((bigint("1"), bigint("3")), (bigint("1"), bigint("6"))) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
bind base = bigint("1000000000000000000000000000000");
match on add_fraction((bigint("1"), base), (bigint("3"), base)) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
match on fraction(bigint("0"), bigint("-5")) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
match on fraction(bigint("1"), bigint("0")) {
    case Some(value) { print(value[0], value[1]); }
    case None { print("invalid denominator"); }
}
~~~

~~~text
3 4
1 2
1 250000000000000000000000000000
0 1
invalid denominator
~~~

`a/b` और `c/d` के लिए फ़ंक्शन पहले `g = gcd(b,d)` निकालता है। फिर अंश `a × (d/g) + c × (b/g)` और हर `(b/g) × d` से बनी भिन्न को सरल करता है। इससे साझा गुणनखंड होने पर दोनों हरों का पूरा गुणनफल नहीं बनाना पड़ता। उदाहरण की दोनों बड़ी भिन्नों का हर समान है। शून्य सरल होकर `0/1` बनता है।

भिन्नों का क्रम निकालने के लिए tuples का क्रम न देखें। धनात्मक हरों के साथ सटीक गुणनफल `a × d` और `c × b` की तुलना करें। बीच की BigInt गणनाओं पर भी अंक, मेमोरी आवंटन और कार्य की सीमाएँ लागू हैं। संसाधन सीमा की त्रुटि को `None` नहीं संभालता। उदाहरण को प्रकाशित [v0.0.7-alpha.5](https://github.com/scarp-lang/scarp/releases/tag/v0.0.7-alpha.5) और [v0.0.8-alpha.1](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.1) के Linux कंपाइलर पर जाँचा गया है।

## Generic functions, strings और Lifetime

File-level `funcra` में explicit `::<...>` type arguments, contextual inference और generic Option/Result payloads उपलब्ध हैं। `Numeric` तथा `Comparable` constraints concrete type की सीमाएँ रखते हैं। String concatenation `+`, repetition `*`, raw और multiline literals interpreter में उपलब्ध हैं; interpolation नहीं। Function completion पर अनुपयोगी values retire होती हैं और result ownership transfer होती है। यह process RAM cap नहीं है।

[Generic और string पाठ](/hi/guide/v007-alpha3-generics-strings) · [Native aggregate locals](/hi/guide/native-aggregate-locals).

## Rust embedding और native API

Alpha.19 ने checked named/exported callable handles, signature/effect constrained slots और cumulative execution receipts दिए। Alpha.20 में composite strings के logical UTF-8 bytes भी quota में गिने जाते हैं। Ledger पूरे process की memory limit नहीं है।

Experimental native-object backend pure integer functions, 16 तक required integer arguments तथा एक ही file के bounded nonrecursive direct calls स्वीकार करता है। नई CLI केवल relocatable x86-64 ELF64 object बनाती है। Work और call-stack bounds जाँचे जाते हैं; ABI experimental है। [Native-object पाठ](/hi/guide/native-object) तथा [tagged compiler contract](https://github.com/scarp-lang/scarp/blob/e36ad4164244742bdfea65465783e274686dacda/docs/native-elf64.md) देखें।

[वर्तमान release guide](/hi/guide/alpha7-first) में array concatenation, integer reductions और native सीमाएँ पढ़ें।

## ऐतिहासिक v0.0.7-alpha.5 की native सीमाएँ

ELF64 object emission अब experimental CLI से उपलब्ध है; C11 emission और checked aggregate layout planning Rust host APIs हैं। सामान्य executable linking, recursion, external calls, heap-backed values और general aggregate parameters/results उपलब्ध नहीं हैं। Flat integer/Boolean arrays, tuples और records private bounded native stack locals के रूप में उपलब्ध हैं। Scarp experimental interpreter ही है; syntax तथा standard-library compatibility स्थिर नहीं।

## आधिकारिक डाउनलोड और प्रमाण

[आधिकारिक Downloads](https://scarp-lang.github.io/downloads/), [वर्तमान इंस्टॉलेशन](/hi/guide/install-latest), [वर्तमान भाषा पाठ](/hi/guide/alpha7-first) तथा [compiler का मूल source](https://github.com/scarp-lang/scarp/tree/e36ad4164244742bdfea65465783e274686dacda) पढ़ें। पुराने version-specific pages अब current search/navigation में नहीं दिखते; उनके परीक्षण Git में सुरक्षित हैं।

## ऐतिहासिक v0.0.7-alpha.5: tensors और सीमित Linux executable

`tensor<float, ...>` shape type में शामिल करता है। Immutable source tensors में shape-checked indexing, broadcasting, batched `matmul`, gradient computation और bounded SGD/Adam/AdamW updates उपलब्ध हैं। `i8`–`i128` तथा `u8`–`u128` के लिए explicit checked conversions हैं। `scarp native-exe` Linux x86-64 पर bounded pure scalar subset बनाता है; यह general compiler नहीं और `scarp exec` अभी interpreter है।

[Alpha.5 का पूरा पाठ](/hi/guide/tensors-and-native-alpha5) · [Published release](https://github.com/scarp-lang/scarp/releases/tag/v0.0.7-alpha.5).
