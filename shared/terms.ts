import type {Clinic} from './validation'

// Owner-approved copy. Keep the existing Privacy Policy and consent version intact.
export const approvedTerms={
  en:`Appointment requests
Submitting the form sends an appointment request to the clinic. Your appointment is confirmed only after the clinic accepts it. Signed-in patients can check their status in Appointment History. Guests can use their saved private booking link.

Cancellation
You can cancel through Appointment History or your private booking link when the cancellation option is available. If it is unavailable, contact the clinic about your request. Check the appointment status after cancelling.

Using this website
Please provide accurate contact details so the clinic can manage your request. Use only your own account or an appointment link you are authorized to access. Keep guest booking links private, as anyone with the link may be able to view or cancel that request. Please do not misuse the website or attempt to access another person’s information.

Privacy
Read our Privacy Policy to understand how appointment and contact information is used. For questions about your information, use the clinic’s published contact details.`,
  hi:`अपॉइंटमेंट का अनुरोध
फ़ॉर्म भेजने पर क्लिनिक को अपॉइंटमेंट का अनुरोध मिलता है। क्लिनिक द्वारा स्वीकार किए जाने के बाद ही अपॉइंटमेंट की पुष्टि होती है। लॉग इन किए हुए मरीज़ अपॉइंटमेंट हिस्ट्री में स्टेटस देख सकते हैं। अतिथि अपना सहेजा हुआ निजी बुकिंग लिंक इस्तेमाल कर सकते हैं।

अपॉइंटमेंट रद्द करना
रद्द करने का विकल्प उपलब्ध होने पर अपॉइंटमेंट हिस्ट्री या निजी बुकिंग लिंक से अनुरोध रद्द कर सकते हैं। विकल्प उपलब्ध न हो तो अपने अनुरोध के बारे में क्लिनिक से संपर्क करें। रद्द करने के बाद अपॉइंटमेंट का स्टेटस जाँच लें।

वेबसाइट का उपयोग
कृपया सही संपर्क जानकारी दें, ताकि क्लिनिक आपका अनुरोध सँभाल सके। केवल अपना खाता या वह अपॉइंटमेंट लिंक खोलें जिसे इस्तेमाल करने की आपको अनुमति है। अतिथि बुकिंग लिंक निजी रखें—लिंक पाने वाला व्यक्ति अनुरोध देख या रद्द कर सकता है। वेबसाइट का दुरुपयोग न करें और किसी अन्य व्यक्ति की जानकारी तक पहुँचने की कोशिश न करें।

गोपनीयता
अपॉइंटमेंट और संपर्क जानकारी के उपयोग को समझने के लिए हमारी गोपनीयता नीति पढ़ें। अपनी जानकारी से जुड़े सवालों के लिए क्लिनिक के प्रकाशित संपर्क विवरण इस्तेमाल करें।`,
}
export const privacyLinkText={en:'Privacy Policy',hi:'गोपनीयता नीति'}

// Content lives in D1 JSON. Adapt only the known old Terms sentences on read;
// never issue a database write or overwrite a clinic's custom Terms language.
export function approvedLegacyTerms(legal:Clinic['legal']):Clinic['legal']{
  return legal.map((entry,index)=>{
    if(index!==1)return entry
    const en=['A request is subject to confirmation by the clinic.','Draft for clinic review. A request is subject to confirmation by the clinic.'].includes(entry.detail.en)
    const hi=['अनुरोध की पुष्टि क्लिनिक करता है।','क्लिनिक की समीक्षा के लिए मसौदा। अनुरोध की पुष्टि क्लिनिक करता है।'].includes(entry.detail.hi)
    return en||hi?{...entry,detail:{en:en?approvedTerms.en:entry.detail.en,hi:hi?approvedTerms.hi:entry.detail.hi}}:entry
  })
}
