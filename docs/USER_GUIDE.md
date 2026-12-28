# Patient and doctor guide

## Doctor dashboard

One authorized doctor account manages both public profiles and the shared appointment system. Appointment actions display a loading state and a translated result message.

Website Content groups services into Men, Women and Couples. Edit each topic's English/Hindi title, short description and detail, then save. Both public service views read that same saved catalog. Women/Couples entries are suggested consultation topics for clinic review, not treatment or outcome promises. The service editor supports up to 12 entries per category. Titles and short descriptions must be filled in both English and Hindi; detailed descriptions are optional. Complete or remove the current blank entry to enable another Add in that category. The Why Choose copy is editable separately.

1. Open [Doctor Login (English)](https://intimayucare.com/en/doctor-login) or [हिन्दी](https://intimayucare.com/hi/doctor-login). Enter the clinic account and password, followed by the current authenticator code. If the authenticator is unavailable, use one saved recovery code. Store the remaining codes securely.
2. Open **Appointments** to search by name or mobile and filter by date or state. Accept, decline or cancel a request. Mark an accepted appointment completed only after the visit has actually occurred; review holds where needed. A conflicting accepted visit prevents acceptance. Check **Calendar** for day, week and month views. Calendar times show the clinic's India time.
3. Use **Add walk-in** after recording the patient's consent. Select a date and consultation time. Walk-ins count as accepted visits.
4. Use **Schedule** for working days, clinic and consultation hours, breaks, appointment duration, cancellation notice and leave. Review upcoming bookings before changing hours.
5. In **Website content**, use **Doctor profile 1** and **Doctor profile 2** to edit each public profile separately. Enter English and Hindi text and an HTTPS URL for each verified photo. Use the **Contact** group for public contact numbers with `+` and the country code. Each number is used for Call Now and WhatsApp. Leave a number blank to hide its card. Use **Website content** for services, FAQs, policies, notices and localized search text. Update the consent version when policies change.
6. Use filtered CSV export only within an approved clinic workflow. Store exports securely. **Activity log** shows recent administrative actions.
7. Use **Clinic tools → Preview retention report** for aggregate counts only. The application has no destructive cutoff action. Follow [retention procedures](SECURITY_GUIDE.md#retention-and-deletion) for separately authorized data handling.
8. Sign out on shared devices.

On each trusted device, open **Overview** or **Clinic tools**, select **Enable Notifications**, and allow browser permission. The panel shows this device's permission and subscription status. Use **Send Test Notification** to check delivery and **Disable device notifications** to unregister this device. Repeat with the same doctor account on other devices. An appointment alert opens the corresponding request after sign-in when required. Follow the iPhone/iPad home-screen instructions in the panel. See [notification setup](PUSH_NOTIFICATIONS.md) for troubleshooting .

## Patient account and booking

On Home or Services, choose Men, Women or Couples to view consultation topics. Men is selected initially. Tabs stay below the header within the service section. Keyboard users can use Left/Right, Home and End, then Tab into the panel. Every card opens the existing common booking form; no doctor or category selection is required to submit a request.

1. Choose **Book Appointment**, enter your name and mobile number, and choose a preferred date and time.
2. Review the fee and privacy notice. Agree to the consent text and send the request. The clinic reviews it before confirming.
3. If you booked as a guest, save the private link. Keep it in a safe place and avoid sharing it. If you signed in with Google, open the account control or **Appointment History** in the menu.
4. Use **Cancel appointment** where available. Contact the clinic if online cancellation is closed. Device notifications are optional.
5. Use **Help & accessibility** to adjust text size and colors or take a guided tour. Contact the clinic if you need help with an earlier appointment.

## हिन्दी

1. **अपॉइंटमेंट बुक करें** चुनें। अपना नाम, मोबाइल नंबर और पसंद की तारीख व समय भरें।
2. शुल्क और गोपनीयता सूचना देखें। सहमति देकर अनुरोध भेजें। क्लिनिक अनुरोध देखकर मुलाकात की पुष्टि करेगा।
3. बिना खाते के बुक किया है तो निजी लिंक सुरक्षित रखें। उसे किसी से साझा न करें। Google खाते से बुक किया है तो अपना खाता या मेनू में **अपॉइंटमेंट हिस्ट्री** खोलें।
4. उपलब्ध होने पर **अपॉइंटमेंट रद्द करें** चुनें। ऑनलाइन रद्द करने का समय निकल गया हो तो क्लिनिक से संपर्क करें। डिवाइस सूचनाएँ अपनी सुविधा से चालू करें।
5. **मदद और सुगम्यता** से अक्षरों का आकार और रंग बदलें या वेबसाइट गाइड चलाएँ। किसी पुराने अपॉइंटमेंट में मदद चाहिए तो क्लिनिक से संपर्क करें।

## Signed-in booking confirmation

Signed-in booking confirmation directs patients to Appointment History (`/en/portal#history` or `/hi/portal#history`) and does not mention or expose a guest private link. If this device is not subscribed, an optional quick-updates link opens the existing localized Notifications section (`#notifications`). Confirmed enabled devices show an enabled-state message instead. A failed status lookup is described as unknown and offers the Notifications section for review. This status check never requests permission or subscribes the device; enabling remains a separate user action in Account. Guest confirmation, private-link saving/opening and its existing text remain unchanged.
