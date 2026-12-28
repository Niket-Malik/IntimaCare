# Security and privacy

IntimaYucare production uses only `https://intimayucare.com`. The Pages service binding reaches a private Worker; unconfigured origins fail closed. Preserve all current secret names, TOTP wrapping material, password pepper, VAPID keys, session cookie identifiers and D1 data. No authentication setting or provider credential changed in Phase 2.

Doctor password authentication uses native Web Crypto, per-password salts and a separately stored production HMAC pepper. PBKDF2-SHA256 uses 100,000 iterations for the current hosted Workers cap. This work factor is below the general OWASP PBKDF2 recommendation. Confirm cloud CPU viability and revisit the KDF during security review and when the runtime permits a stronger work factor. Preserve the production pepper in a separate recovery vault. Changing it without a migration invalidates the doctor’s stored password. [Workers cap discussion](https://github.com/cloudflare/workerd/pull/7550) · [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

- Sessions are opaque, hashed in D1, and use HttpOnly, Secure, SameSite cookies in HTTPS deployments. Patient sessions last seven days and doctor sessions eight hours.
- Doctor sign-in uses TOTP with replay prevention and hashed one-use recovery codes. The TOTP key is encrypted with AES-GCM. Store recovery codes and the wrapping key securely.
- Exact-origin checks guard mutations. Guest access requires a 256-bit bearer secret passed in a URL fragment and posted over HTTPS. Server-side booking ownership checks protect histories and cancellation.
- Guest booking uses Turnstile outside local development. Account and request limits are stored in D1. Review abuse rates and upstream limits before launch.
- The application uses parameterized SQL, validated input and escaped HTML. CSP limits active content. Private portal routes are no-store, carry noindex directives, and are omitted from the sitemap. Web Push sends generic lock-screen text.
- Patient authentication uses Google OIDC. A verified Google subject identifies an existing patient account. Legacy email matches do not grant account access. [Google Sign-In configuration](GOOGLE_SIGN_IN.md)
- Audit logs store actions, timestamps and internal identifiers. They omit patient contact information. Review D1 account access, export access and retention regularly.
- Photo URLs use HTTPS and load from the configured public source. Publish the verified image from a clinic-controlled host.

## Owner privacy and recovery confirmation — 18 December 2026

**Complete — manually verified by the owner:** clinic identity/privacy contact, data-retention duration and under-18 policy; backup/recovery including off-device backup and recovery-key restoration; and live booking with Turnstile-protected submission. Codex recorded this latest confirmation without independently repeating those tests, inspecting recovery keys, certifying legal compliance or changing published notices. No policy values or secrets are reproduced. The ongoing reference checklist below does not reopen those completed owner checks.

## Indian privacy review checklist

Review the applicable Digital Personal Data Protection Act and rules with a qualified adviser, including their current commencement dates. [MeitY rules and timelines](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa)

- Identify the data fiduciary, privacy contact and hosting processors.
- Publish clear and reviewed notices in both languages. Record and version consent before accepting real bookings.
- Define how patients request access, correction, erasure and consent withdrawal, and how the clinic confirms identity.
- Decide whether and how the clinic may serve minors through the site under applicable requirements.
- Set retention, incident response and breach notification procedures. Audit data exports and backups and run a restore drill.
- Review staff access to Cloudflare and GitHub, browser cache behavior, data residency, cross-border processing and vendor terms.

See the [operations handover](OPERATIONS_HANDOVER.md) for consolidated request-handling, retention, incident and recovery procedures. Owner privacy decisions and private recovery restoration are now manually verified complete; any future independent audit or public text change is a separate task.
