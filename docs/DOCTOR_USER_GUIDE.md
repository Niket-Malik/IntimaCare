# Doctor guide

Appointment decisions show a loading state and localized result toast; see [production polish](PRODUCTION_POLISH.md#appointment-decisions).

IntimaYucare uses [the existing dashboard](https://intimayucare.com/en/dashboard), reached through the single authorized doctor account. After Phase 2, the owner will personally verify login and restore the correct existing doctor photos. Do not perform these as part of deployment smoke checks.

Website Content groups services into Men, Women and Couples. Edit each topic's English/Hindi title, short description and detail, then save. Both public service views read that same saved catalog. Women/Couples entries are suggested consultation topics for clinic review, not treatment or outcome promises. The service editor supports up to 12 entries per category. Titles and short descriptions must be filled in both English and Hindi; detailed descriptions are optional. Complete or remove the current blank entry to enable another Add in that category. The Why Choose copy is editable separately.

1. Open [Doctor Login (English)](https://intimayucare.com/en/doctor-login) or [हिन्दी](https://intimayucare.com/hi/doctor-login). Enter the clinic account and password, followed by the current authenticator code. If the authenticator is unavailable, use one saved recovery code. Store the remaining codes securely.
2. Open **Appointments** to search by name or mobile and filter by date or state. Accept, decline or cancel a request. Mark an accepted appointment completed only after the visit has actually occurred; review holds where needed. A conflicting accepted visit prevents acceptance. Check **Calendar** for day, week and month views. Calendar times show the clinic's India time.
3. Use **Add walk-in** after recording the patient's consent. Select a date and consultation time. Walk-ins count as accepted visits.
4. Use **Schedule** for working days, clinic and consultation hours, breaks, appointment duration, cancellation notice and leave. Review upcoming bookings before changing hours.
5. In **Website content**, use **Doctor profile 1** and **Doctor profile 2** to edit each public profile separately. Enter English and Hindi text and an HTTPS URL for each verified photo. Use the **Contact** group for public contact numbers with `+` and the country code. Each number is used for Call Now and WhatsApp. Leave a number blank to hide its card. Use **Website content** for services, FAQs, policies, notices and localized search text. Update the consent version when policies change.
6. Use filtered CSV export only within an approved clinic workflow. Store exports securely. **Activity log** shows recent administrative actions.
7. Use **Clinic tools → Preview retention report** for aggregate counts only. The application has no destructive cutoff action. Follow [retention procedures](RETENTION_IMPLEMENTATION.md) for separately authorized data handling.
8. Sign out on shared devices.

On each trusted device, open **Overview** or **Clinic tools**, select **Enable Notifications**, and allow browser permission. The panel shows this device's permission and subscription status. Use **Send Test Notification** to check delivery and **Disable device notifications** to unregister this device. Repeat with the same doctor account on other devices. An appointment alert opens the corresponding request after sign-in when required. Follow the iPhone/iPad home-screen instructions in the panel. See [notification setup](PUSH_NOTIFICATIONS.md) for troubleshooting and the live-device checklist.
