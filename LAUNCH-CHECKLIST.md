# Launch checklist — Fourwell
Review date: 22 December 2026. This is a technical preparation checklist, not legal advice or a guarantee of compliance.

## Confirm business and legal information
- [ ] Verified legal business name, business address, registration details as applicable, and grievance contact. Public enquiries: fourwell.co@gmail.com.
- [ ] Approved privacy policy, data retention/deletion procedure, responsible privacy contact and actual hosting/email vendors.
- [ ] Approved project terms, written scope, payment milestones, refund/cancellation procedure and timing. The kit includes preliminary policy pages, not a final contract.
- [ ] Review India's Digital Personal Data Protection Act 2023 and DPDP Rules 2025. The official November 2025 notifications include staged commencement, with many substantive duties scheduled for 18 months after publication. Confirm dates and any later changes with counsel; design for privacy now.
- [ ] Review Consumer Protection Act and e-commerce rules if selling services to consumers electronically. This preview only prepares enquiries and does not collect payments. If sales/payment flow is added, review disclosure, pricing, cancellation, grievance handling and non-excludable consumer rights.
- [ ] Check target-market rules if international clients are targeted; especially privacy and tracking obligations.
- [ ] Confirm usage rights for logos, client work, images, video clips and audio. Current well, cursor and ambient audio are original code; logo is based on your supplied brand reference. No fake reviews or client claims.

Official starting points (reviewed at preparation):
- DPDP commencement: https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf
- DPDP Rules 2025: https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf
- India consumer e-commerce rules: https://consumeraffairs.nic.in/sites/default/files/E%20commerce%20rules_0.pdf
- UK cookie guidance for UK targeting: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/

## Privacy and consent
- [x] Minimal enquiry fields, affirmative consent and explicit privacy link.
- [x] No analytics scripts, marketing cookies, localStorage, external embeds or tracking in the current version.
- [x] Cookie information page; no unnecessary cookie banner because no optional storage/tracking is implemented by the site.
- [ ] Review actual host/security cookie and log practices after deployment. If adding analytics, decide vendor, purpose, retention and legal basis; where consent is needed, block analytics until affirmative consent, offer equal accept/reject controls and allow withdrawal. This is intentionally not enabled by default.
- [ ] Confirm email delivery and data handling before turning the form endpoint on.

## Security
- [x] Backend validation and basic honeypot/time checks, exact origin allowlist, request size checks, process-local rate limiting, no frontend secrets.
- [x] Security headers configured for Vercel: HSTS, CSP, clickjacking and MIME sniffing protection; no cross-origin requests from the front end.
- [ ] Confirm HTTPS redirect and headers on real deploy. Do not use a fake domain.
- [ ] Production distributed rate limiter and abuse monitoring; avoid logging form content or sensitive information. Rotate credentials if exposed.
- [ ] Confirm provider acceptance and actual inbox delivery.
- [ ] Configure production site/domain, sitemap, robots indexing, canonical and absolute social preview.

## Quality
- [x] Semantic headings, labels, alt text/ARIA, native keyboard disclosures and dialog, focus styles, responsive layouts, reduced-motion support.
- [x] Local assets are small; there is no landscape photo, no remote image or font request, and the WebGL renderer pauses offscreen.
- [ ] Populate real portfolio assets and compress them. Add captions/transcripts and verify usage permissions.
- [ ] Test live browser layout at desktop, tablet and mobile sizes, including Safari/Chrome/Brave/Edge and assistive technology.
- [ ] Verify Lighthouse speed, accessibility and SEO against production URL; check broken links and actual 404 response.
- [ ] Confirm form success/error states, keyboard navigation, audio controls and portfolio playback on actual browser.

Vercel header docs: https://vercel.com/docs/headers
Resend sending key permissions: https://resend.com/docs/dashboard/api-keys/permissions

## AWS hosting
- [x] Static build, root-level deployment archive, security-header YAML, custom 404 rule and deployment guide are included.
- [ ] Verify custom response headers, HTTPS, real 404 status, AWS billing and actual browser behavior after deploying.
- [ ] Confirm domain and draft policy/business details before enabling search indexing.
- [ ] Automatic email is not part of the static AWS deployment; wire and test a backend if desired.
