# Fourwell V3 — Good ideas run deep
vercel deployed website link --- https://4well.vercel.app/

An original interactive agency site. Burgundy and ivory throughout, with a genuine procedural WebGL well made from 48 individual beveled curved stone meshes. No background photo, imported 3D model, third-party website assets, external fonts, tracking scripts or package dependencies.

## Open it on Windows

1. Extract the ZIP to a **new** folder, e.g. `C:\Users\wael\OneDrive\Desktop\4well-v3` (keep your V2 as backup).
2. Open `index.html` in Chrome, Edge or Brave. Keep all the other files and the assets folder next to it.
3. For the proper local development preview, open PowerShell in that folder and run:
   ```powershell
   npm run dev
   ```
   Open http://localhost:8080. Node.js 20+ is required for the optional server but not for opening the HTML.
4. Move your cursor onto the well and away from it. On touch screens, tap the well to expand/reassemble. Sound starts after your first eligible click; the mute control remains respected. Scroll from the well through the continuous path.

## Architecture

- index.html: semantic single-page site, plus policy pages and 404.
- style.css: responsive brand styling, continuous path, spring-like transitions, mobile layout.
- well.js: custom WebGL mesh geometry, camera, lighting, stone movement; native reduced-motion and no-WebGL fallbacks.
- app.js: nav hover animation, cursor, accessible disclosures, portfolio slider, modal, sound, validated enquiry.
- config.js: **public** settings, asset list, and delivery switch.
- api/enquiry.js: optional server-side email delivery, validation, origin check, honeypot, elapsed-time filter and basic process-local rate limit.
- vercel.json: static output plus security headers.
- scripts/prepare-launch.js: canonical URLs, production sitemap and indexing switch once your domain and launch details are confirmed.
- tests/: validation, endpoint and stone geometry/movement checks.

Motion Primitives was used as a behavioural reference; this prototype uses native JS, CSS and WebGL rather than installing Next, React, Three.js, Lenis or the copied example components. This makes it easy to run offline and prevents third-party code/resource requests. The custom well is original.

## Populate portfolio

Copy your permitted assets into assets/. Edit config.js:

```js
portfolio: {
  design: [{ title: "Actual project name", description: "Approved project copy", src: "assets/design-01.webp", alt: "Describe the actual design" }],
  reels: [{ title: "Actual video title", description: "Approved description", src: "assets/reel-01.mp4", poster: "assets/reel-01.webp", alt: "Describe the video" }],
  brands: [{ title: "Real client name", description: "Approved description", src: "assets/brand-01.webp", alt: "Real client logo" }]
}
```

The slider, slower/paused interaction, drag navigation and expanded project dialog activate when items are supplied. No fabricated projects, reviews, or logos. Compress images as WebP and videos as MP4; provide captions/transcripts for any meaningful spoken or visual information in reels. Use only work that Fourwell has permission to publish.

## Connect enquiries (not active yet)

Draft mode creates a copyable message on the visitor's device; no data is sent or stored on the site. Once you have a real business email:
1. Create a sending-capable email provider account and verify your domain. This endpoint uses Resend.
2. In Vercel Project Settings > Environment Variables, enter SITE_ORIGIN (exact production HTTPS origin), RESEND_API_KEY, ENQUIRY_FROM and ENQUIRY_TO. Never put the key in config.js or Git. Use a sending-only restricted key.
3. Update and approve the privacy policy to explain the actual email provider, storage, retention and business details.
4. Configure a distributed production rate limit / anti-abuse protection with the host. The sample in-memory limiter alone is not a strong serverless bot defence.
5. Set public email and deliveryEnabled: true in config.js, redeploy, and test with a consenting test sender. The browser enables automatic delivery only on HTTPS.
6. Check receipt. The form reports success only after the server's email provider accepts a message; it does not claim the recipient has read it.

## Deployment

- Run `npm test` and `npm run build`.
- Import the project into Vercel as a static/Other project, preserving the API folder. Config builds public files into dist/. Vercel supplies HTTPS; test the live HTTP redirect, HSTS, CSP and 404.
- Keep staging `noindex` and robots disallow until the business information and policies are confirmed.
- When you know the actual domain and have reviewed launch requirements:
  ```powershell
  $env:SITE_URL="https://YOUR-REAL-DOMAIN"
  npm run prepare:launch -- --confirm-ready
  npm run build
  ```
  This creates the sitemap, canonical links and absolute social preview URL, and enables indexing. Replace the example with the actual domain.
- Test browser console, mobile/tablet/desktop, reduced motion, keyboard navigation, color contrast, page load speed and accessibility (e.g. browser Lighthouse). Shader and motion tests are not a substitute for full browser/assistive technology testing.

See LAUNCH-CHECKLIST.md for unresolved legal, content, privacy, and production decisions.

## V5 — V3-based approved gallery revision
This revision starts from V3 (not V4). It uses the existing independent masonry wedges, with rounded fillets, smooth arc normals, higher-density rendering, and a real WebGL room (floor/wall geometry and procedural soft architectural lighting). The four discipline names emerge as the well separates. Hover away to reassemble; on touch, tap the well to reveal its Explore link. The link navigates to About Us. The projected floor trail runs to the bottom of the sticky stage and joins the continuation at the actual hero height. Service Learn more controls are native disclosures that open by click or keyboard. The public enquiry address is fourwell.co@gmail.com; the draft can be opened in the visitor's own email app. Automatic delivery is still disabled until the server endpoint is configured and tested.

## Final v5.1 — AWS deployment
The sticky scroll container and route seam are fixed; the approved V5 design is unchanged. Refer to AWS-DEPLOYMENT.md. The build now includes AWS Amplify Hosting custom response headers. The separate deployment ZIP contains only dist/ contents at its root, not the source or Vercel API. The site remains in staging/noindex mode until business verification and the real domain are ready; automatic email remains disabled and mail drafts work locally.
