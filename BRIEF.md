# Build brief: Monarch Astoria Aesthetics website redesign demo

Prepared by TOP Consulting for Kevin Tran's build bots. Research date: December 15, 2026.
Everything below comes from public pages. Anything marked **not found** was not published anywhere we could check. Do not fill those gaps with invented content.

---

## 1. Goal

Build a demo redesign of **Monarch Astoria Aesthetics** (La Mesa, CA) that feels like their own site.

The main pitch: today every "Book now" button on monarchastoria.com sends clients away to a long outside link on Aesthetic Record, a third-party med spa platform:

`https://monarchastoria.myaestheticrecord.com/online-booking/h/MV8zNDE4NF9jbGluaWNz`

The demo should show that **TOP Consulting can build booking right into their own website**. Clients pick a service, a provider, a date and time, enter their details and get a confirmation, all without leaving the Monarch Astoria site.

Also show an **owner backend demo**, modeled on the shared owner dashboard in the pho demos (`toodooacademy/pho-demos`, `/admin/`), that covers appointments, clients, leads, visitor stats and dropped bookings.

This is a preview for a prospect. It is not their official website, and nobody at the business has been contacted.

---

## 2. The prospect: real facts

### Identity
| Fact | Value | Source |
|---|---|---|
| Business name (website) | Monarch Astoria Aesthetics | https://monarchastoria.com |
| Legal name (booking portal) | Monarch Astoria Aesthetic Nursing & Wellness Inc. | https://monarchastoria.myaestheticrecord.com/login (page title) |
| Business type | Aesthetics and wellness practice run by two Family Nurse Practitioners: injectables (Botox, filler), chemical peels, skin and peptide care, and medical weight management | https://monarchastoria.com , /services-content |
| Current website platform | Squarespace | page source of https://monarchastoria.com |
| Tagline | "Refined Results, Naturally You." | https://monarchastoria.com |
| Status line | "Booking now for November" / "Appointments available beginning November 2026" | https://monarchastoria.com |

### Intro copy (verbatim)
> Welcome to personalized aesthetics and wellness.
> We'll listen to your goals, explain your options and costs, and help you choose what feels right for you.

Source: https://monarchastoria.com

### Services and treatments
Prices: **not found.** The home page service cards show "$0.00", which looks like a placeholder, not a real price. Do not show any prices. Use "Pricing discussed at your consultation" or leave the price out.

| Service | Their description (verbatim or lightly trimmed) | Booking button label | Source |
|---|---|---|---|
| Botox (wrinkle relaxer) | "A wrinkle relaxer. A personalized approach to softening expression lines while preserving what makes you, you." / "Subtle, natural- looking results-so you still look like you, just with softer, less noticeable lines" | Book a Free Consult | home, /services-content |
| Filler | "Thoughtfully placed dermal filler can restore volume and enhance facial contours while keeping your features looking like you. We'll discuss your goals and create a treatment plan tailored to your face." / "Book your personalized filler consultation to discover the treatment best suited to your features and aesthetic goals. Same-Day treatment may be available." | Book a Free Consult | home, /services-content |
| Chemical Peel (VI Peel) | "We offer VI Peel, a professional chemical peel designed to improve the appearance of uneven tone, rough texture, and early signs of aging. With formulas for different skin concerns and skin tones, we'll choose the option that best fits your skin and goals." | Book a Free Consult | home |
| Weight Management | "Our medical weight management program begins with a conversation about your health, goals, and lifestyle. Together, we'll create a personalized plan with ongoing support and discuss whether medication is appropriate for you." / "Initial weight management consultation: coming soon" | Book a Consultation | home |
| Skin & Peptides | "Your skin is unique your treatment plan should be too. Through comprehensive prescriptive skin analysis, we create personalized skincare recommendations designed around your individual needs. Explores customized peptide therapies to complement your aesthetic and wellness journey." | none | /services-content |

