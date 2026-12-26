# AethrixGroup website

Company site for AethrixGroup, LLC. Next.js (App Router), TypeScript and plain CSS.

```bash
npm install
npm run dev
npm run lint
npm run build
```

- **Content:** `src/data/site.ts`. Only add client names, results or testimonials that are real and approved.
- **Styles:** `src/app/globals.css` (colours are the variables at the top).
- **Pictures:** `src/components/product-scene.tsx` (hero) and `system-map.tsx`, each with a wide and a narrow layout.
- **Contact form:** opens the visitor's email app.
- **Address:** defaults to `https://aethrixgroup.com`. Set `NEXT_PUBLIC_SITE_URL` to change it.

## Accounts

Sign-up (`/signup`) takes company email addresses only, confirms the email with a code, then the phone with a text message, and opens `/workspace`. Sign-in (`/login`) uses an emailed code. There are no passwords.

- **Test mode:** `npm run dev` without keys shows each code on the page and sends nothing. Data goes to `.data/dev.db`.
- **Production:** set the values in `.env.example`. Until the database, Resend and Twilio Verify are all set, sign-up says accounts aren't open yet.
- **Blocked email domains:** `src/data/personal-email-domains.json`, copied from free-email-domains 1.16.46 (MIT, © Kiko Beats). Extra domains are in `src/lib/contact-details.ts`.
- **Limits:** 5 tries per code, 5 codes an hour per address or number, 200 text messages a day in total (`SMS_DAILY_LIMIT`). Per-visitor limits trust `x-forwarded-for`, which Vercel sets; another host must set it too.
- **Requests:** saved in the `requests` table and emailed to the company address. There is no admin page, so statuses other than Withdrawn are changed in the database.
