# DNYL Portfolio — Deployment & SEO Checklist

## 1. Vercel Deployment Steps
1. Push your repository to GitHub (`https://github.com/DotDaniyal`).
2. Import the project into Vercel (`https://vercel.com/new`).
3. Set the build command to: `npm run build`
4. Set the output directory to: `dist`
5. Configure environment variables in Vercel project settings:
   - `RESEND_API_KEY`: `re_...`
   - `CONTACT_RECIPIENT_EMAIL`: `mdaniyalhayyat@gmail.com`

## 2. Search Console & Webmaster Setup
1. **Google Search Console**:
   - Add property: `https://dnyl.vercel.app/`
   - Verify ownership via HTML tag or DNS record.
   - Submit sitemap: `https://dnyl.vercel.app/sitemap.xml`
2. **Bing Webmaster Tools**:
   - Import verification from Google Search Console or upload `dnyl-indexnow-key.txt`.
   - Submit sitemap: `https://dnyl.vercel.app/sitemap.xml`

## 3. Instant IndexNow Submission
Run the SEO script with IndexNow ping after publishing updates:
```bash
npm run seo:indexnow
```

## 4. Rich Results & SEO Verification
- Test structured data using Google Rich Results Test: `https://search.google.com/test/rich-results`
- Check mobile friendliness and speed metrics via Google PageSpeed Insights.
- Verify canonical tags, meta descriptions, and Open Graph cards using social debugger tools.