Services page intro: "Thoughtful treatments. Natural-looking results. Care centered around you." and "From advanced skin treatments and injectables to wellness therapies, every service at Monarch Astoria is thoughtfully selected with your individual goals in mind..." (https://monarchastoria.com/services-content)

Note: the product links on the home page (`/shop-FcVQP/p/...`) return 404 as of Dec 15, 2026. Another small issue a redesign fixes.

### Team
| Name | Credential | Bio (verbatim, keep their spelling) | Source |
|---|---|---|---|
| Tam Skopek | FNP-C | "Tam is a Family Nurse Practitioner with experience in both hospital and outpatient care. Alongside her work in family medicine, she brings a thoughtful, patient-centered approach to aesthetics at Monarch Astoria. She takes time to understand each person's goals and favors treatments that help them feel confidant while looking naturally like themselves." | home |
| Rory Skopek | FNP-C | "Rory is a Family Nurse Practitioner with experience in hospital emergency medicine and outpatient family medicine. At Monarch Astoria, he brings a whole-person approach to care, taking time to understand each patient's health, lifestyle, and goals. He believes in thoughtful, personalized care that helps people feel their best." | home |

The booking portal's description says: "Tam offers wrinkle-relaxing injections, dermal fillers, and chemical peels. Rory provides medical weight management and wellness consultations." (meta description of https://monarchastoria.myaestheticrecord.com/login). Use this to suggest a provider per service, but let the client choose "No preference" as well.

**About Us:** "Monarch Astoria was founded by Tam and Rory, two Family Nurse Practitioners who share a passion for helping people feel confident and cared for. Outside of work, we love exploring San Diego together."

**Our Philosophy:** "At Monarch Astoria, we believe aesthetic care should help you feel confident and comfortable in your own skin. We take time to listen, understand your goals, and recommend thoughtful treatments that enhance your natural features. Our aim is simple: to help you feel your best while still looking like you."

### Common Questions (verbatim, https://monarchastoria.com/about)
1. **Can I get a consultation & get treatment at the same appointment?** "Absolutely! In most cases, your consultation and treatment can be completed during the same visit."
2. **What makes you different?** "At Monarch Astoria Aesthetics, we believe aesthetic care should feel personal, not transactional. You'll never be pressured into treatments, packages, or products you don't need. We take the time to listen to your goals, answer your questions, and recommend only what we genuinely believe is right for you."
3. **Where do you source your products?** "Your safety and trust are incredibly important to us. Our Botox and Juvederm products are purchased directly through the manufacturer, along with our prescription grade chemical peels. This allows you to feel confident knowing exactly where the products used in your treatment come from."
4. **Do you take insurance?** "Monarch Astoria is a self-pay practice and does not currently accept insurance. We believe in transparent pricing, so you'll know the cost of your treatment before proceeding."

### Contact, location and hours
| Fact | Value | Source |
|---|---|---|
| Address | 8055 La Mesa Blvd, Suite 101, La Mesa, CA 91942 | site footer, all pages |
| Email | info@monarchastoria.com | site footer |
| Phone on website | **not found** | |
| Phone (public NPI registry, not on their site) | 619-339-9724, fax 805-855-4120, listed for practice location 8055 La Mesa Blvd Ste 101. Authorized official: Rory Skopek, NP, owner. | https://npino.com/nurse/1942105697-monarch-astoria-aesthetic-nursing-%26-wellness-inc/ and https://npidb.org (NPI 1942105697) |
| Hours | Monday 9:00 AM–3:00 PM; Friday 9:00 AM–3:00 PM; 4th Saturday of each month 9:00 AM–3:00 PM; "By Appointment only" | /contact |
| Map embed on their site | none found | |

Because the phone number isn't on their own website, leave it off the public demo pages unless Kevin says to use it. It can appear in the owner dashboard contact settings as a clearly sourced field.

### Social links (from the site footer)
- Facebook: https://www.facebook.com/profile.php?id=61593692842839
- Instagram (Tam): https://www.instagram.com/tamskopek
- Instagram (Rory): https://www.instagram.com/roryskopek
- A business Instagram account: **not found**

### Reviews
**Not found.** There are no reviews or testimonials on their website, and a web search found no public reviews for this business. Do not invent any. See the Reviews page rules below.

### Brand assets
Base image URL: `https://images.squarespace-cdn.com/content/v1/6a7e805387c9d508279fb355/`

| Asset | URL | Notes |
|---|---|---|
| Butterfly logo mark | `2a1daeae-52eb-495d-ade4-cf6fde77f6f5/20260811_monarch_astoria_butterfly_logo.png` | Gold ornate butterfly, 356×356 |
| Full logo with wordmark | `6bd4b3a0-c88b-4129-bfad-782cc37b2125/20260811_monarch_astoria_butterfly_logo+2.png` | Butterfly above "MONARCH ASTORIA / AESTHETIC NURSING + WELLNESS · TRANSFORMATION" |
| Portal logo | `https://armedia.s3.us-west-2.amazonaws.com/be5ae117273153a27c8a6e1a56c5c24c/admin/thumb_Logo_17897698037389667419347493.png` | Same wordmark, 300×200 |
| Hero photo | `323db4e0-9d0c-41cc-a04d-baa23b8caec4/68B4474A-B08B-4F1B-9C36-902F5D0DEEEC.jpg` | Tam and Rory together in white coats |
| Tam portrait | `3de58f98-f1ba-4302-92ba-264dcd7858f3/6712D11B-7D61-4452-907B-F6AE18586AF7+2.PNG` | |
| Rory portrait | `8a7ee374-39ed-4dbd-92c9-d4db4ae63412/03284DD1-E1B2-4D28-84F2-C4F0D19B3EB8.PNG` | |
| Tam & Rory kayaking (About) | `c9995ae9-4467-4227-b556-42f9fb93b5f6/tempImage4zrP77.jpg` | |
| Botox image | `5bf45a48-2228-4f1b-a611-e96dbc22ff71/45711908-5C37-4506-98D5-413CF1C39A4C.PNG` | Injection treatment |
| Filler image | `e5601ac1-7821-447f-b81e-e36cc7393fd2/2B06B5D4-5AD1-41C0-B93E-2B2C1B02A02F.PNG` | |
| Chemical peel image | `886f492e-7c4a-4d44-971f-967f219c492c/AB169B7C-6CBF-464B-8265-DB9EE9BB0AAE.PNG` | |
| Gallery / treatment photos | `b526dead-13ce-4ffc-968c-41a09c0989b4/CCF5C1FC-966A-4049-A3F9-054B4BE7E421.png`, `7c5a066e-3244-4205-a866-36089b9a2ead/45711908-5C37-4506-98D5-413CF1C39A4C.PNG`, `d693a798-523d-4c46-bfd4-dcd6604e34d7/A0D42B71-AB8D-4F9B-8945-5CA7CF09AE4D.png`, `ae536f5a-9f6b-42b6-a6ef-6c6b5974749d/6EF4B1A3-CCA3-444A-94B4-08EF40120471.PNG` | Treatment and consultation photos |
| Common Questions page image | `174cfddd-2fe6-4ed8-9e71-93c390b8977b/B8F2F9FE-26C6-498E-B82C-38E6970976EC.PNG` | |

Add `?format=1500w` to Squarespace image URLs for full size. Download the images into the repo (`assets/img/`) instead of hotlinking.

**Brand colors**
- Logo gold: about **#BF8D2F** (sampled from the logo)
- Site palette (Squarespace theme variables, converted to hex):
  - Background cream **#F6F3EC**
  - Light accent beige **#ECE4DA**
  - Accent taupe **#B9A590**
  - Dark accent brown **#574C3F**
  - Text near-black brown **#36302A**

**Fonts on their site:** headings "Libre Baskerville" (serif), body "Almarai" (sans).

---

## 3. Their current booking setup (Aesthetic Record)

- Every "Book now", "Book a Free Consult" and "Book a Consultation" button on the site links out to Aesthetic Record online booking: `https://monarchastoria.myaestheticrecord.com/online-booking/h/MV8zNDE4NF9jbGluaWNz`.
- **Broken link:** the Filler card's "Book a Free Consult" button points to a malformed address, `https://belop.myaestheticrecord.com/online-bookinghttps://monarchastoria.myaestheticrecord.com/online-booking/h/MV8zNDE4NF9jbGluaWNz`.
- Kevin's link, `https://monarchastoria.myaestheticrecord.com/login`, is the Aesthetic Record **patient portal** login for "Monarch Astoria Aesthetic Nursing & Wellness Inc." The page loads as an app shell. We did not sign in or create an account.
- The online booking page is titled "Online Booking" and loads a payment library (Clearent), so booking there may involve card or deposit payments. We couldn't read the booking steps themselves.
- Aesthetic Record describes its patient portal as offering digital intake and consent forms, upcoming and past appointments, treatment history, pre- and post-treatment instructions, and a patient wallet for payments, deposits and memberships (https://www.aestheticrecord.com/patient-portal/). That describes the product in general; we did not confirm which parts this practice has turned on.
- The site also has a Squarespace cart (`/cart`) and an `/appointments` page titled "Reserve Your Consultation" that links to the same outside booking page.

**How to use this in the demo:** don't criticize Aesthetic Record by name on the site. Just make booking feel seamless on their own site. A small "Owner dashboard" link can show the owner side.

---

## 4. Pages to build

Suggested structure (static HTML/CSS/JS, like pho-demos):

```
/                      Home
/services/             Services & treatments
/about/                About & team
/reviews/              Reviews / common questions
/contact/              Contact with map
/book/                 Built-in booking flow
/admin/                Owner backend demo
/assets/               CSS, JS, images
```

Shared header: logo, Services, About, Reviews, Contact, and a gold **Book** button that goes to `/book/` (never to the outside link). Sticky bottom "Book" bar on mobile.

### Home
- Big headline using their tagline: "Refined Results, Naturally You."
- Hero photo of Tam and Rory, with a subtle animated butterfly or gold line accent.
- Primary button "Book now" to `/book/`; secondary "View services".
- Compact icon cards for the five services (Botox, Filler, Chemical Peel, Weight Management, Skin & Peptides), each linking to booking with that service preselected.
- Short intro copy, Meet the Team preview, hours strip, location.

### Services & treatments
- One section per service with their photo and description.
- No prices (none are public). Optional line: "Pricing discussed at your consultation."
- Weight Management keeps "Initial weight management consultation: coming soon".
- Each service has a "Book" button that opens `/book/` with that service selected.

### About & team
- About Us and Our Philosophy text, verbatim.
- Tam and Rory cards with portraits, credentials and bios.

### Reviews
- No public reviews were found, so **do not write testimonials**.
- Build the page around their real Common Questions (FAQ accordion) and their sourcing and "no pressure" statements.
- Leave a reviews area that stays hidden, or shows nothing, until real reviews are supplied. Don't use placeholder quotes.

### Contact
- Address, email, hours (including "By Appointment only"), social links.
- Embedded map for 8055 La Mesa Blvd, Suite 101, La Mesa, CA 91942 (OpenStreetMap or Google Maps embed; no API key needed).
- Short contact / question form that feeds the owner dashboard **lead inbox** (stored in localStorage for the demo). Do not send anything anywhere.

### Built-in booking flow (`/book/`)
A step-by-step flow, all on the site, mobile-first, with a progress indicator and Back button:

1. **Service**: Botox, Filler, Chemical Peel, Weight Management, Skin & Peptides. Preselect when arriving from a service card.
2. **Provider**: Tam Skopek, FNP-C; Rory Skopek, FNP-C; or No preference. Tam can be suggested for injectables and peels, Rory for weight management, based on the portal description, but never block a choice.
3. **Date & time**: calendar that only allows their real hours: Mondays, Fridays, and the 4th Saturday of each month, 9:00 AM–3:00 PM. Show time slots (e.g. 30-minute slots) inside those hours. Start from today and don't offer past dates. Their site says appointments begin November 2026, which has already passed.
4. **Your details**: name, email, phone, new or returning client, optional note. Plain validation only.
5. **Review & confirm**: summary of service, provider, date and time, and details.
6. **Confirmation**: "You're booked" screen with the summary and an "Add to calendar" (.ics download) option. Label it clearly as a demo booking.

Demo behavior:
- Save bookings in `localStorage` so they show up in the owner dashboard in the same browser.
- No real emails, texts, payments or network calls.
- Don't collect medical history or health details in the demo.
- **Dropped bookings:** if a visitor starts booking and leaves before confirming, record the step they reached (service, provider, date/time chosen, whether contact details were entered) as a dropped booking in the dashboard. Store only what the demo needs; for contact details, store that they were entered, or a masked version.

---

## 5. Owner backend demo (`/admin/`)

Model it on the pho shared owner dashboard: https://toodooacademy.github.io/pho-demos/admin/ (source in `toodooacademy/pho-demos/admin/`). Same pattern:
- Light sign-in screen with demo credentials shown on the page (pho uses `admin@example.com` / `demo`).
- Sidebar or tab navigation, "View live site ↗", "Reset demo", "Sign out".
- All demo state in `localStorage`, with a visible **"Sample data"** label on any sample numbers.

Sections:
1. **Dashboard**: today's appointments, upcoming appointments, new leads, dropped bookings to follow up, site visits. Real demo bookings and leads from this browser appear alongside sample entries marked SAMPLE.
2. **Appointment calendar**: day and week views; filter by provider (Tam, Rory); appointment status (requested, confirmed, completed, cancelled, no-show); open an appointment to see details.
3. **Client list**: name, contact, last visit, next appointment, services. Sample clients must be obviously fictional and labeled "Sample".
4. **Lead capture inbox**: contact form submissions and booking requests, with status (new, contacted, booked) and notes.
5. **Visitor stats**: visits, pages viewed, booking starts, booking completions, conversion from visit to booking, top services viewed. Simple charts, light colors.
6. **Dropped bookings**: list of unfinished bookings with the step reached and time, and a "Follow up" action that marks it followed up. This is a key selling point: catching clients who left mid-booking.
7. **Services & hours** (optional, like the pho menu and hours editors): edit services and hours shown on the site.

Keep the backend light in style too. No dark sidebar.

---

## 6. Design rules
- Light, Apple-style look. **No dark sections** anywhere, including footer and admin.
- Big headlines, generous white space.
- Animated visuals: gentle fades and slides on scroll, a subtle butterfly or gold shimmer accent, smooth step transitions in booking. Respect `prefers-reduced-motion`.
- Compact icon cards, minimal text.
- **No meta copy**: no text describing the website itself, no "welcome to our website" filler.
- Mobile-first; check at 375 px wide and on desktop.
- Use their gold, cream and brown palette and their logo. Serif headings with a clean sans body fits their current brand.
- Footer line, matching pho-demos: "Demo by TOP Consulting · Preview only, not Monarch Astoria Aesthetics' official website."

## 7. Content rules
- Use only real business data from this brief or their live site. **Never invent prices, staff, reviews, awards, phone numbers or stats.**
- Anything missing stays out, or is clearly marked as not available.
- Never mention AI anywhere on the site, in code comments shown to users, or in the README. (This brief names it only to state the rule.)
- Author everything as **TOP Consulting**.
- Don't contact the business or submit any forms on their real site.

## 8. Hosting
- GitHub Pages from the `main` branch, root folder, with a `.nojekyll` file (same as pho-demos).
- Expected live URLs:
  - Site: https://toodooacademy.github.io/monarch-astoria-demo/
  - Booking: https://toodooacademy.github.io/monarch-astoria-demo/book/
  - Owner dashboard: https://toodooacademy.github.io/monarch-astoria-demo/admin/

## 9. Acceptance checks
- [ ] All pages load on GitHub Pages with no broken images, links or scripts.
- [ ] Their real logo, colors, photos, team, services, hours, address, email and social links are used.
- [ ] No prices are shown, since none are public.
- [ ] No invented reviews, staff, or stats on the public pages.
- [ ] Every Book button stays on the site and opens `/book/`; none link to myaestheticrecord.com.
- [ ] Booking works end to end on mobile and desktop: service → provider → date & time → details → review → confirmation.
- [ ] The date picker only offers Mondays, Fridays and the 4th Saturday of the month, 9:00 AM–3:00 PM.
- [ ] A completed demo booking appears in the owner dashboard calendar.
- [ ] Leaving booking mid-way creates a dropped booking in the dashboard with the step reached.
- [ ] The contact form adds a lead to the lead inbox.
- [ ] The owner dashboard has calendar, client list, lead inbox, visitor stats and dropped bookings, and all sample numbers are labeled "Sample data".
- [ ] No dark sections; light design throughout, including admin.
- [ ] Mobile layout checked at 375 px; animations respect reduced motion.
- [ ] The word "AI" appears nowhere.
- [ ] Footer credits the demo to TOP Consulting and says it is a preview.
- [ ] Contact page shows a working map.
