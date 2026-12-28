import type {Clinic} from './validation'

// Clinic-approved operational policy, not a claim of automatic deletion or backup expiry.
export const googlePrivacy={
  en:`Google Sign-In
IntimaYucare receives your Google account identifier, email, confirmation that the email is verified, and your name when provided. We use these to create your patient account, recognize returning sign-ins, display your account name and connect signed-in appointment requests to your history. Booking contact details are collected separately. We do not receive your Google password or request access to Gmail, Drive, contacts or calendar.

Storage and access
Your account identifier, email and name are stored in Cloudflare D1 with an internal patient ID and creation date. Google profile photos and authentication tokens are not saved in the account database. Tokens are processed temporarily to verify sign-in. Patient sessions last up to seven days; signing out ends the current session, not the account or appointments. Account-data access is limited to the treating doctor and specifically authorized clinic staff/operators.

Service providers
Google provides authentication; Cloudflare hosts the website, backend and database. The sign-in implementation does not send appointment details to Google. If you enable optional notifications, we store the device subscription endpoint, encryption keys and language linked to your account. Your browser/platform push provider processes delivery requests carrying encrypted event type, language, navigation link and event identifier. Doctor notification links include an internal appointment identifier. Notification payloads omit patient names, phone numbers and medical details. Disclosures may also be made where required by applicable law.

Retention and requests
Google-linked account data is kept while the account is active. For a verified deletion request, the clinic targets action within 30 calendar days. Appointment-request data is to be deleted or de-identified 12 months after its recorded completed, declined or cancelled status. Accepted does not mean completed. Unknown historical final dates are not invented; those records require individual review. Records needed for pending appointments, unresolved complaints/disputes or applicable legal requirements may be retained for those purposes. These are clinic-managed procedures, not a claim of automatic expiry.

Privacy contact and backups
Use the phone or WhatsApp on our Contact page for access, correction or deletion requests. The clinic verifies identity through registered email/phone, or the guest's private booking link. Never send passwords or TOTP codes. The target is acknowledgement within seven working days and action within 30 calendar days, subject to the stated exceptions. Encrypted backups are for recovery. Deleted information may remain until its backup is replaced or removed during routine rotation; no fixed backup-expiry period is promised.`,
  hi:`Google से साइन इन
IntimaYucare को आपके Google खाते की पहचान संख्या, ईमेल, ईमेल सत्यापित होने की पुष्टि और उपलब्ध होने पर नाम मिलता है। इनसे मरीज़ खाता बनाया जाता है, अगली बार उसी खाते को पहचाना जाता है, नाम दिखाया जाता है और लॉग इन करके भेजे गए अपॉइंटमेंट अनुरोध हिस्ट्री से जोड़े जाते हैं। बुकिंग के संपर्क विवरण अलग लिए जाते हैं। हमें आपका Google पासवर्ड नहीं मिलता और हम Gmail, Drive, संपर्कों या कैलेंडर की अनुमति नहीं माँगते।

जानकारी रखना और पहुँच
खाते की पहचान संख्या, ईमेल और नाम Cloudflare D1 में आंतरिक मरीज़ पहचान संख्या और खाता बनने की तारीख के साथ रहते हैं। Google प्रोफ़ाइल फ़ोटो और प्रमाणीकरण टोकन खाते के डेटाबेस में नहीं रखे जाते। साइन-इन जाँचने के लिए टोकन अस्थायी रूप से प्रोसेस होते हैं। मरीज़ का सत्र अधिकतम सात दिन रहता है। साइन आउट से मौजूदा सत्र समाप्त होता है, खाता या अपॉइंटमेंट नहीं मिटते। खाते की जानकारी तक पहुँच इलाज करने वाले डॉक्टर और विशेष रूप से अधिकृत क्लिनिक कर्मचारियों/संचालकों तक सीमित है।

सेवा प्रदाता
Google पहचान जाँच उपलब्ध कराता है। Cloudflare वेबसाइट, बैकएंड और डेटाबेस होस्ट करता है। साइन-इन का कोड अपॉइंटमेंट विवरण Google को नहीं भेजता। वैकल्पिक नोटिफिकेशन चालू करने पर डिवाइस का सब्सक्रिप्शन पता, एन्क्रिप्शन कुंजियाँ और भाषा आपके खाते से जुड़कर रखे जाते हैं। ब्राउज़र/प्लेटफ़ॉर्म पुश प्रदाता एन्क्रिप्टेड घटना का प्रकार, भाषा, पेज लिंक और घटना पहचान वाली डिलीवरी प्रोसेस करता है। डॉक्टर के नोटिफिकेशन लिंक में आंतरिक अपॉइंटमेंट पहचान होती है। संदेश में मरीज़ का नाम, फ़ोन या चिकित्सा विवरण नहीं होता। लागू कानून के अनुसार आवश्यक जानकारी भी दी जा सकती है।

अवधि और अनुरोध
Google से जुड़े खाते की जानकारी खाता सक्रिय रहने तक रखी जाती है। सत्यापित deletion अनुरोध पर क्लिनिक का लक्ष्य 30 कैलेंडर दिनों में कार्रवाई है। अपॉइंटमेंट अनुरोध की जानकारी दर्ज पूर्ण, अस्वीकृत या रद्द स्थिति के 12 महीने बाद हटाई या पहचान-रहित की जानी है। स्वीकृत का अर्थ पूर्ण नहीं है। अज्ञात पुराने अंतिम समय बनाए नहीं जाते; उन रिकॉर्ड की व्यक्तिगत समीक्षा ज़रूरी है। लंबित अपॉइंटमेंट, अनसुलझी शिकायत/विवाद या लागू कानूनी आवश्यकता के लिए ज़रूरी रिकॉर्ड उसी उद्देश्य से रखे जा सकते हैं। ये क्लिनिक द्वारा सँभाली जाने वाली प्रक्रियाएँ हैं, अपने-आप जानकारी मिटने का दावा नहीं।

गोपनीयता संपर्क और बैकअप
जानकारी देखने, सुधारने या हटाने के अनुरोध के लिए संपर्क पेज के फ़ोन या WhatsApp का उपयोग करें। पहचान पंजीकृत ईमेल/फ़ोन या अतिथि के निजी बुकिंग लिंक से जाँची जाती है। पासवर्ड या TOTP कोड कभी न भेजें। लक्ष्य सात कार्यदिवस में अनुरोध मिलने की पुष्टि और बताए गए अपवादों के अधीन 30 कैलेंडर दिनों में कार्रवाई है। एन्क्रिप्टेड बैकअप रिकवरी के लिए हैं। हटाई गई जानकारी बैकअप बदलने या नियमित रोटेशन में हटने तक उसमें रह सकती है; बैकअप समाप्त होने की निश्चित अवधि का वादा नहीं है।`,
}
export const contactPrivacyLabel={en:'Contact page',hi:'संपर्क पेज'}
export function withGooglePrivacy(legal:Clinic['legal']):Clinic['legal']{
  return legal.map((entry,index)=>index!==0?entry:{...entry,detail:{
    en:entry.detail.en.includes(googlePrivacy.en)?entry.detail.en:entry.detail.en+'\n\n'+googlePrivacy.en,
    hi:entry.detail.hi.includes(googlePrivacy.hi)?entry.detail.hi:entry.detail.hi+'\n\n'+googlePrivacy.hi,
  }})
}
