import {createInstance} from 'i18next'
import type {Lang} from '../../shared/clinic'

const text=`home|Home|मुखपृष्ठ
doctor|Our Doctors|हमारे डॉक्टर
doctorProfileOne|Doctor profile 1|डॉक्टर परिचय 1
doctorProfileTwo|Doctor profile 2|डॉक्टर परिचय 2
doctorName|Doctor name|डॉक्टर का नाम
doctorDetailsPending|The clinic will publish this doctor's verified profile here.|क्लिनिक यहाँ डॉक्टर की सत्यापित जानकारी प्रकाशित करेगा।
services|Services|सेवाएँ
men|Men|पुरुष
women|Women|महिलाएँ
couples|Couples|दंपति
serviceCategories|Consultation categories|परामर्श की श्रेणियाँ
serviceCategory|Category|श्रेणी
serviceReview|Suggested consultation topics: review and edit the bilingual titles and descriptions before publishing. These are not promises of diagnosis, treatment or results.|सुझाए गए परामर्श विषय: प्रकाशित करने से पहले हिन्दी और अंग्रेज़ी नामों तथा विवरणों की समीक्षा करें। ये निदान, उपचार या परिणामों का वादा नहीं हैं।
serviceRequiredHint|Titles and short descriptions are required in both English and Hindi. Detailed descriptions are optional. Complete the current entry before adding another in this category.|शीर्षक और छोटे विवरण अंग्रेज़ी तथा हिन्दी दोनों में भरें। विस्तृत विवरण वैकल्पिक हैं। इसी श्रेणी में अगली सेवा जोड़ने से पहले मौजूदा जानकारी पूरी करें।
serviceFieldRequired|This field is required.|यह जानकारी भरना ज़रूरी है।
serviceFieldsInvalid|Complete the required English and Hindi service fields and check the category limit.|सेवाओं की ज़रूरी अंग्रेज़ी और हिन्दी जानकारी पूरी करें और श्रेणी की सीमा जाँचें।
serviceCategoryLimit|Maximum services per category:|हर श्रेणी में सेवाओं की अधिकतम संख्या:
servicesEmpty|No consultation topics are published in this category yet.|इस श्रेणी में अभी परामर्श के विषय प्रकाशित नहीं हुए हैं।
hours|Clinic Hours|क्लिनिक का समय
contact|Contact|संपर्क
faq|FAQs|आम सवाल
privacy|Privacy & Terms|गोपनीयता और शर्तें
book|Book Appointment|अपॉइंटमेंट बुक करें
login|Sign in|लॉग इन करें
loginIntro|View your appointment history and updates.|अपनी अपॉइंटमेंट हिस्ट्री और अपडेट देखें।
loginGuest|Guest appointment booking is also available.|बिना खाते के भी अपॉइंटमेंट बुक कर सकते हैं।
navLogin|Login|लॉग इन
navAccount|My Account|मेरा खाता
doctor-login|Doctor sign in|डॉक्टर लॉग इन
googleContinue|Continue with Google|Google से जारी रखें
googleUnavailable|Google sign-in is unavailable right now. You can still book as a guest.|Google लॉग इन अभी उपलब्ध नहीं है। आप बिना खाते के अपॉइंटमेंट बुक कर सकते हैं।
googleCancelled|Google sign-in was cancelled.|Google लॉग इन रद्द हो गया।
googleFailed|Could not sign in with Google. Please try again.|Google से लॉग इन नहीं हो सका। फिर कोशिश करें।
setup|Doctor setup|डॉक्टर खाता बनाएँ
portal|My account|मेरा खाता
dashboard|Doctor dashboard|डॉक्टर डैशबोर्ड
guest|Your appointment request|आपका अपॉइंटमेंट अनुरोध
menu|Menu|मेनू
help|Help & accessibility|मदद और सुगम्यता
skipMain|Skip to content|मुख्य जानकारी पर जाएँ
label|AYURVEDIC DOCTOR & WELLNESS CLINIC|आयुर्वेदिक डॉक्टर और स्वास्थ्य क्लिनिक
guestBooking|Guest booking available|बिना खाते के भी बुक करें
bilingual|English & Hindi support|अंग्रेज़ी और हिन्दी में
visit|PLAN YOUR VISIT|मुलाकात की योजना
visitTitle|How can we help you?|हम आपकी कैसे मदद कर सकते हैं?
servicesSub|Consultations for sexual and reproductive health.|यौन और प्रजनन स्वास्थ्य के लिए परामर्श।
homeSeo|Explore IntimaYucare’s Ayurvedic consultation services for men, women and couples, and request an appointment online.|पुरुषों, महिलाओं और दंपतियों के लिए IntimaYucare की आयुर्वेदिक परामर्श सेवाएँ जानें और ऑनलाइन अपॉइंटमेंट का अनुरोध करें।
doctorSub|Get to know our Ayurvedic doctors.|हमारे आयुर्वेदिक डॉक्टरों के बारे में जानें।
hoursSub|Check our timings and consultation fees.|क्लिनिक का समय और परामर्श शुल्क देखें।
contactSub|Find out how to reach the clinic.|क्लिनिक से संपर्क करने का तरीका जानें।
contactSeo|Contact IntimaYucare by phone or WhatsApp.|फ़ोन या WhatsApp से IntimaYucare से संपर्क करें।
primaryContact|Primary Contact Number|मुख्य संपर्क नंबर
secondaryContact|Secondary Contact Number|दूसरा संपर्क नंबर
callNow|Call Now|अभी फ़ोन करें
whatsAppChat|Chat on WhatsApp|WhatsApp पर चैट करें
contactNumbersPending|The clinic’s contact numbers have not been published yet.|क्लिनिक के संपर्क नंबर अभी उपलब्ध नहीं हैं।
contactNumberHint|Begin with + and the country code. Leave a field blank to hide its card.|नंबर की शुरुआत + और देश कोड से करें। कार्ड छिपाने के लिए फ़ील्ड खाली छोड़ें।
contactNumberInvalid|Enter a phone number beginning with + and the country code, with 8 to 15 digits in total.|+ और देश कोड से शुरू होने वाला फ़ोन नंबर डालें, जिसमें कुल 8 से 15 अंक हों।
guideContact|Choose Call Now to open your phone dialer, or Chat on WhatsApp to message the number shown.|फ़ोन लगाने के लिए अभी फ़ोन करें चुनें, या दिए गए नंबर पर संदेश भेजने के लिए WhatsApp पर चैट करें चुनें।
contactClinic|Contact Clinic|क्लिनिक से संपर्क करें
arrange|PLANNING YOUR VISIT|अपनी मुलाकात तय करें
three|Request a visit in three steps|तीन चरणों में मुलाकात का अनुरोध करें
choose|Choose a date and time|तारीख और समय चुनें
chooseInfo|Pick a preferred time during consultation hours.|परामर्श के समय में अपनी सुविधा का समय चुनें।
detail|Share your contact details|अपनी संपर्क जानकारी दें
detailInfo|Enter your name and a mobile number so the clinic can reach you.|अपना नाम और मोबाइल नंबर दें ताकि क्लिनिक आपसे संपर्क कर सके।
confirm|Wait for confirmation|पुष्टि का इंतज़ार करें
confirmInfo|The clinic reviews your request before confirming the visit.|मुलाकात की पुष्टि से पहले क्लिनिक आपका अनुरोध देखेगा।
about|About Ayurveda|आयुर्वेद के बारे में
aboutText|Ayurveda is a traditional system of health care originating in India. A consultation gives you time to discuss your needs with your doctor.|आयुर्वेद भारत की एक पारंपरिक स्वास्थ्य पद्धति है। परामर्श में आप अपनी ज़रूरतों पर डॉक्टर से बात कर सकते हैं।
why|Why choose IntimaYucare?|IntimaYucare क्यों चुनें?
consultations|Consultation hours|परामर्श का समय
opening|Opening hours|खुलने का समय
closed|Closed|बंद
holidays|Holidays and leave|छुट्टियाँ
breaks|Breaks|अवकाश
none|None listed|कोई सूचना नहीं
fee|Consultation fee|परामर्श शुल्क
feeUnknown|Ask the clinic|क्लिनिक से पूछें
email|Email|ईमेल
qualification|Qualifications|योग्यता
registration|Professional registration|पेशेवर पंजीकरण
experience|Experience|अनुभव
specialty|Specialization|विशेषज्ञता
approach|Consultation approach|परामर्श का तरीका
achievement|Achievements|उपलब्धियाँ
photoPending|Doctor photo pending verification|डॉक्टर की फ़ोटो की पुष्टि बाकी है
more|Learn more|और जानें
install|Install IntimaYucare|IntimaYucare इंस्टॉल करें
installInfo|Select Install from the address bar or browser menu. On iPhone, use Share, then Add to Home Screen.|पता बार या मेनू से इंस्टॉल चुनें। iPhone पर शेयर से होम स्क्रीन पर जोड़ें चुनें।
notFound|Page not found|पेज नहीं मिला
textSize|Text size|अक्षरों का आकार
normal|Standard|सामान्य
large|Large|बड़ा
largest|Extra large|बहुत बड़ा
theme|Color theme|रंग थीम
light|Light|हल्की
dark|Dark|गहरी
contrast|High contrast|ज़्यादा कंट्रास्ट
tour|Start guided tour|वेबसाइट गाइड शुरू करें
tourOffer|Need help getting started?|शुरू करने में मदद चाहिए?
tourSkip|Skip tour|गाइड छोड़ें
finish|Finish|पूरा करें
close|Close|बंद करें
tourHome|Select Book Appointment to start a request. You can book as a guest.|अपॉइंटमेंट बुक करें चुनें। बिना खाते के भी बुक कर सकते हैं।
tourNav|Open the menu to choose English or Hindi.|अंग्रेज़ी या हिन्दी चुनने के लिए मेनू खोलें।
tourHelp|Open Help any time to adjust text size and colors or start a guided tour.|अक्षरों का आकार और रंग बदलने या वेबसाइट गाइड चलाने के लिए मदद खोलें।
guideName|Enter your full name here.|यहाँ अपना पूरा नाम लिखें।
guideMobile|Enter a mobile number the clinic can use to reach you.|वह मोबाइल नंबर भरें जिस पर क्लिनिक आपसे संपर्क कर सके।
guideNext|Select Continue to move to the next step.|अगले चरण के लिए आगे बढ़ें चुनें।
guideSubmit|Select Send appointment request after reviewing your details and giving consent.|जानकारी जाँचने और सहमति देने के बाद अपॉइंटमेंट अनुरोध भेजें चुनें।
step1|Enter your name and mobile number. Email is optional.|अपना नाम और मोबाइल नंबर दें। ईमेल देना ज़रूरी नहीं है।
step2|Select your preferred date and time.|अपनी पसंद की तारीख और समय चुनें।
step3|Check your details and read the privacy notice before submitting.|भेजने से पहले जानकारी जाँचें और गोपनीयता सूचना पढ़ें।
patientInfo|Your details|आपकी जानकारी
preference|Preferred time|पसंदीदा समय
review|Review & send|जाँचें और भेजें
name|Full name|पूरा नाम
mobile|Mobile number|मोबाइल नंबर
optional|optional|वैकल्पिक
date|Preferred date|पसंदीदा तारीख
time|Preferred time|पसंदीदा समय
timeHint|Times follow clinic hours in India. The clinic confirms requests individually.|समय भारत में क्लिनिक के समय के अनुसार है। क्लिनिक हर अनुरोध की पुष्टि करता है।
noHours|Choose another date. The clinic has no consultation hours on this date.|दूसरी तारीख चुनें। इस तारीख को परामर्श नहीं होता है।
selectTime|Select a time|समय चुनें
next|Continue|आगे बढ़ें
prev|Back|पीछे जाएँ
consent|I agree to the patient data consent and privacy policy.|मैं मरीज़ की जानकारी के लिए सहमति और गोपनीयता नीति से सहमत हूँ।
submit|Send appointment request|अपॉइंटमेंट अनुरोध भेजें
sending|Please wait…|कृपया इंतज़ार करें…
received|Your request was received|आपका अनुरोध मिल गया है
pendingNote|The clinic will review your preference. Check your account or saved private link for the decision.|क्लिनिक आपकी पसंद देखेगा। फ़ैसला अपने खाते या निजी लिंक पर देखें।
patientPendingNote|The clinic will review your appointment request. Check its status in Appointment History.|क्लिनिक आपके अपॉइंटमेंट अनुरोध की समीक्षा करेगा। उसका स्टेटस अपॉइंटमेंट हिस्ट्री में देखें।
bookingEnableNotifications|Enable notifications for quick updates|जल्दी अपडेट पाने के लिए नोटिफिकेशन चालू करें
bookingNotificationsEnabled|Notifications are enabled on this device. You can also check updates in Appointment History.|इस डिवाइस पर नोटिफिकेशन चालू हैं। अपडेट अपॉइंटमेंट हिस्ट्री में भी देख सकते हैं।
bookingNotificationsUnknown|Could not check notification status on this device. Review it in your account’s Notifications section.|इस डिवाइस के नोटिफिकेशन का स्टेटस जाँचा नहीं जा सका। अपने खाते के नोटिफिकेशन सेक्शन में देखें।
guestLink|Save your private link|अपना निजी लिंक सहेजें
guestWarning|Anyone with the link can view or cancel your request. Keep it private.|जिसके पास यह लिंक है, वह अनुरोध देख या रद्द कर सकता है। इसे निजी रखें।
copy|Copy link|लिंक कॉपी करें
openLink|Open private link|निजी लिंक खोलें
copied|Copied|कॉपी हो गया
identifier|Email or mobile number|ईमेल या मोबाइल नंबर
password|Password|पासवर्ड
passwordHint|Use at least 12 characters.|कम से कम 12 अक्षर इस्तेमाल करें।
confirmPassword|Confirm password|पासवर्ड की पुष्टि करें
showPassword|Show password|पासवर्ड दिखाएँ
hidePassword|Hide password|पासवर्ड छिपाएँ
authCode|Authenticator or recovery code|ऑथेंटिकेटर या रिकवरी कोड
bootstrap|Setup key|सेटअप कुंजी
authSetup|Add this key to your authenticator as a time-based account. Enter the current six-digit code.|इस कुंजी को ऑथेंटिकेटर में समय-आधारित खाते के रूप में डालें। मौजूदा छह अंकों का कोड भरें।
recoveryCodes|Save these single-use recovery codes in a secure place.|एक बार इस्तेमाल होने वाले इन कोड को सुरक्षित जगह रखें।
logout|Sign out|लॉग आउट करें
welcome|Welcome|स्वागत है
historyShortcut|Appointment History|अपॉइंटमेंट हिस्ट्री
notificationsShortcut|Notifications|नोटिफिकेशन
pushOptional|Device notifications are optional. You can book an appointment without enabling them.|डिवाइस नोटिफिकेशन वैकल्पिक हैं। इन्हें चालू किए बिना भी आप अपॉइंटमेंट बुक कर सकते हैं।
history|Appointment history|अपॉइंटमेंट इतिहास
notifications|Notifications|सूचनाएँ
pushDoctorEnable|Enable Notifications|सूचनाएँ चालू करें
pushTest|Send Test Notification|परीक्षण सूचना भेजें
pushPermission|Browser permission|ब्राउज़र की अनुमति
pushGranted|Allowed|अनुमति है
pushDenied|Blocked. Enable notifications in browser settings.|अनुमति नहीं है। ब्राउज़र की सेटिंग में सूचनाएँ चालू करें।
pushDefault|Not requested|अभी अनुमति नहीं माँगी गई
pushDeviceStatus|This device|यह डिवाइस
pushSubscribed|Subscribed|सूचनाएँ चालू हैं
pushUnsubscribed|Not subscribed|सूचनाएँ बंद हैं
pushUnsupported|Push notifications are unavailable in this browser or installation mode.|इस ब्राउज़र या इंस्टॉलेशन में पुश सूचनाएँ उपलब्ध नहीं हैं।
pushNotConfigured|The clinic’s push notification configuration is pending.|क्लिनिक की पुश सूचना सेटिंग अभी बाकी है।
pushServiceUnavailable|Your browser could not register with its push service. In Brave, open Settings → Privacy and security, enable “Use Google services for push messaging”, and relaunch the browser. Then try again. If already enabled, check your internet connection and browser push settings.|ब्राउज़र अपनी पुश सेवा से जुड़ नहीं सका। Brave में Settings → Privacy and security खोलें, “Use Google services for push messaging” चालू करें और ब्राउज़र दोबारा शुरू करें। फिर कोशिश करें। यह पहले से चालू हो तो इंटरनेट कनेक्शन और ब्राउज़र की पुश सेटिंग जाँचें।
pushKeyInvalid|The clinic’s push public key is invalid. Ask the administrator to check the configured VAPID key format.|क्लिनिक की पुश सार्वजनिक कुंजी सही नहीं है। व्यवस्थापक से VAPID कुंजी का प्रारूप जाँचने को कहें।
pushStateInvalid|The browser could not use this push registration. Reload the page and try again. If it persists, ask the administrator to check the service worker and existing subscription key.|ब्राउज़र इस पुश पंजीकरण का उपयोग नहीं कर सका। पेज फिर लोड करके कोशिश करें। समस्या बनी रहे तो व्यवस्थापक से सर्विस वर्कर और मौजूदा सदस्यता की कुंजी जाँचने को कहें।
pushPermissionRequired|The browser blocked push registration. Allow notifications for this site in browser settings and check device notification permissions.|ब्राउज़र ने पुश पंजीकरण रोका है। ब्राउज़र की सेटिंग में इस साइट की सूचनाओं को अनुमति दें और डिवाइस की सूचना अनुमतियाँ जाँचें।
pushTestQueued|The push service accepted the test. Check this device’s notifications.|पुश सेवा ने परीक्षण स्वीकार किया। इस डिवाइस की सूचनाएँ देखें।
pushTestFailed|The push service could not accept the test. Try enabling notifications again.|पुश सेवा परीक्षण स्वीकार नहीं कर सकी। सूचनाएँ फिर चालू करने की कोशिश करें।
pushAllAppointments|Show all appointments|सभी अपॉइंटमेंट देखें
pushInstallHelp|Enable notifications on each device. On iPhone or iPad, add IntimaYucare to the Home Screen, open the installed app, then enable notifications. On Windows or Android, allow notifications in your browser. Delivery also depends on device and browser settings.|हर डिवाइस पर सूचनाएँ चालू करें। iPhone या iPad पर IntimaYucare को होम स्क्रीन पर जोड़ें, इंस्टॉल ऐप खोलें और सूचनाएँ चालू करें। Windows या Android पर ब्राउज़र में अनुमति दें। सूचनाएँ मिलने के लिए डिवाइस और ब्राउज़र की सेटिंग भी सही होनी चाहिए।
noBookings|You have no appointment requests yet.|अभी कोई अपॉइंटमेंट अनुरोध नहीं है।
cancel|Cancel appointment|अपॉइंटमेंट रद्द करें
cancelConfirm|Cancel this appointment?|यह अपॉइंटमेंट रद्द करें?
keep|Go back|वापस जाएँ
pending|Awaiting review|समीक्षा बाकी है
accepted|Accepted|स्वीकृत
declined|Declined|अस्वीकृत
cancelled|Cancelled|रद्द
pushWorkerUnavailable|Notification service worker is not ready. Reload the page while online and try again.|सूचनाओं का सर्विस वर्कर तैयार नहीं है। इंटरनेट चालू रखकर पेज फिर लोड करें और कोशिश करें।
pushAppPermissionRequired|Notifications are blocked for the installed app. On Android, check App info → Notifications for IntimaYucare and its browser, allow notifications, then reopen the app and try again.|इंस्टॉल ऐप की सूचनाएँ बंद हैं। Android में IntimaYucare और उसके ब्राउज़र के App info → Notifications में अनुमति दें। फिर ऐप दोबारा खोलकर कोशिश करें।
pushPermissionDismissed|Notification permission was not granted. You can enable it later.|सूचनाओं की अनुमति नहीं दी गई। आप इसे बाद में चालू कर सकते हैं।
pushServerError|Could not save notification settings on the server. Please try again.|सर्वर पर सूचना सेटिंग सहेजी नहीं जा सकी। फिर कोशिश करें।
pushAccountConflict|This browser is subscribed to another account. Use a separate browser profile for this account.|यह ब्राउज़र दूसरे खाते की सूचनाओं से जुड़ा है। इस खाते के लिए अलग ब्राउज़र प्रोफ़ाइल इस्तेमाल करें।
pushEnabled|Device notifications enabled.|डिवाइस नोटिफिकेशन चालू हो गए हैं।
pushDisabled|Device notifications disabled.|डिवाइस नोटिफिकेशन बंद हो गए हैं।
pushEnable|Enable device notifications|डिवाइस सूचनाएँ चालू करें
pushDisable|Disable device notifications|डिवाइस सूचनाएँ बंद करें
pushFallback|Appointment updates are available here. Device notifications require a supported browser and clinic configuration.|अपॉइंटमेंट की जानकारी यहाँ मिलेगी। डिवाइस सूचनाओं के लिए समर्थित ब्राउज़र और क्लिनिक की सेटिंग चाहिए।
update|Appointment request updated|अपॉइंटमेंट अनुरोध में बदलाव
overview|Overview|सारांश
requests|Appointments|अपॉइंटमेंट
calendar|Calendar|कैलेंडर
schedule|Schedule|समय-सारणी
website|Website content|वेबसाइट की जानकारी
audit|Activity log|गतिविधि रिकॉर्ड
tools|Clinic tools|क्लिनिक के उपकरण
today|Today|आज
upcoming|Upcoming|आने वाले
search|Search by name or mobile|नाम या मोबाइल से खोजें
from|From|शुरू
to|To|अंत
all|All states|सभी स्थितियाँ
state|State|स्थिति
filter|Apply filters|फ़िल्टर लगाएँ
export|Export filtered CSV|फ़िल्टर किया CSV डाउनलोड करें
accept|Accept|स्वीकार करें
decline|Decline|अस्वीकार करें
actionConfirm|Confirm this appointment change?|अपॉइंटमेंट में बदलाव की पुष्टि करें?
walkIn|Add walk-in|बिना बुकिंग की मुलाकात जोड़ें
walkConsent|I recorded the patient’s consent.|मैंने मरीज़ की सहमति दर्ज की है।
saved|Saved|सहेज दिया गया
save|Save changes|बदलाव सहेजें
add|Add|जोड़ें
remove|Remove|हटाएँ
duration|Consultation duration (minutes)|परामर्श की अवधि (मिनट)
cancelHours|Cancellation notice (hours)|रद्द करने से पहले का समय (घंटे)
clinicName|Clinic name|क्लिनिक का नाम
address|Address|पता
city|City|शहर
heading|Home headline|मुखपृष्ठ शीर्षक
intro|Home introduction|मुखपृष्ठ परिचय
notice|Clinic notice|क्लिनिक सूचना
seo|Search description|खोज का विवरण
biography|Biography|जीवन परिचय
photo|Verified photo URL (HTTPS)|सत्यापित फ़ोटो का HTTPS लिंक
phone|Clinic phone|क्लिनिक का फ़ोन
waNumber|WhatsApp number with country code|देश कोड सहित WhatsApp नंबर
title|Title|शीर्षक
summary|Short description|छोटा विवरण
description|Description|विवरण
consentVersion|Consent version|सहमति संस्करण
legalVersionHint|Change the consent version when updating legal text.|कानूनी जानकारी बदलने पर सहमति का संस्करण बदलें।
retention|Data retention|जानकारी रखने की अवधि
retentionText|Preview only: final records become eligible 12 months after their recorded final status. Active records, holds and unreviewed legacy records are excluded. Nothing is deleted.|केवल पूर्वावलोकन: दर्ज अंतिम स्थिति के 12 महीने बाद रिकॉर्ड पात्र होते हैं। सक्रिय, होल्ड वाले और बिना समीक्षा के पुराने रिकॉर्ड अलग रहते हैं। कुछ नहीं मिटाया जाता।
purge|Delete older records|पुराने रिकॉर्ड हटाएँ
backup|Encrypted backups|एन्क्रिप्ट किए गए बैकअप
backupInfo|An authorized Cloudflare operator can export, encrypt, and restore the database using the project’s backup guide.|अधिकृत Cloudflare ऑपरेटर गाइड से डेटाबेस निर्यात, एन्क्रिप्ट और बहाल कर सकता है।
captcha|Complete the security check and try again.|सुरक्षा जाँच पूरी करके फिर कोशिश करें।
invalid|Check the entered details and try again.|दी गई जानकारी जाँचें और फिर कोशिश करें।
credentials|Check your sign-in details or code.|लॉग इन की जानकारी या कोड जाँचें।
twoFactor|Enter your authenticator or recovery code to sign in.|लॉग इन के लिए ऑथेंटिकेटर या रिकवरी कोड भरें।
accountExists|This account cannot be created. Try signing in or contact the clinic.|खाता नहीं बन सका। लॉग इन करें या क्लिनिक से संपर्क करें।
appointmentUpdated|Appointment status updated.|अपॉइंटमेंट की स्थिति अपडेट हो गई।
seoServices|Browse IntimaYucare consultation topics for men, women and couples, and choose an online appointment request.|IntimaYucare में पुरुषों, महिलाओं और दंपतियों के लिए परामर्श विषय देखें और ऑनलाइन अपॉइंटमेंट का अनुरोध करें।
seoFaq|Find answers about appointments and clinic services at IntimaYucare.|IntimaYucare में अपॉइंटमेंट और क्लिनिक सेवाओं से जुड़े सवालों के जवाब जानें।
seoPrivacy|Read IntimaYucare’s privacy policy and terms of website use.|IntimaYucare की गोपनीयता नीति और वेबसाइट उपयोग की शर्तें पढ़ें।
scheduleError|That time is outside current consultation hours. Choose a different time.|वह समय मौजूदा परामर्श समय में नहीं है। दूसरा समय चुनें।
conflict|This request conflicts with another change or appointment. Refresh and review the schedule.|इस अनुरोध का किसी बदलाव या अपॉइंटमेंट से टकराव है। पेज ताज़ा करके समय देखें।
duplicate|The request already exists or changed.|अनुरोध पहले से है या बदल गया है।
cancelWindow|Online cancellation is closed. Contact the clinic.|ऑनलाइन रद्द करने का समय निकल गया है। क्लिनिक से संपर्क करें।
origin|Reload this page before trying again.|फिर कोशिश करने से पहले पेज ताज़ा करें।
rate|Too many attempts. Wait a few minutes and try again.|बहुत ज़्यादा कोशिशें हुईं। कुछ मिनट बाद फिर कोशिश करें।
unavailable|The service is temporarily unavailable. Try again shortly.|सेवा अभी उपलब्ध नहीं है। थोड़ी देर बाद फिर कोशिश करें।
unauthorized|Sign in with the correct account to continue.|आगे बढ़ने के लिए सही खाते से लॉग इन करें।
missing|We couldn’t find that item.|यह जानकारी नहीं मिली।
offline|Check your internet connection and try again.|इंटरनेट कनेक्शन जाँचकर फिर कोशिश करें।
consentChanged|Check the current consent version and policy before continuing.|आगे बढ़ने से पहले सहमति का मौजूदा संस्करण और नीति जाँचें।
exportRange|Choose a smaller date range to export.|डाउनलोड के लिए तारीखों का छोटा दायरा चुनें।
mismatch|The passwords must match.|दोनों पासवर्ड एक जैसे होने चाहिए।
previousPage|Previous page|पिछला पेज
nextPage|Next page|अगला पेज
month|Month|महीना
week|Week|सप्ताह
completed|Completed|पूर्ण
markCompleted|Mark as completed|पूर्ण के रूप में दर्ज करें
completionConfirm|Confirm this appointment is completed? The completion time will be recorded now.|क्या यह अपॉइंटमेंट पूर्ण हो गया है? पूर्ण होने का समय अभी दर्ज होगा।
completedAt|Completed at|पूर्ण होने का समय
finalStatusAt|Final status recorded at|अंतिम स्थिति दर्ज होने का समय
legalHold|Legal retention hold|कानूनी कारण से रिकॉर्ड रखें
unresolvedIssue|Unresolved complaint or dispute|अनसुलझी शिकायत या विवाद
retentionPreview|Preview retention report|रिकॉर्ड अवधि की रिपोर्ट देखें
retentionScanned|Records reviewed|जाँचे गए रिकॉर्ड
retentionPartial|Partial report; review the remaining records separately.|यह आंशिक रिपोर्ट है; बाकी रिकॉर्ड अलग से जाँचें।
retentionActive|Active appointment; clock not started|सक्रिय अपॉइंटमेंट; अवधि शुरू नहीं हुई
retentionLegacy|No verified final timestamp; individual review needed|सत्यापित अंतिम समय नहीं; व्यक्तिगत समीक्षा ज़रूरी
retentionRelated|Related active appointment|संबंधित सक्रिय अपॉइंटमेंट
retentionNotDue|Retention period not reached|रिकॉर्ड रखने की अवधि बाकी है
retentionEligible|Eligible for review; not deleted|समीक्षा के लिए पात्र; मिटाया नहीं गया
retentionNoPurge|Dry run only. No records were deleted.|केवल पूर्वावलोकन। कोई रिकॉर्ड नहीं मिटाया गया।
day|Day|दिन`
type KeyAt<Row> = Row extends `${infer Key}|${string}` ? Key : never
type Keys<Rows, Acc = never> = Rows extends `${infer First}\n${infer Rest}` ? Keys<Rest, Acc | KeyAt<First>> : Acc | KeyAt<Rows>
export type Word = Keys<typeof text>
const rows=text.split('\n').map(line=>line.split('|'))
const resources={en:{translation:Object.fromEntries(rows.map(([key,en])=>[key,en]))},hi:{translation:Object.fromEntries(rows.map(([key,,hi])=>[key,hi]))}}
const i18n=createInstance()
void i18n.init({resources,lng:'en',fallbackLng:'en',initAsync:false,interpolation:{escapeValue:false}})
// These bundled labels are immutable and have no runtime interpolation options.
// Keep each language separate so SSR requests and language switches cannot mix labels.
const translators={en:i18n.getFixedT('en'),hi:i18n.getFixedT('hi')}
const translations={en:new Map<Word,string>(),hi:new Map<Word,string>()}
export const tr=(lang:Lang,key:Word)=>{
  const cache=translations[lang]
  const cached=cache.get(key)
  if(cached!==undefined)return cached
  const translated=translators[lang](key)
  // Unknown keys retain i18next's fallback behavior without growing the cache.
  if(Object.hasOwn(resources.en.translation,key))cache.set(key,translated)
  return translated
}
export const errorWord=(error:string):Word=>error==='schedule'?'scheduleError':Object.hasOwn(resources.en.translation,error)?error as Word:'unavailable'
