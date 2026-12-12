# Scarp Docs में वर्तमान दस्तावेज़ खोजें

Scarp Docs में **English और हिन्दी की स्थानीय खोज** उपलब्ध है। Browser इस वेबसाइट से static index लोड करता है; query किसी बाहरी search provider को नहीं भेजता। Search में केवल **वर्तमान प्रकाशित compiler के सक्रिय दस्तावेज़** आते हैं। पुराने releases के bookmark URLs सुरक्षित हैं, लेकिन उनके पृष्ठ search, active navigation और sitemap में नहीं हैं।

## Search कैसे खोलें?

1. **दस्तावेज़ खोजें** चुनें। Windows/Linux में **Ctrl+K**, macOS में **⌘+K**, या किसी input में typing न करते समय **/** दबाएँ।
2. `E0063`, `tensor`, `funcra` या कोई अन्य term लिखें।
3. **दस्तावेज़ अनुभाग** dropdown से शुरुआत, संदर्भ या प्रकाशित releases जैसे section चुनें।
4. परिणामों में **↓** और **↑** से जाएँ, **Enter** से link खोलें और **Esc** से dialog बंद करें। **Tab** तथा **Shift+Tab** भी काम करते हैं।

Section बदलने पर query सुरक्षित रहती है। परिणामों की संख्या और कोई परिणाम न मिलने का संदेश screen-reader status region में उपलब्ध होते हैं। हिन्दी पृष्ठों पर हिन्दी search चलती है; दूसरी भाषा के लिए **English / हिन्दी** switcher चुनें।

## Search operators और filters

सभी positive terms का match होना आवश्यक है। किसी term से पहले `-` लिखने पर उस term वाले परिणाम हटते हैं। Quotation marks के भीतर exact phrase खोजा जाता है। Prefix से खोज का क्षेत्र चुन सकते हैं:

| Query | उपयोग |
| --- | --- |
| `tensor gradient` | दोनों terms वाले पृष्ठ |
| `"native executable"` | लगातार आने वाला exact phrase |
| `E0063 -decimal` | Error code वाले, पर decimal term के बिना |
| `title:tensor` | केवल page title में term |
| `body:Lifetime` | Document text में term |
| `section:guide` | शुरुआत section तक सीमित |
| `in:reference` | `section:reference` का छोटा रूप |

Dropdown filter और query operator एक साथ काम करते हैं। Search case-insensitive है और हिन्दी Unicode text तथा `C++` जैसे identifiers भी पहचानती है। बहुत बड़ी query की लंबाई और terms सीमित रखे जाते हैं। केवल negative terms लिखने पर सभी पृष्ठ नहीं दिखाए जाते।

## वर्तमान compiler और offline search

Scarp command चलाने से पहले [वर्तमान शुरुआत](/hi/guide/current), [वर्तमान reference](/hi/reference/current), [आधिकारिक installation](/hi/guide/install-latest) और [नवीनतम प्रकाशित compiler डाउनलोड](/hi/releases/v0.0.8-alpha.2) देखें। Search आपका binary version नहीं पहचानती, और Scarp code execute नहीं करती। पुराने tutorials सक्रिय search में नहीं हैं।

Index लोड हो जाने के बाद search browser में ही चलती है। JavaScript बंद होने या index उपलब्ध न होने पर current guide links से सीधे आगे बढ़ें। Clipboard permission की जरूरत नहीं है।

## Keyboard accessibility और परीक्षण

Dialog खोलने/बंद करने, section बदलने, result links चुनने और trigger पर focus लौटाने का keyboard समर्थन है। English/Hindi Chromium tests keyboard, section filter, छोटे screen और reduced motion जाँचते हैं। **Automatic tests को manual screen-reader review या WCAG certification न समझें।**

[English search help](/guide/search-and-navigation) भी उपलब्ध है।
