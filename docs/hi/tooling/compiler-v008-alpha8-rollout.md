---
title: Scarp v0.0.8-alpha.8 उम्मीदवार की जाँच
description: प्रोजेक्ट सीमा, conditional values और native आउटपुट की जाँच।
---

# Scarp v0.0.8-alpha.8 उम्मीदवार की जाँच

[v0.0.8-alpha.7](https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.7) तुलना के लिए प्रकाशित prerelease है। [कंपाइलर PR](https://github.com/scarp-lang/scarp/pull/498), [conditional diagnostics](https://github.com/scarp-lang/scarp/pull/499), और [पैकेज जाँच](https://github.com/scarp-lang/scarp/pull/501) का दायरा अलग है। PR की जाँच सफल होना नया release प्रकाशित होने के बराबर नहीं है।

## सही entry point से जाँचें

```text
scarp --version
scarp verify path/to/project
scarp inspect modules --json path/to/project
scarp inspect references --json path/to/project
```

प्रोजेक्ट manifest से चुनी गई `src/` की फ़ाइल, प्रोजेक्ट के अंदर की किसी दूसरी फ़ाइल को import कर सकती है। सीधे फ़ाइल देने पर सीमा उसकी parent directory है। दोनों तरीकों में import path उसे लिखने वाली फ़ाइल के सापेक्ष होता है और तय सीमा के बाहर नहीं जा सकता। Static inspection प्रोग्राम को चलाता नहीं है।

## Statement और परिणाम में चुनाव

Conditional expression की सभी शाखाएँ एक ही प्रकार का परिणाम देती हैं। अलग-अलग चीज़ें छापनी हों तो statement `if` इस्तेमाल करें:

```scarp
if 7 > 9 {
    print(7);
} else {
    print("9 is greater than 7.");
}
```

नंबर या संदेश को परिणाम में रखना हो तो `result<integer, string>` के cases का उपयोग करें। नंबर का न होना `option<integer>` में रखें; कोई helper print करके `None` लौटा सकता है। `print` अपने आप expression का परिणाम नहीं है और implicit union उपलब्ध नहीं है।

## Native जाँच अलग रखें

Linux या Windows के लिए native binary बन जाना उस प्लेटफ़ॉर्म पर उसके चलने का प्रमाण नहीं है। Windows पर native आउटपुट के लिए NTFS जैसी hard-link समर्थित जगह इस्तेमाल करें।

[English](../../tooling/compiler-v008-alpha8-rollout.md)
