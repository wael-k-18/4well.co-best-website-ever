# Fourwell — AWS deployment (v5.1)
This is the approved V5 design with only the landing-to-content path continuity corrected. The public email is fourwell.co@gmail.com. The static ZIP has index.html directly at its root; no server, Node.js, Git, or build command is needed for the manual upload.

## 1. Deploy your preview
Use **AWS Amplify Hosting** (the established/classic Hosting service, which supports custom response headers and custom 404 pages). Review pricing for your account before creating resources.
1. Sign in at https://console.aws.amazon.com/amplify/ .
2. Select Create new app > Deploy without Git > Next.
3. App name: fourwell. Branch name: production (or staging for review).
4. Choose Drag and drop and select **4well-aws-deploy.zip** directly. Do not select the source-code ZIP or nest the build output inside a folder.
5. Select Save and deploy. Open the provided HTTPS amplifyapp.com URL once deployed.
6. In Hosting > Custom headers, confirm the settings from customHttp.yml were applied; if the headers are absent, paste the supplied YAML in the editor, save and redeploy.
7. In Hosting > Rewrites and redirects, add the supplied aws-redirects.json rule for a true 404 on missing URLs. Do not add an SPA catch-all 200 rewrite. Verify a missing page returns 404 and existing HTML/CSS/JS assets still return 200.
8. Verify HTTP redirects to HTTPS and the security headers are present. Use browser developer tools or curl -I against your actual live URL.

AWS docs: https://docs.aws.amazon.com/amplify/hosting/userguide/manual-deploys.html
Headers: https://docs.aws.amazon.com/amplify/hosting/userguide/setting-custom-headers.html
404: https://docs.aws.amazon.com/amplify/hosting/userguide/redirect-rewrite-examples.html

If the console shows the **new AWS Amplify** experience instead, its Basic plan has a $0/month base price with usage allowances. Use Upload code and your prebuilt ZIP with the root set to ./; check the deployment settings for static/prebuilt output. New Amplify static apps do not currently offer the same custom-header/custom-404 controls as classic Amplify Hosting. Prefer classic Hosting if those controls are necessary. Check the actual account plan and region before deploying.

## 2. Check costs
New AWS Amplify Basic: $0/month base, 100 GB monthly transfer and 1 million CDN requests shared across the account; serving pauses when those limits are exceeded. Connected AWS services and domain registration may cost extra. Classic Amplify Hosting has a different usage-based pricing schedule and free-tier eligibility; check your account before using it. Set AWS billing alerts/budgets; an alert is not a spending cap.
- https://aws.amazon.com/amplify/pricing/
- https://aws.amazon.com/amplify/amplifyhosting/
- https://aws.amazon.com/free/free-tier-faqs/

## 3. Verify the actual live site
- Open it on desktop and mobile; check well hover, four pillar labels, Explore, the sticky-to-scroll path seam, and the dropdowns.
- Test contact fields and consent; the form creates a draft, and clicking Open email draft opens the visitor's configured mail app addressed to fourwell.co@gmail.com. They must send it.
- Verify Instagram and phone links.
- Test policies, 404 response, keyboard navigation and reduced motion.
- Check DevTools console and network, security response headers, Lighthouse and page speed using the live URL.
- Keep MFA on the AWS account and review cost alerts.

## 4. Public domain and indexing (after approval)
Do not buy or connect a domain until you decide on it. The prebuilt ZIP is a publicly accessible staging preview if uploaded to Amplify, but intentionally tells search engines not to index it. It is not password protected. Review the draft policies, business details, portfolio permissions and retention practices first. When deploying the confirmed public domain:
1. Hosting > Custom domains > Add domain. Verify ownership and follow your registrar's DNS instructions. Amplify can issue a managed TLS certificate.
2. From the extracted source project, use PowerShell (Node.js 20+):
   ```powershell
   $env:SITE_URL='https://YOUR-VERIFIED-DOMAIN'
   npm run prepare:launch -- --confirm-ready
   npm test
   npm run build
   Compress-Archive -Path .\dist\* -DestinationPath .\fourwell-aws-live.zip -Force
   ```
   Replace the placeholder with the real verified HTTPS origin. The script generates canonical URLs, social preview URL, sitemap and indexing rules. Only run after completing LAUNCH-CHECKLIST.md.
3. Upload the new build ZIP to the same Amplify branch. Verify canonical URL, sitemap, robots.txt, SEO preview, HTTPS and 404.

## 5. Optional automatic email delivery
No automatic form delivery is enabled in this static build. The source includes a Vercel-compatible API reference only; it is NOT automatically deployed or exposed by Amplify's static upload. To add automatic AWS delivery, configure a separate Lambda/API Gateway or another verified mail backend with server-only credentials, exact origin allowlist, distributed spam protection, and an updated privacy policy. Test actual delivery before enabling it. Never add a mail API key to config.js or the uploaded ZIP.
