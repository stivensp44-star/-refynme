# CLAUDE.md — RefynMe Medical and Wellness, PLLC
# READ THIS ENTIRE FILE BEFORE TOUCHING ANY CODE.
# NO EXCEPTIONS. NO ASSUMPTIONS.

---

## 0. SESSION START (every session, before any edit)

1. Read this whole file: lock zone, tier table, Tier 1 registry, absolute rules.
2. Run `node scripts/lock.mjs`. Any FAIL means a locked file changed or is
   missing. STOP and tell Stivo before doing anything else.
3. In your plan, name the tier of every file you will edit, before editing it.
4. Work on a branch. Stivo approves in chat before anything reaches main
   (main = live site, every push deploys).
5. End the session: add a dated STATUS block, update "CURRENT STATE" below,
   run `node scripts/lock.mjs` again.

---

## 1. LOCK ZONE (added 2026-12-24, Stivo: "let's update claude.md and the lock zone")

Nothing in this list changes without Stivo's explicit yes IN THAT SESSION and a
line in the Amendments log (section 4):

A. TIER 1 FILES: every file in `scripts/tier1.lock.json` (listed in section 3).
B. THIS RULEBOOK: sections 0 to 4 of this file and "ABSOLUTE RULES" at the end.
   (Adding a dated STATUS block or updating CURRENT STATE is normal work.)
C. THE DEPLOY PATH: `.github/workflows/deploy.yml`, `public/.htaccess`,
   `base: '/'` in vite.config.js, dist/ staying tracked in git, the Hostinger
   server, DNS, the domain.
D. OUTSIDE CONNECTIONS in index.html and the pages: the Mydou script tag
   (one line, config lives on stivens.io), Google Analytics G-5Y6VK96Y1K, the
   JSON-LD business data, the language guard scripts, the Formspree endpoint
   xkoaekjo on /contact, the Zanda booking address (src/bookingUrl.js).
E. WORDING: the text a visitor reads stays identical unless the task is a
   wording task. Design work proves it (rendered text compared EN / FR / ES).
F. PEOPLE IN PICTURES: patient photos and the provider's photos are never
   retouched, graded, cropped, redrawn or animated. AI-made decorative images
   (weight-loss model, bronze portrait, six profiles) are never captioned,
   given alt text, or shown as patients, staff or results.
G. PACKAGES: no new dependency, no paid service, no outside AI service fed
   with patient photos.

---

## 2. TIER TABLE

| Tier | Files | Rule |
|---|---|---|
| 1 Locked | Files in `scripts/tier1.lock.json` | Change only with Stivo's yes for that change, then `node scripts/lock.mjs --update <file>` and a line in section 4 |
| 2 Careful | Everything else that ships: `src/**` (pages, CSS, components, hooks, home), `index.html`, `scripts/prerender.mjs`, `scripts/lock.mjs`, `src/pageTitles.js`, `public/robots.txt`, `public/llms.txt`, `package.json`, `package-lock.json`, `vite.config.js`, images not in Tier 1 | Say what and why in the plan; branch; lint + build; rendered text identical; other pages pixel-compared; Stivo approves before main |
| 2 Shared (extra care) | `src/components/Nav.jsx`, `src/pages/PageShell.jsx`, `src/index.css`, `src/App.css`, `src/App.jsx`, `src/main.jsx`, `src/i18n/config.js` | Same as Tier 2, plus: these touch every page, so check all pages at 1440 + 390 |
| 3 Free | STATUS blocks and CURRENT STATE in this file, `.plos/receipt.md`, `assets-source/**`, `README.md` | Change as needed (still on a branch) |

dist/ is build output: never edit it by hand; CI rebuilds and commits it.

---

## 3. TIER 1 REGISTRY (hash-locked, SHA-256 in `scripts/tier1.lock.json`)

Check: `node scripts/lock.mjs` (must end "0 FAIL"). 31 files:

WORDING AND LEGAL TEXT
- src/i18n/locales/en.json, fr.json, es.json, kea.json (keys frozen; values
  change only for an approved wording task or the native review)
- src/pages/PrivacyPolicy.jsx, src/pages/TermsAndConditions.jsx
- src/home/faq.js (home FAQ, English only, feeds the FAQ data for search)
- src/content/blog/feel-like-myself-again.md,
  src/content/blog/why-you-kept-gaining-weight-back.md
BOOKING
- src/bookingUrl.js (the one Zanda address every booking button uses)
BRAND MARKS
- public/images/refynme-logo-gold.png
- public/images/refynme-r-mark-v2.svg (MD5 5c0dff8b… as recorded 2026-07-17)
PATIENT PHOTOS (release held by the practice)
- public/images/results/weightloss-set1-before.jpg, -set1-after.jpg,
  -set2-before.jpg, -set2-after.jpg (same files as the MD5s of 2026-10-17)
- public/images/aesthetics/botox-room-1..4 (.webp + .jpg)
- public/images/aesthetics/treatment-beige.webp, .jpg, -640.webp (the
  ORIGINAL photo, wall recoloured only; never swap in an AI-redrawn one)
- public/images/botox-treatment3.png, .webp (training photo)
PROVIDER PHOTO
- public/images/provider-about-v2.webp, .jpg (interim; when the full-size
  original arrives: Rule 18 check, replace, then `--update` + amendment)

NOT hash-locked but still in the lock zone: deploy.yml, public/.htaccess,
index.html (see section 1 C and D). They change with ordinary approved work
more often than Tier 1 files, so a hash would only cause false alarms.

---

## 4. AMENDMENTS LOG

| Date | Change | Tier | Approved by |
|---|---|---|---|
| 2026-12-24 | Lock zone, tier table and Tier 1 registry created; 31 files registered at their live state (main c5fd193); scripts/lock.mjs added (no packages) | rulebook | Stivo ("let's update claude.md and the lock zone") |

---

## CURRENT STATE @ 2026-12-24 (session close; newest truth, wins over older blocks)

LIVE ON refynme.com (all approved by Stivo in chat and merged 2026-12-24):
- Home: full redesign, flowing water in the hero and closing section.
- /weight-loss, /aesthetics, /about: "Espresso Gold" look. Aesthetics also has
  "The Art of Precision" (beige hero photo, bronze portrait, 4 Botox photos
  with hover lift). About also has the six silhouettes in its closing section.
- Security update (react-router-dom 7.18.8, build tools): npm audit 0 open.
- GEO work of 2026-12-16 (prerendered pages, robots, sitemap, llms.txt,
  structured data) IS merged and live (PR #4, merge f5884ea).
- Mydou assistant, Zanda booking, Formspree contact form, GA4: unchanged.
- Languages: EN / FR / ES. KEA stays dark (Absolute Rule 15).

WHERE THE NEW WORK LIVES: src/home/ (home), src/pages/weight-loss.css,
aesthetics.css, about.css (each scoped to its own page), shared
src/components/GoldLines.jsx + gold-lines.css, src/hooks/useReveal.js.
The "FILE STRUCTURE" section further down describes the older layout too.

OPEN, WAITING ON STIVO
- [ ] Real iPhone look at Home (water), /weight-loss, /aesthetics, /about
- [ ] Mydou bubble position on the redesigned pages (on a computer its welcome
      bubble sits over the lower right silhouettes on /about until closed)
- [ ] /aesthetics on short phones: booking button starts just below the first
      screen; training photo still has its blue wall (offer made to recolour)
- [ ] Rose booking button text contrast 3.66:1, sitewide (needs 4.5:1): decision
- [ ] Weight-loss pause button label is English only
- [ ] Old unused home CSS still in App.css: remove in its own pass
- [ ] 1200x630 share card; 2x nav logo; two footers still duplicated
- [ ] Merged branches still on GitHub can be deleted
OPEN, WAITING ON MYDWINE
- [ ] Full-size original portrait for /about (current file 525px wide)
- [ ] Yes/no on the 6 comparison-style strings (see 2026-10-16 block)
- [ ] Real clinic photo for the old Trust frame, if that section returns
OPEN, WAITING ON A NATIVE SPEAKER
- [ ] FR / ES review of all draft strings, including the home strings added
      2026-12-24. Home FAQ stays English only until then.
OPEN, COMPLIANCE (outranks all site work; not website tasks)
- [ ] Malpractice coverage  [ ] Attorney review of the consent forms
- [ ] Zanda agreement (BAA)  [ ] Attorney review of before/after advertising

---

## STATUS @ 2026-12-24 — ABOUT "SIX SILHOUETTES" (approved by Stivo in chat 2026-12-24, "please merge them"; merged to main)

Owner brief (Stivo, 2026-12-24) + reference RefynMe-Six.html: a visual
enhancement of ONE section of /about, the closing one ("She built the
practice she wanted to work in."). He saw the screenshots and the motion
recording, then approved the merge.
WHERE IT LIVES: the block "SIX SILHOUETTES" at the end of src/pages/about.css
(scoped .about-page .about-close). No JSX, no keyframes, no other file.
IMAGES: public/images/about/regal-profiles.webp/.jpg (1100px) +
regal-profiles-640.webp (phones), extracted from the reference file; source
in assets-source/about-2026-12-24/. ONE picture of three profiles, drawn left
and mirrored right as CSS backgrounds (screen blend, 63%, masked top and
bottom). Rule 18 check: no brand marks.
THEY ARE DECORATION: AI-made artistic profiles, outside the reading order.
NOT patients, staff, testimonials or results. Never caption them, never give
them alt text, never use them beside a claim.
LAYOUT: 1051px and up: a group each side (30% wide), text column narrowed to
min(37vw, 645px) so it never touches them. 1050px and below: both groups in a
band above the R (49vw tall), text below.
NOT TOUCHED: wording (rendered text identical EN/FR/ES), the R, the gold
lines, the gold sentence, every other About section (top 1500px of the page
pixel-identical), locale files, links, booking, Nav, Footer, other pages.
MOTION (once, when the section arrives): groups rise out of the dark
together (15% to 63%, 1.035 to 1, 3.2 s, mirroring kept), the R rises 8px
while its two lines open outward, the words rise 10px 100 ms apart, gold
sentence last. Reduced motion / no JS: everything in its final place.
OPEN: [x] Stivo: review + approve go-live  [ ] real iPhone check
  [ ] Mydou position over this section

---

## STATUS @ 2026-12-24 — AESTHETICS "THE ART OF PRECISION" (approved by Stivo in chat 2026-12-24, "let's merge"; merged to main)

Owner brief (Stivo, 2026-12-24) + reference RefynMe-Portrait.html: design and
motion only, on top of the Espresso Gold Aesthetics page. He saw the
screenshots, the motion recording and the photo comparison, then approved.
WHERE IT LIVES: the block "THE ART OF PRECISION" at the end of
src/pages/aesthetics.css (scoped .aes-espresso), src/pages/Aesthetics.jsx
(hero <picture> + size/lazy attributes on the training photo), keyframes
aesSettle (now 1.065) + aesLine in src/index.css, 6 new image files.
NOT TOUCHED: wording (rendered text identical EN/FR/ES), locale files, all
alts, links, #treatments / #faq jumps (88px), booking, titles/meta, Nav,
Footer. 10 other pages pixel-identical at 1440 + 390.
HERO PHOTO — READ THIS: the brief supplied an AI-edited beige version of the
hero photo. Compared with the original it had REDRAWN the people (hair,
smoother patient skin, coat lettering), so it is NOT used (kept only as
assets-source/aesthetics-2026-12-24/treatment-beige-AI-reference-NOT-USED.png).
The live candidate is the ORIGINAL botox-treatment2 photo with only the blue
wall / trim recoloured (colour mask limited to room surfaces that reach the
frame edge; clothing, hair, skin, hands, syringe untouched; script logic in
the receipt). Files public/images/aesthetics/treatment-beige.webp/.jpg
(920x1227) + treatment-beige-640.webp (phones). The old
/images/botox-treatment2.* files stay in the repo. A smoothed patient face on
a Botox page would read as a result: never swap in an AI-redrawn clinical
photo.
PORTRAIT: public/images/aesthetics/bronze-portrait.webp/.jpg/-640.webp, from
the reference file. An AI-made artistic face used as a faded CSS background
behind the treatments heading (not in the page's reading order). It is NOT a
patient and NOT a treatment result: never caption it, never give it alt
text, never use it as a before/after. Rule 18 check: no brand marks.
LOOK: hero photo shown whole (desktop) and dissolved into the espresso with
CSS masks, no frame; gold line beside the label; diamond divider; three gold
symbols above the treatments (the former empty placeholder boxes); gallery
photos staggered with one large soft corner; training photo with melted
edges; FAQ heading left / answers right on computers.
KEPT ON PURPOSE: the Botox photo hover lift Stivo asked for earlier the same
day (brief suggested a smaller 2.5% zoom). The training photo still has its
blue wall (brief authorised only two picture changes).
MOTION: text rises once, gold line draws once, the hero photo settles once
(4.8 s, whole picture as one piece), the portrait fades and settles once
(4 s) when its section arrives, sections fade up. Nothing loops. Reduced
motion / no JS: everything visible and still.
MEASURED (lab, phone profile): performance 92-95 (93-96 before), LCP 1.7 s
(1.0 s before: the photo is now the first thing on a phone), CLS 0;
accessibility 93 before and after (same older footer / landmark items).
OPEN: [x] Stivo: review + approve go-live  [ ] real iPhone check
  [ ] short phones (e.g. 375x667): the booking button starts just below the
      first screen because the photo now leads
  [ ] Mydou position on this page

---

## STATUS @ 2026-12-24 — ABOUT PAGE "ESPRESSO GOLD" (approved by Stivo in chat 2026-12-24, "please do merge"; merged to main)

Owner brief (Stivo, 2026-12-24): design-only "founder editorial" redesign of
/about. Zero wording changes. He saw the before/after screenshots, then
approved the merge.
WHERE IT LIVES: src/pages/about.css (new; every rule scoped to .about-page),
src/pages/About.jsx, keyframes aboutRise / aboutGlow / aboutDepth in
src/index.css. Reuses src/hooks/useReveal.js. No other file touched.
NOT TOUCHED: wording (rendered text identical in EN/FR/ES), locale files, the
portrait files + alt, links, booking (ZANDA_BOOKING_URL), title/meta/JSON-LD,
Nav, Footer. 10 other pages pixel-identical at 1440 + 390.
LOOK: section 1 espresso, her portrait (same v2 files, 525x640, not cropped,
not filtered) in a gold-outlined arch with warm light BEHIND her; cream
regular-weight Playfair h1 with a small gold line; the pull-line gold italic
with a gold side line. Section 2 is CREAM (was espresso) with a curved top,
heading left / four paragraphs right. Section 3 centred under the brand R
(refynme-r-mark-v2.svg as a CSS background, decoration only). Section 4:
credentials in light gold, the same rose button (2px lift on hover).
CREDENTIALS LINE: the SAME string is split at its own " · " in About.jsx so a
credential never breaks mid-phrase on phones. No key added or edited.
MOTION: one entrance (12px rise) for the portrait and each text group, one
5 s warm-up of the light behind her, sections fade up on scroll, and the
gold outline drifts 10px with the scroll position (browsers that support
scroll-driven CSS; others keep it still). Nothing loops, so no pause button.
Her face and body are never animated or distorted. Reduced motion / no JS:
everything visible and still. The portrait stays in view while its section
scrolls (900px+ wide and 681px+ tall only).
OPEN: [x] Stivo: review + approve go-live  [ ] real iPhone check
  [ ] Mydou position on this page  [ ] full-size original portrait still owed (file is 525px wide; shown at
      400px on computers, so slightly soft on retina screens)

---

## STATUS @ 2026-12-24 — AESTHETICS PAGE "ESPRESSO GOLD" (approved by Stivo in chat 2026-12-24, "great let's go live with both"; merged to main)

Stivo 2026-12-24, right after approving the weight-loss page: "apply the
design update to Aesthetics". Design only. He saw the before/after
screenshots, then approved go-live.
WHERE IT LIVES: src/pages/aesthetics.css (new; every rule scoped to
.aes-espresso, a class added beside .aes-page), src/pages/Aesthetics.jsx,
keyframe aesSettle in src/index.css.
SHARED PIECES (moved, not changed): the gold threads/sweeps now live in
src/components/GoldLines.jsx + gold-lines.css (were inside WeightLoss.jsx /
weight-loss.css); src/hooks/useReveal.js is the section-entrance hook for
this page. /weight-loss and 9 other pages pixel-identical at 1440 + 390.
NOT TOUCHED: wording (rendered text identical in EN/FR/ES), locale files, the
6 photographs and their alts (shown whole 3:4, no filter, no grade), links,
#faq / #treatments jumps (still land 88px clear), booking, titles/meta.
LOOK: all sections espresso (was cream / rose); regular-weight Playfair
headings; the locked tagline and "Medical training. Aesthetic eye." are
two-tone (second sentence gold italic, same characters); the 3 treatments
are columns with gold hairlines; the 3 EMPTY grey placeholder boxes above
the treatment names are hidden (display:none, markup kept); phones show the
treatments stacked instead of a sideways swipe row; closing section is
espresso with gold sweeps and a ROSE pill button (was cream on rose).
MOTION: one entrance per section and one 5 s settle on the hero photo.
Nothing loops, so no pause button. Reduced motion / no JS: all visible.
PHOTO HOVER (Stivo 2026-12-24, "popup effect when hover on these photos";
kept by Stivo: "let's keep what you have built"; merged to main): the 4 Botox
photos lift 8px and grow 7% with a gold edge under a mouse pointer. Mouse
devices only (phones have no hover); the photo is not cropped or filtered.
OPEN: [x] Stivo: review + approve go-live  [ ] real iPhone check

---

## STATUS @ 2026-12-24 — WEIGHT LOSS PAGE "ESPRESSO GOLD" (approved by Stivo in chat 2026-12-24, "Please do"; merged to main)

Owner brief (Stivo, 2026-12-24): design-only redesign of /weight-loss to his
approved "Espresso Gold" mockup, with slow cinematic motion on the hero
portrait. He reviewed the recordings and screenshots, then approved go-live.
WHERE IT LIVES: src/pages/weight-loss.css (new; every rule scoped to
.wl-espresso), src/pages/WeightLoss.jsx, keyframes wl* in src/index.css,
public/images/weight-loss/portrait.webp (supplied) + portrait-phone.webp
(a crop of the same file, nothing redrawn).
SHARED FILE TOUCHED: src/pages/PageShell.jsx gained ONE optional prop,
heroExtra (decorative layers inside the hero). Pages that pass nothing are
unchanged (10 other pages pixel-identical at 1440 + 390).
NOT TOUCHED: wording (rendered text identical in EN/FR/ES), locale files,
ResultsGallery.jsx, the 4 patient photos and their alts, Nav, Footer, booking
(still ZANDA_BOOKING_URL), titles/meta/JSON-LD/sitemap, Mydou script tag.
The two-tone headings split the SAME string in the page code (first word /
last two words); no translation key was added or edited.
OWNER-BRIEF EXCEPTIONS (this page only): pill booking buttons in the hero and
closing section; section headings in regular-weight Playfair.
MOTION = CAMERA + LIGHT ONLY. The woman is NOT animated (no image-to-video
tool was available without a paid outside service; brief forbids that without
approval). The whole photo scales as one piece (never bent), light layers
move over it, a pause button stops it, it stops off screen / hidden tab, and
reduced-motion visitors get the still photo. Do not describe it as her moving.
PORTRAIT: an AI-made model image supplied by the owner. It is decoration
(empty alt, aria-hidden). NEVER caption or present her as a patient or as a
result: the real patient photos are further down the same page.
Rule 18 check on the portrait: no brand marks.
OPEN: [x] Stivo: review + approve go-live  [ ] real iPhone check
  [ ] Mydou position could not be checked off the real domain
  [ ] booking button text on rose is 3.66:1 (sitewide, older than this work;
      needs 4.5:1) - owner decision  [ ] pause button label is English only

---

## STATUS @ 2026-12-24 — FLOWING WATER (approved by Stivo in chat 2026-12-24, "yes now i can see it"; merged to main)

Stivo 2026-12-24: "the waterfall remains animated like a real waterfall",
"the top and the bottom". This REVERSES decision (1) of the redesign block
below (water no longer moves). Home page only: hero + closing section.
src/home/Water.jsx: a small WebGL layer inside each <picture>, over the
<img>. It paints ONLY the water (strands sliding down, churn at the pool);
every other pixel is transparent, so the rest is the <img> itself. Starts
after page load when idle, draws only the box around the fall, at 1x,
~30 fps, stops off screen / hidden tab. Still photo stays under reduced
motion, without WebGL, on a failed texture or a lost context.
FALLS in Water.jsx holds where the fall is in each crop (wide, phone,
pool): change a photo, re-measure them. The hero's grade + slow zoom moved
from the <img> to .h-hero__photo so photo and water move as one.
VISIBILITY (Stivo 2026-12-24: "I have not seen the real animation"): the
first version only shifted the photo's pixels; the photo is a long
exposure (smooth silk), so that showed almost nothing (<1% of pixels
changed by >12/255 in 1/8 s). The movement is now PAINTED IN: bodies of
light and shade dropping top to bottom in about 2 s, fine threads, sparkle
(clumps / strands / beads in the shader). Measured on the hero: ~9-13% of
the crop around the fall changes by >12/255 in 1/8 s. Do not go back to
displacement alone. The closing section's photo sits under a dark overlay
(text contrast), so its movement is fainter, most of all on phones.
Checked: motion stays inside the fall at 1440 + 390, top and bottom; no
errors / sideways scroll 320-1920, FR, ES, WebKit engine; reduced motion and
no-WebGL keep the still. Lab speed (phone profile, SOFTWARE graphics, so
pessimistic): 80 vs 88-90 without the water layer the same day; desktop 99.
OPEN: real iPhone check of smoothness + battery feel before/after go-live.

---

## STATUS @ 2026-12-24 — BOTOX PHOTOS (approved by Stivo in chat 2026-12-24, "Please do"; merged to main)

Stivo sent 4 treatment-room photos "for the Botox section". Placed on
/aesthetics under the treatment cards (.aes-shots, CSS at the end of
App.css; 4 across, 2 x 2 on phones; heading reuses the existing
aesthetics.treatments.botox.* strings, no new keys). NOT on Home (no photo
of Mydwine there). Files public/images/aesthetics/botox-room-1..4 (720x960
webp + jpg); originals in assets-source/botox-2026-12-24/.
PHOTO RELEASE: Stivo in chat 2026-12-24: "We are approved to use the
photos" (owner's statement for both patients; the release itself is kept
by the practice, not in this repo).
Rule 18: photos 3-4 had a fashion brand's name/logos on the patient's
jacket: painted out (retouched copies in assets-source/botox-2026-12-24/,
jacket only, nothing else changed). Photo 4 keeps the black block over the
eyes as supplied.

---

## STATUS @ 2026-12-24 — SECURITY UPDATE (approved by Stivo in chat 2026-12-24, "please do"; merged to main)

react-router-dom 7.15.1 -> 7.18.8 plus `npm audit fix` on the build tools
(vite 8.0.14 -> 8.4.6, eslint, postcss; same major versions). npm audit: 0
open. Built pages + CSS byte-identical to main; 15 link targets, history,
FAQ jump, /book, unknown URLs, French, page transition behave the same in
Chrome and WebKit engines.

---

## STATUS @ 2026-12-24 — FULL HOME PAGE REDESIGN (approved by Stivo in chat 2026-12-24, "Reviewed and Approved"; merged to main)

Owner brief (Stivo, 2026-12-24): "Complete premium landing page redesign",
home page only, waterfall mockup as the visual direction. This block REPLACES, for the home page: the hero blocks of
2026-12-08 to 12-12, "Component-specific rules", "SECTION RULES" looks, and
the first 2026-12-24 hero attempt (bright gold, traced wordmark: gone).
Copy, links, order, i18n, FAQ schema, booking and Mydou are unchanged.

WHERE IT LIVES: src/home/ — Home.jsx (all sections + footer), home.css (every
rule scoped to .home, .nav--home or an h- class), faq.js (HOME_FAQ,
re-exported by App.jsx for prerender), shards.js. The old home CSS is still
in App.css, unused: remove it in its own pass after go-live. HeroFalls.jsx
and LiquidRings.jsx (WebGL) deleted: git history has them.
OTHER PAGES: unchanged (pixel-compared, 11 pages x 390 + 1440). Nav.jsx is
shared; everything new in it sits behind the `banner` prop (home only).

OWNER-BRIEF EXCEPTIONS TO THE ABSOLUTE RULES (home page only):
- Rule 1/2: --ink --forest --emerald --ivory --soft-white --text --pink
  #D81B60 --pink-dark --gold-ink, declared on .home. Gold stays the brand
  --gold / --gold-light. Small gold words on ivory use --gold-ink (4.5:1).
- Rule 6: section spacing clamp(64px, 8.6vw, 132px).
- Component CSS + home keyframes live in home.css, not App.css / index.css.
- Pill buttons. Banner "Book Now" pill gone (header button always visible).
STILL IN FORCE: Rule 7 (no button in Why RefynMe), Rule 8 (no town outside
contact/legal), no photo of Mydwine on Home, no before/after without a
release, FAQ English only, logo file untouched.

WATERFALL RULE (Stivo 2026-12-24, after go-live): the waterfall only ever
appears BLENDED into a section background, as in the hero and the closing
section. NEVER as a framed photo on its own: next to a service it reads as
saying something about that service.

DECISIONS: (1) [REVERSED by Stivo 2026-12-24, see FLOWING WATER above] water
no longer moves (brief: no fake moving water): still photo, very slow zoom,
soft mist. (2) R still assembles / separates on
scroll. (3) Aesthetics has NO
picture (Stivo 2026-12-24, after go-live: the waterfall crop was confusing
next to Weight Loss; both treatment photos show Mydwine + a needle). On
phones each service opens with its name, then the picture. (4) Phones: Book Now in the header.
(5) Fonts self-hosted in public/fonts (same two families; no Google call).
(6) New pictures in public/images/home/ are crops of the same CC0 original.
(7) New strings: nav.hormones, home.signal.value1-4, home.cta.call,
home.services.moreLabel/moreAll, home.footerPractice; hero subHeading got its
full stop. FR/ES are drafts: add to the native review.
(8) Hormones link shows in the row from 1400px (EN) / 1720px (FR, ES), below
that in the Services dropdown. 1080/1081 pair unchanged.

MEASURED (lab, local): Lighthouse mobile 94-99, desktop 100; accessibility,
best practices, SEO 100; LCP 2.0 s / 0.7 s; CLS 0. Chrome + WebKit engines.
OPEN: [x] Stivo: approve + merge
  [ ] real iPhone check  [ ] Mydou position on the live page after deploy
  [ ] FR/ES review of the new strings

---

## STATUS @ 2026-12-16 — GEO FIX (MERGED and live: PR #4, merge f5884ea)

Brief: make refynme.com readable by search + AI crawlers. Owner (Stivo)
rulings 2026-12-16: (1) CTA stays "Book a Consultation", never "free";
CLAUDE.md wins over any brief. (2) Address form is now
"966 Park St, Building A, Suite A3, Stoughton, MA 02072" (matches the
grand-opening video + Google Business Profile). (3) Rule 8 stands: the
homepage FAQ is geo-neutral (Massachusetts + link to Contact); llms.txt
may carry the address under "Contact". (4) Instagram
instagram.com/refynmemedical is the only social link (footers + sameAs).
(5) The homepage FAQ ships ENGLISH ONLY and is hidden in FR/ES — never
machine-translate it. GO-LIVE IS A SEPARATE PROMPT (after 2026-12-20).

HOW PAGES ARE BUILT NOW (prerender):
- `npm run build` = vite build → vite build --ssr src/entry-server.jsx
  (→ dist-ssr, deleted afterwards) → node scripts/prerender.mjs.
- prerender writes the English page HTML into dist/index.html (home) and
  dist/_p/<route>.html (every other route), with per-route canonical,
  og:url and meta description (≤150 chars, statewide, map in
  prerender.mjs), plus dist/404.html (plain shell, noindex) and
  dist/sitemap.xml. It FAILS the build if a page renders < 500 chars.
- New route? Add it to App.jsx AND to PAGES in scripts/prerender.mjs (blog
  articles are picked up automatically).
- src/main.jsx: hydrateRoot when #root has markup AND the language is
  English; otherwise clear + createRoot (the old behaviour).
- index.html LANGUAGE GUARD (two inline scripts): a head script decides
  the language like i18n/config.js (saved choice, then browser
  languages); for fr/es a MutationObserver empties #root while the page
  parses, so English never paints; the script after #root (and main.jsx)
  switches it off before React runs. Measured: 0 English frames.
- public/.htaccess: real files/folders as-is → /route and /route/ served
  from /_p/route.html → anything else ErrorDocument 404 (/404.html; the
  app's catch-all still sends visitors home).
  ⚠ ROLLBACK: never restore the OLD .htaccess alone — its fallback serves
  /index.html, which is now the prerendered HOME page, at every URL.
  Roll back by reverting the merge commit on main (CI rebuilds).
- deploy.yml prune step also clears _p/ (so removed pages disappear).
- `vite preview` mirrors the .htaccess rules (plugin in vite.config.js).
- New public files: robots.txt (all crawlers incl. AI bots), llms.txt.
- JSON-LD: MedicalBusiness + founder, hasOfferCatalog (4 services),
  sameAs Instagram; FAQPage on home, built from HOME_FAQ in App.jsx.
  openingHoursSpecification Mon–Fri 09:00–18:00 (round-2 ruling 1 —
  the 2026-10-16 "no openingHours" ruling is LIFTED).
- Footers (both): IG link on the old .footer__social style + "Built by
  Stivens.io" after the copyright line.

ROUND-2 RULINGS (Stivo, 2026-12-16 — each is his instruction):
1. openingHours: LIFTED the 2026-10-16 ban — Mon–Fri 9:00–18:00 in the
   MedicalBusiness JSON-LD (same hours as the public Google profile).
2. Hero: ONE h1. Lines 2 and 3 (and 1) are block spans inside it with the
   same classes; screenshot diff 0 px at 390 and 1280. Hero rule updated.
3. Unique <title> per page, ≤60 chars, no street address, no "free":
   src/pageTitles.js, rendered by the shared Nav (React 19 hoists it);
   articles set their own in Article.jsx (optional seoTitle frontmatter
   for long titles). prerender FAILS on a missing, doubled or >60 title.
4. Approved CSS: the FAQ "Contact page" link and the footer credit are
   underlined (.aes-faq__a a / .footer__copy a, brand variables only).
5. "New office opening soon" REMOVED everywhere (contact.locationNote ×4
   locales, values only) — the practice already sees patients. "Now
   accepting new patients" stays.
6. Privacy Policy "Last updated: December 16, 2026".
7. robots.txt: /images/results/ (patient before/after photos) disallowed
   for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot,
   PerplexityBot, Google-Extended. Regular search crawlers unchanged.
   Never add these photos to llms.txt or the sitemap.
8. "Built by Stivens.io" stays English in every language.
9. .plos/project.json deploy = "hostinger" (was wrongly "vercel").
NOT NOW (separate, after go-live): desktop homepage layout shift (CLS
~0.23, pre-existing); www → apex redirect (a Hostinger setting).
STILL OPEN (owner): FAQ FR/ES/KEA text.
QA NOTE: `vite preview` only mirrors .htaccess through the plugin in
vite.config.js. A preview left running from BEFORE a config change (or
started from another checkout) answers 200 for unknown URLs — on Windows
`localhost` may hit an old IPv6 listener on the same port. Check
`netstat -ano | grep :4173` if a 404 test looks wrong.

---

## STATUS @ 2026-12-12 — HERO FOG BOX

Branch staging-hero-fog-divider, owner (Stivo) approved go-live in chat
2026-12-12 ("ok"). Additive on top of the frameless hero below.
Files: src/App.jsx (layoutHeroStage + two divs), src/App.css (block at end).

DESKTOP (split layout):
1. FOG WALL (.hero__fog-wall): the floor fog bank stood on end — the same
   cream closest-side puffs (p1–p7, heroMistDrift) over a soft 200px base
   band, a STRAIGHT column centred on --wall-x, from the top line to the
   floor. --wall-x = widest copy line + FOG_WALL/2 + 16 (FOG_WALL = 200 in
   App.jsx) so puffs (half-width < 120px) never reach text or buttons.
2. PHOTO EDGE: layoutHeroStage now cuts the photo with a STRAIGHT vertical
   left edge at --wall-x (was a soft diagonal) and a straight top at
   topR = 58px; the photo is clip-path'd at 58px so there is no haze above.
3. TOP LINE (.hero__fog-top): plain 3px var(--espresso) line on the top
   edge from the wall to the screen edge — owner: "no effect, just brown".
   Wall is clip-path'd flat at the same line. Right side stays OPEN.
4. Floor bank + cream band UNCHANGED.
5. LEFT EDGE (2026-12-12, later): the wall is cut with a STRAIGHT left
   edge 30px left of --wall-x (mask layer 1); the heavy fog stays to the
   right. The brown top line starts at that edge → square top corner.
6. CORNER BLEND: over the bottom 340px the edge fades out (mask layer 2,
   unioned) and a wide corner puff p8 rolls left into the floor bank, so
   wall and bank read as ONE fog — owner: "blend like one".
7. CALMER HERO (2026-12-12, owner-approved design review): orbiting
   "RefynMe" letters REMOVED (JSX), birds REMOVED (JSX), particle build-in of
   the caption OFF (HERO_PARTICLES = false in App.jsx — flip to restore);
   hero paragraph trimmed to its first sentence in en/fr/es/kea (values
   only). Mydou's teaser now waits 20s or first scroll — set on stivens.io
   (clients.ts teaserDelayMs), not here.
8. HERO CLARITY (2026-12-12, owner-approved): service line above the
   headline ("Weight loss · Botox & fillers · Hormones & vitamins · DOT
   exams" —
   home.hero.services, reuses .hero__location; items never break
   mid-word), subHeading in sentence case (EN only; FR/ES already were),
   and "Massachusetts · By appointment only" under the buttons
   (home.hero.note). Both count as copy in layoutHeroStage (wall + fog
   stay clear). Fillers ADDED same day — Stivo confirmed 2026-12-12 that
   Mydwine does Botox AND fillers (the 2026-06 card removal is not a
   service ruling).
9. PROVIDER NAME (2026-12-12, owner-approved): "Care led by Mydwine
   Pierre Louis, NP" under the buttons (home.hero.ledBy + hardcoded name,
   never translated), name in bold Playfair gold 20px, links to /about.
   Mydwine's ruling: NO photo of her on the home page — About only.
10. TRUST POLISH (2026-12-12, owner-approved, style only): credential
   rows with gold hairlines, larger 20+ card (2-line label, gold border),
   photo shadow, more air. Additive block at the end of App.css. The
   stock flat-lay stays until Stivo's real clinic photo arrives.
MERGE LESSON (2026-12-12): two branches that both append to the end of
App.css WILL conflict. Merge one branch per command and stop on any
conflict — never chain a commit/push after a merge in one script. (A
half-merged App.css reached main that day; its deploy was cancelled before
it ran and main was repaired from the two approved branch versions.)
OPEN after this pass:
  [ ] Stivo: clinic photo for the Meet Your Provider frame
  [ ] Mydwine: how her name should read if not "Mydwine Pierre Louis, NP"
  [ ] Native review of the new FR/ES strings (services line, ledBy, note)
  [ ] Merged staging branches still on GitHub (staging-hero-*,
      staging-trust-polish, staging-docs-motion-pass, staging-mydou-embed):
      delete from GitHub — this sandbox cannot delete remote branches
PHONES (stacked, ≤900px): wall + top line hidden; the photo's top edge is
a straight crisp line (was a wave) via --top-cut + clip-path.
No new colours, fonts or keyframes. Owner rejected along the way: a
drifting blob column (wanted straight), a flat cream strip (wanted it to
match the floor bank), a puffy/white top line (wanted plain brown).

---

## STATUS @ 2026-12-11 — FRAMELESS WATERFALL HERO

Branch staging-hero-frameless (from main b93a619), code commit 83d68c1.
Owner (Stivo) approved in chat 2026-12-11 ("ship it") after previewing on
his own machine. PUSHED TO THE BRANCH ONLY — NOT MERGED. Stivo merges to
main himself. This REPLACES the waterfall-in-a-card design of 2026-12-08
(item 2 below) and the RIGHT-column spec in "Hero" further down.

Files: src/App.jsx, src/App.css (additive block at the end),
src/components/HeroFalls.jsx, src/index.css (keyframes only) + six images.

1. NO CARD. The waterfall photo is full-bleed on the hero's right
   (.hero__stage, behind the copy), cut by a soft organic diagonal mask
   (blurred SVG data-URL mask, built by layoutHeroStage in App.jsx from the
   measured copy). ≤900px: stacked, photo under the copy with a wavy top.
   layoutHeroStage re-runs on resize, on the copy's animationend and on
   fonts.ready. All geometry (falls line, lip, splash, ridge) is in
   full-photo uv constants above it — change the photo, re-measure them.
2. PHOTO v2 — sharp re-export of the same CC0 original (3840×2323), in
   public/images/hero/:
     waterfall-v2-1280.webp  02c6fcba5c07db9c5b536a42211c069d
     waterfall-v2-1280.jpg   2da81d58283e657f7159a84bf40c54c3
     waterfall-v2-1920.webp  e402c2d01486d1fdff375dc1ace4db50
     waterfall-v2-1920.jpg   92c17c1c0e52ce188c687cfe90bce5bd
     waterfall-v2-2880.webp  2bc474dd38be59f4b68962d2fdfc22c5  (q80, 758 KB — owner's call)
     waterfall-v2-2880.jpg   d0efdd57824a5f4c912c865b7910d20a
   <picture>: phone sources (max-width: 900px) offer 1280 + 1920 ONLY —
   the 2880 file must never load on a phone, even at 3x. The WebGL texture
   follows the still's currentSrc (≤ 4096). waterfall-v1.* are no longer
   referenced; still in the repo, MD5s unchanged.
3. FALLS + LOGO. Desktop: the crop puts the falls ~72% across the visible
   photo (FALLS_AT). The exploded R sits LEFT of the water, over the
   meadow, sized to 50% of the drop (LOGO_OF_DROP; steps down only if the
   solid R would not fit: measured 50% at 1920/1536/1440, 42% at 1024).
   RULE: the solid R never covers the water column; the orbit letters and
   faint ring may run over the water's edge. ≤900px: R centred ON the
   falls at 37% of the drop, orbit ≥16px inside the screen.
   The R SVG is untouched (MD5 5c0dff8b… unchanged).
4. CAPTION (.hero__cap, the ParticleCaption component in App.jsx — its own
   layer in .hero-wrapper, above band and fog). Desktop: directly under
   the R; "Board-Certified" serif gold 34px, "Nurse Practitioner"
   uppercase cream 16px (both × --cap-k where the gap is narrow: ~27/13px
   at 1024), over a wide soft espresso feather (centre 84% — the minimum
   for 4.5:1; measured ≥4.7:1). ≤900px: ON the cream band at the hero
   floor, centred, espresso, 22/12px, no backing.
   PARTICLES: after the R assembles, particles sampled from the rendered
   text gather into the two lines, then crossfade to the real DOM text
   (data-pc wait → run → done). Desktop hover scatters and reforms them.
   ≤1500 particles (≤600 on phones), rAF stops when settled. Reduced
   motion: no particles, crisp text at once. Real text is always in the
   DOM; the canvas is aria-hidden.
5. CREAM BAND at the hero floor (.hero-wrapper::after) is UNCHANGED from
   main — never shrink it. On short split-layout windows the hero gets
   padding-bottom 126px instead, so the buttons clear it.
6. FOG: drifting blobs along the diagonal (.hero__fog) + a heavy bank on
   top of the band (.hero__bank), heaviest under the falls, thinning left,
   stopping under the buttons. ≤6% fog over text and buttons.
7. BIRDS: 2 small gulls in the sky, never at the same time (1 on phones,
   none under reduced motion). Lanes are computed to stay clear of the R,
   caption and orbit letters; they may cross the faint ring.
8. ONE IntersectionObserver in Hero pauses WebGL, fog, birds and
   particles off screen.
New keyframes (index.css): heroMistDrift, heroBirdX, heroBirdY,
heroBirdFlap. No new colours, no new libraries.

Verified in headless Chrome at 1920/1536/1440/1024/768/390 × WebGL on /
off / reduced motion. NOT yet checked on a real iPhone / Safari.

OPEN:
  [x] Stivo: merge staging-hero-frameless → main (merge bbef021)
  [ ] Stivo: real-phone check (Safari)

---

## STATUS @ 2026-12-08 — HOMEPAGE MOTION PASS

Owner (Stivo) approved go-live in chat 2026-12-08 ("let's go live") after
previewing branch staging-hero-stage on his own machine. What shipped:

1. HERO — EXPLODED-VIEW R MARK. The R is drawn as 40 clipped shards of the
   SAME untouched refynme-r-mark-v2.svg (MD5 5c0dff8b… unchanged). Shards
   assemble when the mark enters view and separate in 3D as it scrolls up
   (--ex set by Hero in App.jsx). Keyframe heroShardIn in index.css.
2. [SUPERSEDED 2026-12-11 — see the status block above] HERO — REAL
   WATERFALL in the monogram card (components/HeroFalls.jsx):
   a real photograph as <picture> + a WebGL layer that makes the water flow
   and sends mist past the card edges onto the page. PHOTO: Seljalandsfoss,
   Robert Lukeman / Unsplash, CC0 (via Wikimedia Commons); original in
   assets-source/seljalandsfoss-unsplash-cc0.jpg; Rule 18 check = no brand
   marks. Served files public/images/hero/waterfall-v1.webp/.jpg.
   ⚠ The canvas overhangs the card: the negative insets on .hero__falls
   MUST match PAD in HeroFalls.jsx. .hero__monogram is now overflow:visible
   and .hero-wrapper is overflow-x:clip (keeps phones from side-scrolling).
3. MISSION — LIQUID RINGS (components/LiquidRings.jsx): WebGL layer that
   redraws the gold rings under a swell + pointer ripples. It flags itself
   with a DATA ATTRIBUTE (data-liquid), not a class — React rewrites
   className on that section and wipes any class added by hand.
4. MISSION — GLASS STATS PANEL (.mission__stats, backdrop blur).
5. GLASS NAV — DESKTOP ONLY (≥1081px). ⚠ Never extend below 1081: a
   backdrop-filter on .nav makes it the containing block for the fixed menu
   overlay and clips the phone menu to the bar (measured 80px). Phones keep
   the opaque bar; ≤1080 the scrolled nav has backdrop-filter:none.

All three WebGL/motion layers fall back to the previous still design under
prefers-reduced-motion, without WebGL, or on context loss, and pause off
screen. GLSL note: smoothstep(edge0, edge1) with edge0 > edge1 is undefined
— write 1. - smoothstep(lo, hi, x).

DESIGN-SYSTEM NOTES (owner-requested deviations, recorded not hidden):
- The waterfall photo brings green/violet into the hero. No CSS colour
  variable was added (Rules 1–2 intact); it is image content.
- New animation tokens: heroShardIn. heroOrbit/heroRingPulse unchanged.
- A first version with four floating service chips was REJECTED by the
  owner and removed; do not bring it back.

OPEN after this pass:
  [ ] Mydwine: OK the waterfall photo + its colours in the hero (brand call)
  [ ] Stivo: real-phone check of smoothness (two WebGL layers on Home)
  [ ] Bundle is 584 kB minified — code-split candidate

## STATUS @ 2026-10-20 — MYDOU AI ASSISTANT IS LIVE (read first)

**🎉 Mydou — RefynMe's AI website assistant — is LIVE on refynme.com + www.**
It is served by the stivens.io "Stivo multi-client engine" via ONE script tag
added to index.html just before `</body>` (merge fd8cf24; the ONLY change):
`<script defer src="https://stivens.io/embed/stivo.js" data-client="refynme"></script>`

- **Owner go-live approval (Stivo, 2026-10-20):** "yes" to "send me 'yes, Mydou
  can go live' whenever you and Mydwine are good with it" — the HIPAA/BAA + Rule-14
  approval for this merge.
- **What it is:** the assistant's brain, prompt, fact sheet, and config live on
  stivens.io (NOT in this repo); it is origin-gated to refynme.com / www only;
  the widget is Shadow-DOM isolated so it CANNOT touch this site's CSS. Mydou
  speaks as the practice ("we/our"), answers from refynme.com's published info
  only, never gives medical advice / dosing / eligibility / prices, routes to the
  Zanda "Book a Consultation" button, and can offer a structured "Request a call
  back" form (name + phone/email + interest; no free-text, no health details) that
  emails the clinic (refynmemedical@gmail.com).
- **Verified live (Playwright, cache-busted, Chromium):** bubble renders in
  RefynMe rose, page layout unchanged, 0 console errors, EN + FR round-trips work,
  the dose question is refused and routed to a consultation.
- **This repo owns nothing but that one line.** All assistant behavior/content is
  changed on stivens.io. Do NOT add a second assistant or any assistant code here.
- ⚠ Kriolu: Mydou CAN reply in Kriolu, but KEA stays DARK on refynme.com (Absolute
  Rule 15) — re-enabling Kriolu here is still a separate, gated task; the embed
  does not change that.
- Full lane report: ../ple-prompts/2026-10-20-report-mydou-golive.txt (on the
  owner's box).

## STATUS @ 2026-10-16 (session close — canonical snapshot)

### Shipped today (all live-verified on refynme.com, branches deleted)
1. AUDIT FIXES — merge `19748c8`: 3 disparaging blog articles
   unpublished, blog image refs stripped, footer links fixed
   (FAQ→/aesthetics#faq, Patient Stories/Dermal Fillers/dead socials
   removed), Aesthetics WebP, motion tuning, phone snap rows, active
   nav state, snap-row a11y + gold focus ring.
2. OFFICE ADDRESS — merge `482ca9f`: 966 Park St, Suite A-3,
   Stoughton, MA 02072 in contact/legal contexts + MedicalBusiness
   JSON-LD w/ PostalAddress; status line "New office opening soon.
   Visits by appointment only." ×4 locales; Rule 8 ADDRESS-EXEMPT
   amendment.
3. PAGE TRANSITIONS — merge `43f6287`: Chikel transition (Build
   Studio standard) via data-router conversion + viewTransition on
   all internal links.
4. PROVIDER PHOTO v2 — merge `da13eca`: interim owner-chosen About
   portrait (MD5-gated 525×640, Rule 18 pass, frame reshaped).

### Standing rules (locked today; detail in the sections below)
- POST-DEPLOY VERIFICATION ALWAYS RUNS CACHE-DISABLED (Playwright CDP
  Network.setCacheDisabled). The browser cache WILL serve the
  pre-merge index.html right after a deploy and read as "not
  deployed" — proven 2026-10-16.
- PHONE PREVIEW METHOD: `npx vite preview --host` on the home Wi-Fi
  (http://192.168.86.46:4173 as of 2026-12-11; Node already allowed through the
  firewall). Stivo verifies on his phone BEFORE every merge.
- PAGE TRANSITION = Build Studio standard ported from
  chikelagency.com /styles.css (vt-out .22s cubic-bezier(.4,0,1,1) /
  vt-in .5s cubic-bezier(.22,1,.36,1), −6px/+16px, site-header on the
  fixed nav). ⚠ SPAs need the DATA ROUTER — React Router's
  viewTransition prop is INERT under a declarative BrowserRouter
  (framework/data modes only). MPAs get it free via
  @view-transition{navigation:auto}.
- RULE 8 ADDRESS-EXEMPT (owner 2026-10-16): the street address may
  appear ONLY in contact/legal contexts (footer contact column,
  Contact info block, Privacy, Terms, PostalAddress in structured
  data). Marketing copy, headings, titles, meta/OG/Twitter, and
  areaServed stay statewide Massachusetts. NOT a local re-anchor.
- NO FINANCIAL POLICY FORM for RefynMe (owner decision, recorded
  2026-10-16). Do not draft or add one.

### Open items — by who they wait on
MYDWINE (owner):
  [ ] 6 disparagement strings — yes/no per string (panel2 "not a
      technician", trust "Finally close to home" + "not a number",
      contact "no call centers", aesthetics "see the difference",
      weightLoss "working you over"; + meta descriptions ×3)
  [ ] Full-size original portrait — then fresh MD5 gate + Rule 18
      re-check (watch face / stethoscope engraving at higher res)
  [ ] Read the 4 consents in Zanda
NATIVE SPEAKER:
  [ ] FR/ES draft review (all strings incl. the 2 status-line strings
      from the address pass); values only, keys frozen, delete
      "_status" markers when done. KEA STAYS DARK (own gate).
ATTORNEY:
  [ ] All consents reviewed BEFORE activation
  [ ] Before/after advertising review — the Real Results before/after
      section is LIVE on /weight-loss (shipped 2026-10-17). Owner cleared
      patient consent (signed release on file); attorney/HIPAA review of
      before/after medical-weight-loss advertising was NOT done pre-launch
      and remains open.
OPERATOR (Stivo):
  [~] At move-in: GBP setup + map + remove "opening soon" status line
      (status line REMOVED 2026-12-16 on the GEO branch; GBP is set up)
  [ ] 1200×630 OG share card (og/twitter still the 147×52 nav logo)
  [ ] 2× nav logo export (retina softness at 64px)
  [ ] Footer unification (two implementations: App.jsx + PageShell.jsx
      — every footer/i18n change must hit BOTH until unified)
  [x] studio-skills repo: website-builder skill's REFYNME BRAND table
      de-staled 2026-10-18 (studio-skills master 697fa7d, v1.1): CTA →
      "Book a Consultation", towns → statewide MA, hero hook → current
      headline, banned-words completed. Installed copy synced; claude.ai
      zip re-upload is the only remaining leg (owner click).
COMPLIANCE (outranks ALL site work):
  [ ] Malpractice coverage
  [ ] Attorney review (consent forms — 12 of 14 never revised)
  [ ] Zanda BAA

---

## WHAT THIS SITE IS

Medical aesthetics + weight loss practice website.
Owner: Board-Certified Nurse Practitioner, Massachusetts.
Entity: RefynMe Medical and Wellness, PLLC (Massachusetts).
PRACTICE STATUS: LAUNCHED and operating. This website serves a LIVE
practice. Office: 966 Park St, Building A, Suite A3, Stoughton, MA 02072 — open
and seeing patients, appointment only. Concierge = the care style
(unhurried, personal, one provider), not address-withholding.
(Owner ruling 2026-10-16 — supersedes the "no public street address
by design" positioning.)
Tagline: "Results you see. Confidence you own."
Primary CTA is 'Book a Consultation' — never use 'free' language anywhere on the site.

---

## STACK

- Vite + React 19
- React Router DOM 7
- Pure CSS (no Tailwind, no CSS-in-JS, no component libraries)
- No TypeScript
- Deployed: Hostinger shared hosting via GitHub Actions CI/CD

---

## REPO & DEPLOYMENT

- Repo: github.com/stivensp44-star/-refynme
- Branch: main = live production. Every push deploys immediately.
- Pipeline (as of 2026-06-16): push to main → GitHub Actions → npm run build →
  commits dist/ back to repo → scp-action copies dist/ straight into public_html →
  ssh-action purges stale repo cruft. Server-side git checkout + deploy.sh are GONE.
- Deploy time: ~25 seconds
- Workflow file: .github/workflows/deploy.yml

### Server
- IP: 88.223.85.148, SSH port: 65002
- User: u615309639
- Public HTML: /home/u615309639/domains/refynme.com/public_html
- Deploy script: none — retired 2026-06-16 (replaced by scp-action in the workflow)

### Critical dist/ rule
- dist/ IS tracked in git. It is NOT in .gitignore.
- NEVER add dist/ back to .gitignore.
- Actions commits built dist/ before the scp deploy.
- Because CI pushes a "chore: build dist [skip ci]" commit to main after every
  deploy, local main is usually 1 behind — ALWAYS fetch + reset onto origin/main
  before branching or merging.

### Deploy failure modes (observed 2026-07-04)
- The "Prune stale build assets" SSH step can transiently fail with
  `dial tcp :65002: i/o timeout` (Hostinger SSH). Remedy:
  `gh run rerun <run-id> --failed` — safe; the commit-dist step no-ops when
  dist is unchanged.
- RISK: the prune (`rm -rf images assets`) runs BEFORE the SCP copy. If prune
  succeeds and SCP then fails, the live site serves no assets until a rerun
  completes. Hardening candidate: prune after a successful copy.
- [LIVE since the GEO merge f5884ea] .htaccess now
  answers a REAL 404 (body = /404.html) for a missing path. (Before that
  merge it answered 200 + index.html for ANY missing path.)

### WHITE-SCREEN PATTERN — relative asset base (FIXED 2026-07-11, keep '/')
- Symptom: a NESTED route (/services/dot-exams, /blog/:slug) renders a blank
  white page on DIRECT visit / refresh / shared link — no visible error.
  Client-side navigation to the same page works, which hides the bug.
- Root cause: vite.config.js had `base: './'` (since the initial commit), so
  built index.html referenced `./assets/...`. On a two-segment path the
  browser resolved assets against the subdirectory (/services/assets/...),
  the SPA rewrite served index.html AS the module script (text/html →
  rejected), and React never mounted. One-segment routes worked only by
  URL-resolution accident.
- Fix: `base: '/'` (merge b3a8ad9). NEVER set a relative base on this site.
- Diagnosis check for any future blank page: read the script src in the
  served HTML — if it isn't an absolute /assets/... path, or fetching it
  returns Content-Type text/html, this is the pattern.
- Verification rule this taught: deep-link tests must confirm the page
  MOUNTS (root has children), not just that index.html comes back 200.

### Staging rule — ALWAYS FOLLOW
- All changes go to a staging branch first
- Cous reviews and approves before merging to main
- NEVER push directly to main without Cous approval
- main = live production. Unapproved pushes deploy immediately.

### Before every push
- Run `npm run build` locally first
- Zero errors required before pushing to main
- Every push to main = immediate live deploy

---

## FILE STRUCTURE

ADDED SINCE THIS SECTION WAS WRITTEN (2026-12): src/home/ (Home.jsx, home.css,
Water.jsx, faq.js, shards.js: the whole home page), src/pages/weight-loss.css,
aesthetics.css, about.css (page-scoped styles), src/components/GoldLines.jsx +
gold-lines.css, ResultsGallery.jsx, src/hooks/useReveal.js, src/pageTitles.js,
src/bookingUrl.js, src/entry-server.jsx, scripts/prerender.mjs,
scripts/lock.mjs + tier1.lock.json. So "App.css = ALL component styles" and
"homepage components inside App.jsx" below are no longer the whole picture.

src/
  index.css     ← CSS variables + resets + keyframes ONLY. No component styles here.
  App.css       ← ALL component styles. Single source of truth for styling.
                   i18n LanguageSwitcher styles + overlay visibility fix are
                   APPENDED at the end (additive, cascade-level overrides).
  main.jsx      ← App entry point (imports ./i18n/config.js BEFORE App; DATA
                   router since 2026-10-16: createBrowserRouter + RouterProvider
                   with appRoutes from App.jsx)
  App.jsx       ← Router config + homepage components as inline functions:
                   useInView hook, Banner, Hero, MissionStrip, Trust,
                   ServicesPanels, BrocktonSignal, CtaFooter, Home — all wired
                   to useTranslation() (CoverageSignal + Testimonials REMOVED
                   2026-08-07; Nav moved to components/Nav.jsx 2026-08-07)
  components/
    Nav.jsx              ← THE shared Nav (unified 2026-08-07): hamburger +
                           full-screen overlay on EVERY page. banner prop —
                           homepage renders <Nav banner /> (top: 40px, clear
                           at rest over the hero); all other pages <Nav />
                           via the PageShell re-export (nav--no-banner,
                           top: 0, opaque espresso at rest)
    LanguageSwitcher.jsx ← desktop globe dropdown (EN/FR/ES + disabled
                           "Kriolu — soon" row) + "overlay" flat-pill
                           variant with LANGUAGE eyebrow
  i18n/
    config.js     ← i18next init (en/fr/es/kea, fallback en, detector
                     localStorage→navigator, key "refynme-lang") + <html lang> sync
    locales/*.json ← en.json = source of truth (254 strings; namespaces per
                     page — see I18N section); fr/es/kea = DRAFT machine
                     translations LIVE (marked "_status") pending native review
  pages/
    PageShell.jsx  ← Named exports: Nav, Footer, PageShell (default).
                     Services.jsx imports Nav + Footer directly from here.
                     PageShell props: title, subtitle, credential, children
    About.jsx
    Services.jsx   ← Custom two-column layout. Does NOT use PageShell hero.
    WeightLoss.jsx
    Aesthetics.jsx
    BookNow.jsx
    Contact.jsx
    BlogIndex.jsx  ← /blog — lists all articles as cards (Nav + Footer from PageShell)
    Article.jsx    ← /blog/:slug — narrow 680px reading layout; renders Markdown body
  blog/
    articles.js    ← Loads src/content/blog/*.md via import.meta.glob (eager, ?raw),
                     parses frontmatter, exports date-sorted array + getBySlug(slug)
  content/blog/
    *.md           ← One Markdown file per article. Frontmatter:
                     title, slug, description, date, excerpt (image optional —
                     none since 2026-10-16; renders only if present). Body below 2nd ---.
public/images/blog/  ← Article images (filenames referenced in each article's frontmatter)

---

## DESIGN SYSTEM — NEVER DEVIATE FROM THIS

### Colors (src/index.css — ONLY place CSS variables are defined)

--espresso:       #2C1810   nav solid, primary dark
--espresso-dark:  #1C0F0A   hero bg, mobile overlay bg, 20+ years card
--espresso-mid:   #3D1F14   language-dropdown menu, weight-loss panel
                            letterbox
--gold:           #D4A853   accents, headlines, bullets
--gold-light:     #E2C47A   hover states
--cream:          #FAF6F0   light sections
--cream-dark:     #F0E8DC   image placeholders
--rose:           #C4687A   ALL CTA buttons
--rose-light:     #CC7080   rose tag borders
--white:          #FFFCF8   section backgrounds

NEVER add a new color.
NEVER use a hex value inline — always use the CSS variable.
NEVER change these values.

### Typography

--font-serif: Playfair Display (400, 500, 700, italic) — headlines only
--font-sans:  DM Sans (300, 400, 500, 600) — all body text

NEVER introduce a third typeface.
NEVER use system fonts as fallbacks in visible elements.

### Spacing (non-negotiable)

Section padding desktop: 96px top and bottom
Section padding mobile:  64px top and bottom
Max content width: 1280px, centered, margin: 0 auto
Body paragraphs: letter-spacing 0.01em

### Animations

fadeUp: opacity 0→1, translateY 32px→0
pulse:  opacity 1→0.4→1, 2s infinite loop
heroOrbit: rotateY 0→360deg, 20s linear infinite (hero monogram orbit, 2026-07-17)
heroRingPulse: opacity 0.2→0.45→0.2, 7s ease-in-out infinite (monogram ring)
All keyframes defined in index.css ONLY.
All sections except Hero use fadeUp on scroll via useInView hook
useInView threshold: 0.15

### Component-specific rules

Tag pills (service tags):    border-radius 3px — ALWAYS. Never rounded.
CTA buttons:                 NEVER full-width on desktop
Banner height:               40px, z-index 1001
Nav z-index:                 1000; top: 40px on homepage (below banner),
                             top: 0 via .nav--no-banner on bannerless pages
                             (2026-08-07)
Nav scroll trigger:          >40px scrollY → var(--espresso) OPAQUE + blur(12px)
                             (0.97 translucency removed 2026-08-07 — bleed bug)

---

## HOMEPAGE — COMPONENT ORDER

<Banner />
<Nav banner />
<Hero />
<MissionStrip />
<Trust />
<ServicesPanels />
<BrocktonSignal />
<HomeFaq />        (GEO branch 2026-12-16 — English only; see STATUS block)
<CtaFooter />

DO NOT reorder these.
DO NOT add sections without explicit approval.

---

## SECTION RULES — DO NOT CHANGE THESE

### Banner
CURRENT TEXT: "✦ NOW ACCEPTING NEW PATIENTS ✦" (interim, owner-set 2026-08-07;
FR/ES owner-supplied, KEA machine DRAFT native-gated)
- Practice status: LAUNCHED. Office: 966 Park St, Building A, Suite A3, Stoughton,
  MA 02072 — open and seeing patients, appointment only (status line
  "opening soon" removed 2026-12-16). Concierge =
  the care style (unhurried, personal, one provider), not
  address-withholding. (Owner ruling 2026-10-16; the old "Address
  provided upon booking" / "(address coming soon)" strings are RETIRED —
  Contact + footer + legal pages now carry the street address, with the
  status line "Visits by appointment only." — "New office opening soon."
  was dropped 2026-12-16, round-2 ruling 5)
- Per statewide positioning, banner text must not name any city/town/region
  (the address-exempt rule covers contact/legal contexts only — see GEO
  STRATEGY + Absolute Rule 8).
Gold bg, espresso-dark text, DM Sans 13px, weight 600, uppercase, letter-spacing 0.1em
Rose "Book Now" pill: position absolute, right 24px
Mobile: 11px text

### Hero (REDESIGNED 2026-07-17 — monogram-orbit panel, merge 852f5bb)
- Background: espresso-dark, min-height 100vh
- 2-column CSS grid 1fr/1fr, gap 60px, align-items center (original values)
- Bottom: gradient fadeout to cream
- Left: ONE h1 (.hero__h1) holding 3 staggered block spans with the
  original .hero__heading classes + delays — owner ruling 2026-12-16
  (was 3 h1 elements; looks identical, screenshot diff 0 px). Keep it ONE h1.
  Playfair clamp sizes, weight 700, italic gold middle line
- Above the H1 (2026-12-12): service line (.hero__services, reuses
  .hero__location) — "Weight loss · Botox & fillers · Hormones & vitamins ·
  DOT exams" (home.hero.services).
- Left subtext: two-element structure inside hero__sub-wrap (fadeUp animation on wrap):
  1. hero__sub-heading — gold, DM Sans 18px, weight 600, SENTENCE CASE
     (2026-12-12): "Personalized care for your best health, energy and confidence"
  2. hero__sub — cream 17px, weight 300, rgba(cream, 0.7), margin-top 0,
     FIRST SENTENCE ONLY since 2026-12-12: "At RefynMe Medical Aesthetics and
     Wellness, every care plan is built around your unique goals — from medical
     weight management to aesthetic treatments."
- Left buttons: rose primary "Book a Consultation →" + cream outline secondary "Our Services"
- Under the buttons (2026-12-12, .hero__note): "Care led by Mydwine Pierre
  Louis, NP" (name bold Playfair gold, links to /about) + "Massachusetts · By
  appointment only"
- RIGHT (2026-12-11): the card below is GONE — frameless waterfall stage,
  see "STATUS @ 2026-12-11" at the top for the current spec. The ring,
  orbit and R parts listed here still exist, without the panel.
  Historic: hero__monogram panel in the OLD PHOTO FOOTPRINT (max-width 460px,
  aspect-ratio 3:4, radius 8px, espresso bg, 1px gold-20 border):
  · hero__monogram-ring — 78% circle, gold-30 border, heroRingPulse 7s
    (opacity 0.2→0.45)
  · hero__monogram-r — /images/refynme-r-mark-v2.svg at 40% width (see ASSET
    note below)
  · hero__orbit — 27 spans "RefynMe✦·" ×3 on a 3D ring (rotateY steps,
    translateZ 160px), heroOrbit 20s linear, rotateX(-12deg) tilt,
    backface-visibility hidden, DM Sans 17px gold
  · hero__monogram-cred — bottom-centered: badgeTitle/badgeSub i18n keys
    ("Board-Certified" / "Nurse Practitioner"), serif 700 15px gold /
    10px uppercase 1.2px cream-45
- prefers-reduced-motion: orbit hidden entirely, ring static — R + ring only
- Keyframes heroOrbit + heroRingPulse live in index.css (keyframes-only rule)
- Column collapse at 900px (monogram centers under text; Stivo spec 2026-07-17 —
  the old photo hero collapsed at 768). Mobile padding change stays at 768px.
- Hero is GEO-NEUTRAL. No town name in hero. Ever. (The 2026-07-17 v1
  centered hero briefly carried a Brockton credential by explicit Stivo spec;
  it was superseded the same day — the rule stands satisfied.)
- ASSET: public/images/refynme-r-mark-v2.svg — the BRAND logo's R
  (flowing-hair profile letterform) traced to vector by Stivo (potrace
  1.16, flat #D4A853), supplied byte-exact in-session 2026-07-17 (MD5
  5c0dff8bf3ad22c26e1bc30c85926431) and written verbatim — merge 8e9ef69.
  The interim Great Vibes glyph substitute (refynme-r-mark.svg) is
  DELETED; never regenerate it. The v2 filename is deliberate
  cache-busting — keep it. NO font is loaded for the mark (artwork only,
  Absolute Rule 3).

### Trust Builder
- White bg, 2-column grid, gap 80px
- Left: 4:5 placeholder, gold bracket corners (TL+BR), "20+" years card
- Provider panel image (2026-08-07, v2): stock clinical flat-lay, INTERIM.
  This frame is reserved for Mydwine's professional photograph.
  Replace when her photos are available. Do not treat this slot as
  filled. v2 source is 1122×1402 native — 4:5 matching the frame with
  no crop — retouched to remove a third-party brand mark before use
  (same mark as v1; the pattern Absolute Rule 18 exists for).
  Frame renders at 560px CSS width at 1440 viewport. At 1122px native
  the image is crisp at 1x AND 2x — the v1 retina-softness caveat is
  CLOSED. Mydwine's replacement photo: shoot at 1120px wide minimum.
  assets-source/ holds retouched originals outside public/ so they are
  not copied into dist/ by Vite and not publicly fetchable. Do not move
  source assets into public/.
- Right: label → heading → body → 3 credential rows (✦ gold, gold hairline
  dividers since 2026-12-12) → rose CTA
- Style polish 2026-12-12 (status item 10): photo shadow, 20+ card 56px /
  2-line label / gold border. Photo swap planned: Stivo's real CLINIC photo
  (no people) replaces the flat-lay when he has it — same 4:5 frame,
  Rule 18 check first. No other stock swap in the meantime (owner ruling).
- Heading: "Expert care. Finally close to home." — "home." is italic rose

### Services Panels
- Cream bg
- Panel 1 (Weight Loss): espresso left col, photo right col
  Label gold: "01 – Medical Weight Loss"
  Tags gold border 3px radius: GLP-1 Injections | Oral Medications |
  Dietary Guidance | Ongoing Support
  IMAGE SHIPPED 2026-08-07: weightlost.webp/jpg (before/after jeans
  illustration, no person depicted) — object-fit: contain on the
  espresso-mid letterbox, lazy-loaded, served via <picture>
- Panel 2 (Aesthetics): photo left col, white right col
  Label ROSE (not gold): "02 – Aesthetic Services"
  Tags rose border 3px radius: Botox | Dermal Fillers |
  Lip Enhancement | Jawline Sculpting
  "Before / After Photo" placeholder = the LAST empty homepage image
  slot. STANDING POLICY: no before/after image ships without a real
  consented patient and a signed written release on file. The
  placeholder stays empty until that exists.

### Testimonials — REMOVED 2026-08-07
- Section deleted sitewide (component, data array, CSS block, i18n keys):
  the three testimonials were unverified and could not remain live.
- POLICY (locked 2026-08-07): no testimonial ships without a real,
  identified patient and a signed written release on file. No placeholder,
  sample, or composite testimonials at any time.
- Rebuild is a future task, gated on released and verified testimonials.

### Signal section (code component still named BrocktonSignal — rename is a
    future refactor, not copy)
- Background: #0F0806
- Decorative circles: gold border, opacity 0.1, absolute centered
- Heading (no-comparison copy, 2026-08-07): "Why" cream + italic gold
  "RefynMe."
  Playfair clamp(40px, 8vw, 104px) all widths (restored 2026-08-07 for the
  two-word heading; measured 40 / 61.44 / 104px at 375 / 768 / 1440, no
  clip), letter-spacing -0.03em
- Body: approved no-comparison paragraph — describes what RefynMe does,
  makes no claim about anyone else, names no geography. No geographic name
  may enter this section. (See Absolute Rule 17.)
- NO CTA BUTTON. This section has no button. Do not add one.
- The old Brockton-vs-South-Shore conflict is RESOLVED by the statewide
  positioning ruling (owner, 2026-08-07).

### CTA + Footer
- CTA inner box: espresso bg, border-radius 12px, 2-column grid
- Rose button: "Book a Consultation →"
- Footer: espresso bg, 4 columns (Brand | Services | Company | Contact)
- Copyright: © 2026 RefynMe. NOT 2025. Never 2025.

---

## SECONDARY PAGES — CURRENT STATE

Most pages use <PageShell /> from src/pages/PageShell.jsx.
PageShell accepts: title, subtitle, credential, children props.
PageShell: solid espresso nav + centered hero section + optional children + footer.

Exception — Services page (/services): custom two-column layout.
Does NOT use PageShell hero. Imports Nav + Footer directly from PageShell.
Left column: credential line → "Our Services" heading → intro copy → rose CTA.
Right column: 4 clickable service cards (gold left border, translateX hover).

### Nav brand — gold logo image (LIVE since 2026-07-04)
The single shared Nav (src/components/Nav.jsx — unified 2026-08-07) renders
the brand as:
  <img src="/images/refynme-logo-gold.png" alt="RefynMe Medical Aesthetics & Wellness"
       className="nav-logo-img" />
wrapped in the existing home <Link to="/">.
- Asset: public/images/refynme-logo-gold.png — 147×52 transparent PNG, flat gold
  EXACTLY #D4A853 (var(--gold)), ".com" cropped (owner decision: never show TLD in nav).
- Sizing (App.css): .nav-logo-img 64px desktop / 48px ≤768px; hovering .nav__logo
  scales the image 1.12 (0.3s ease).
- The old text wordmark JSX (.nav__logo-mark/-text/-gold spans) is GONE; its CSS
  rules remain in App.css as a working fallback if the image is ever pulled.
- NEVER reintroduce CSS-filter recolor chains (brightness/invert/sepia) on logo
  images — proven to destroy artwork or produce flat silhouettes (2026-07-04).
- Known gap: asset is ~1× resolution for 48px, so 64px is slightly soft on
  retina. A 2× export (~400px wide, same flat art, transparent, no ".com")
  is a drop-in upgrade — ask the logo's creator.
- History: six treatments of the original neon-glow screenshot all failed at nav
  size (illegible smears). Flat art de-blends cleanly; glow screenshots never
  work. Obsolete refynmelogo*.png assets deleted 2026-07-04 (in git history).

### Nav links (ONE shared Nav — src/components/Nav.jsx, every page)

NAV RULE (locked 2026-08-07): there is ONE Nav. Nav changes are made once,
in src/components/Nav.jsx — there is no second Nav to update. PageShell
re-exports it for its existing importers; the homepage renders <Nav banner />.
The old duplicate (which left secondary pages with NO mobile navigation at
all) was the root cause of the mobile-nav hole and must never come back.

NAV BREAKPOINTS (locked 2026-08-07): the hamburger breakpoint (≤1080 shows
the hamburger, hides links + desktop Book Now) and the overlay display
cutoff (≥1081 sets .nav__overlay display:none) are a MATCHED PAIR. Changing
one without the other produces a visible hamburger that opens nothing, with
no console error. They must always move together. (See Absolute Rule 16
for the verification requirement.)
- The old 768 / 1081 numbers were inherited, not derived. Measured
  2026-08-07 (FR worst case): the link row has 0px slack 769–1000px,
  16px at 1040, 36px at 1080 — against a 104px dropdown trigger.
  Dropdown-from-769 is not possible without inventing a third layout.
- Overlay focus trap: initial focus fires on a DOUBLE requestAnimationFrame
  after the open class commits (the open state flips visibility with 0s
  transition; the 0.3s delay is close-only). Do NOT replace with a
  timeout — a timer races the style flush and fails silently.
About | Services | Weight Loss | Aesthetics | DOT Exams | Contact
DOT Exams links to: /services/dot-exams

### Routes
  /about                          → About Us (custom full page, approved FINAL
                                    copy; does NOT use the PageShell hero)
  /services                       → Our Services (custom two-column layout)
  /weight-loss                    → Medical Weight Loss (PageShell, fully built)
  /aesthetics                     → Aesthetic Services (custom layout, built
                                    2026-06-14; does NOT use the PageShell hero)
  /services/dot-exams             → DOT Medical Exams (PageShell, fully built)
  /services/hormone-vitamin-therapy → Hormone & Vitamin Therapy (PageShell, built 2026-06-23)
  /book                           → EXTERNAL redirect to the Zanda booking URL
                                    (BookRedirect in App.jsx, window.location.replace,
                                    2026-08-09; was Navigate→/contact 2026-06-23).
                                    BookNow.jsx kept in repo but orphaned — not routed.
  /contact                        → Contact Us (form + phone/email; Formspree xkoaekjo)
  /privacy-policy                 → Privacy Policy (2026-06-23)
  /terms                          → Terms & Conditions (2026-06-23)
  /blog                           → Blog index (BlogIndex.jsx, built 2026-06-23)
  /blog/:slug                     → Article (Article.jsx, dynamic; unknown slug → /blog)
  *  (catch-all)                  → REDIRECTS to / (Navigate replace, 2026-06-23) — prevents
                                    blank screen on unknown URLs.

### Booking CTAs (sitewide — ZANDA HEALTH, owner ruling 2026-08-09)
ALL live booking CTAs ("Book a Consultation" / "Book Now" — 17 elements
across 13 files) open the canonical Zanda Health online booking URL in a
NEW TAB (target="_blank" rel="noopener noreferrer"):
  https://clientportal.zandahealth.com/clientportal/refynmemedicalaestheticsandwel/appointment-booking
- Single source of truth: src/bookingUrl.js (ZANDA_BOOKING_URL). Never
  hardcode the booking URL at a call site.
- This SUPERSEDES the 2026-07-11 "all booking CTAs → /contact" convention
  (owner decision 2026-08-09).
- TWO SEPARATE FLOWS (standing architecture):
    Booking           → Zanda Health (all appointment CTAs + /book)
    General inquiries → /contact → Formspree (xkoaekjo)
- /contact REMAINS the general inquiry page (Formspree form xkoaekjo).
  The nav Contact link, footer contact links, and mailto/tel links still
  point there. Booking CTAs do NOT.
- CONTACT PAGE STATUS: /contact is ACTIVE and intentional — NOT retired,
  and no longer part of the appointment-booking funnel. It serves
  general questions, inquiries, concerns, and messages to the practice.
  The Formspree endpoint xkoaekjo is intentional and must NOT be removed
  — Zanda does NOT replace Formspree; they have separate
  responsibilities.
- Contact copy alignment (FUTURE review — do not change without a task):
  the page still carries booking-era wording ("REQUEST A CONSULTATION"
  eyebrow, Formspree _subject "New consultation request", the
  APPOINTMENTS footer-strip cell). May be reviewed later for
  general-inquiry alignment. The shipped 2026-08-09 readability work is
  unaffected and stands.
- History: Calendly abandoned 2026-06-23 → /contact era (2026-06-23 to
  2026-08-09) → Zanda Health direct booking (2026-08-09).

### Zanda Health platform status (admin setup COMPLETE 2026-08-09)
- Client Portal ENABLED and online booking ACTIVE. Practitioner
  availability is configured for online booking.
- Services live in the portal (expanded 2026-08-09 beyond the original
  Initial Consultation): Initial Consultation · Regular · Follow Up
  After Initial Visit · Weight Loss Consultation · Botox Consultation /
  Treatment · DOT.
- Saleable Categories created and assigned:
    General/Follow-Up → Initial Consultation, Regular, Follow Up After
                        Initial Visit
    Weight Loss       → Weight Loss Consultation
    Aesthetics/Botox  → Botox Consultation / Treatment
    DOT               → DOT
  Portal category filtering is part of the booking experience — patients
  can distinguish general/follow-up, weight-loss, aesthetics/Botox, and
  DOT services inside the portal.
- Zanda and Formspree serve SEPARATE purposes: Zanda = appointment
  booking; Formspree = /contact general-inquiry form. Neither replaces
  the other.
- ACCURACY RULE: the structure above is documented AS CONFIGURED. Do NOT
  state that a given service is currently bookable online unless its
  practitioner / Client-Portal assignment has been verified. Do not
  record prices, deposits, service descriptions, practitioner
  assignments, treatment protocols, scheduling rules, or online-booking
  eligibility unless verified in the portal.

### Zanda UX — service selection (OPEN optimization, NOT implemented)
- The website links to Zanda's generic /appointment-booking route. With
  multiple services live, Zanda presents ITS OWN service-selection step
  before the calendar. The website can NOT currently preselect a service
  or jump to a service-specific calendar — no supported Zanda
  service-specific deep link has been verified. Do not claim otherwise
  anywhere (site copy, docs, or tasks).
- Desired future UX (unbuilt): service-specific website CTA →
  corresponding Zanda service → calendar in as few clicks as possible.
  Any build task here is GATED on verified evidence of a supported Zanda
  service-specific deep link.

### Services page — card list (in order)
  1. Medical Weight Loss       → /weight-loss
  2. Aesthetic Treatments      → /aesthetics
  3. Hormone & Vitamin Therapy → /services/hormone-vitamin-therapy
  4. DOT Medical Exams         → /services/dot-exams

Do not build out secondary pages without session instruction.

### Blog (data-driven, built 2026-06-23)
- Architecture: ONE Article template + BlogIndex, fed by Markdown. To add an article,
  drop a new .md file in src/content/blog/ — no code, no route, no rebuild of structure.
- Content: src/content/blog/*.md. Frontmatter keys: title, slug, description, date,
  image, excerpt. Body is everything after the second `---`.
- Loader: src/blog/articles.js — import.meta.glob('../content/blog/*.md', {eager:true,
  query:'?raw', import:'default'}), manual frontmatter parse, default export is the
  date-DESC array; named export getBySlug(slug).
- Rendering: react-markdown (dep added 2026-06-23) renders the body in Article.jsx.
- Routing: /blog (index) + /blog/:slug (dynamic). Unknown slug → <Navigate to="/blog">.
  Deep links work via existing public/.htaccess SPA rewrite.
- SEO (Phase 1): per-article <title>/<meta description>/<link canonical>/OG tags rendered
  inside Article.jsx — React 19 hoists them into <head>. No react-helmet.
  Phase 2: BUILT on the GEO branch (2026-12-16) — every route incl. /blog/* is
  prerendered at build and listed in the generated sitemap.xml (see STATUS block).
- Styles: .blog-*, .article*, .blog-prose in App.css (additive). All CTAs are rose
  (btn--rose) per the all-CTA-buttons-rose rule — no gold CTA.
- Footer "Blog" link → /blog in both App.jsx and PageShell.jsx.
- Article images: NONE ship (2026-10-16) — public/images/blog/ never existed and
  the image: frontmatter keys were removed so no dead <img> renders. To give an
  article an image again: create public/images/blog/, add the file, restore the
  frontmatter key (Article.jsx renders it conditionally).

---

## I18N — PHASES 1A + 1B + 2 DRAFTS LIVE (2026-07-11) · KEA DARK (2026-08-07)

Infrastructure AND draft content are live SITEWIDE. FR/ES render
machine-drafted translations (Stivo-authorized 2026-07-11) on the homepage and
every content page, marked DRAFT pending native review. THREE locales ship:
en / fr / es. KEA is DARK — see the next section.

### KEA — DARK (disabled 2026-08-07)
- KEA disabled 2026-08-07: removed from the language switcher AND from the
  i18n config import, so Kriolu strings no longer ship in the production
  bundle. src/i18n/locales/kea.json RETAINED in the repo (all strings +
  "_status" DRAFT marker intact; the 2026-08-07 statewide-positioning value
  edits apply to it like the other locales).
- Persisted 'kea' values in the refynme-lang localStorage key are migrated
  to 'en' at boot (snippet in src/i18n/config.js, ahead of i18n.init).
- ROOT CAUSE: Phase 1b drafts merged to main 2026-07-11 (merge 2a21ef5)
  with KEA included, despite the standing gate requiring native-speaker
  review before shipping. Unreviewed machine-translated Kriolu was live to
  real visitors for 27 days. The gate existed and was not enforced at
  merge time.
- RE-ENABLE requires ALL of: native-speaker review of every KEA string,
  explicit owner approval, documented sign-off. (See Absolute Rule 15.)

### Architecture
- i18next + react-i18next + i18next-browser-languagedetector
- Languages: en (default/fallback), fr, es — kea DISABLED 2026-08-07
  (see KEA — DARK above; not in supportedLngs, not imported)
- Detection: localStorage first (key `refynme-lang`), then navigator;
  `nonExplicitSupportedLngs: true` (fr-FR → fr)
- `src/i18n/config.js` also syncs `<html lang>` on init + every language change
- Wired: the shared Nav (components/Nav.jsx), BOTH Footers, all homepage
  sections, all content pages: Services, Weight Loss, Aesthetics, DOT Exams,
  Contact (full form), Hormone & Vitamin Therapy, About (re-wired 2026-07-11
  night after its rewrite — new 18-key about.* namespace REPLACED the orphaned
  one, stale values deleted), plus PageShell's own strings
- About copy note: the ENGLISH About values in en.json are the approved FINAL
  copy verbatim (the em-why sentence is split across phil1Before/phil1Em/
  phil1After and must reassemble exactly). Do not edit them. The italic word
  carries per language: why / pourquoi / por qué / pamodi.
- STILL ENGLISH BY DESIGN (each needs its own decision before changing):
  · Privacy Policy + Terms — legal text; machine translation = liability;
    if ever translated, needs an English-binding disclaimer decision first
  · Blog — Markdown articles; translating = per-language content strategy
  · Aesthetics hero heading — it IS the locked tagline (hardcoded in JSX
    with a comment; never extract it)
  · Image alts, provider name, BookNow.jsx (orphaned redirect)

### en.json IS THE KEY CONTRACT — KEYS ARE FROZEN
- 254 strings (2026-08-07: −13 — testimonials 8, coverage 2, hero cred3
  pair 2, trust.cred4 1, removed sitewide; 4 unused cred1/2 keys remain), nested semantic keys: nav.*, footer.*, home.*, pageShell.*,
  services.*, weightLoss.*, dotExams.*, hormone.*, aesthetics.*, contact.*,
  about.*
- 1b SHIPPED (2026-07-11): machine-drafted FR/ES values are LIVE, each file
  marked `"_status": "DRAFT — machine translation, pending native review"`.
  (KEA shipped then too, in breach of the review gate — DARK since
  2026-08-07; see KEA — DARK.)
- NEXT = NATIVE REVIEW: reviewed values replace the drafts, then the "_status"
  line is DELETED. That marker leaving the files = review complete.
  NO key changes, NO code changes — values only, in BOTH steps.
- Do not re-draft or "improve" translations without instruction. The one-time
  machine-draft authorization was Stivo's explicit 2026-07-11 decision.

### TRANSLATION CONSTRAINT (Stivo, locked 2026-07-11)
- The banned-word list applies IN TRANSLATION: no equivalents of journey
  (voyage/viaje/viaji), transform*, holistic (holistique/holístico),
  cutting-edge (pointe/vanguardia), free (gratuit/gratis/grátis), affordable.
- The "Book a Consultation" CTA must NEVER gain free/gratuit/gratis/grátis.
- Medical terms stay untranslated: GLP-1, Botox, Dysport, semaglutide,
  tirzepatide, DOT.
  RATIONALE (Stivo ruling, recorded 2026-08-07): medication names must match
  what appears on the patient's pharmacy label, prescribing information, and
  packaging. A patient with limited English should never have to work out
  that the site's word and the box's word are the same drug. (A 2026-08-07
  ES "Semaglutida" localization was applied and same-day REVERTED under this
  rule — do not re-localize INN spellings in any locale.)
- Tagline + legal entity name stay English (excluded from extraction anyway).
- Voice: FR = vous (formal-warm), ES = tú (warm), KEA = Santiago Kriolu
  bu-form. Feminine provider forms where the language forces gender
  (praticienne / especialista / une voisine / una vecina).

### NEVER EXTRACT — hardcoded identical in every language
- Logo alt text
- Phone 774-312-9806, email refynmemedical@gmail.com
- Legal name "RefynMe Medical and Wellness, PLLC"
- Tagline "Results you see. Confidence you own."
- Town proper nouns, stat figures (20+/100%/NP/MA), social abbreviations
  (IG/TK/FB), the Aesthetics panel's temporary photo-placeholder label
  (the last remaining placeholder label)

### LanguageSwitcher responsive behavior (dropdown since 2026-08-07)
- >1200px: globe dropdown in the nav row (full trigger), before Book Now
- 1081–1200px: compact dropdown trigger (nav row has no slack)
- ≤1080px ALL pages: nav collapses to the hamburger; the switcher lives in
  the overlay (flat pills, full language names, LANGUAGE eyebrow, 44px
  targets)
- GAP CLOSED (2026-08-07, second pass): hamburger breakpoint raised
  768 → 1080 and the overlay display cutoff raised 769 → 1081 to travel
  with it. The 769–1080 band previously had NO switcher on any page (and,
  mid-fix, a hamburger that opened a display:none overlay — the exact
  failure the NAV BREAKPOINTS matched-pair rule exists to prevent).
  A switcher is now reachable at EVERY width. Selection persists via
  localStorage from wherever last set.

### Verification gotchas
- The CSS minifier rewrites `@media (max-width: 1080px)` to range syntax
  `(width<=1080px)` — grep the deployed CSS for the range form.
- Claude-in-Chrome runs on Stivo's REMOTE machine — it can NOT reach this box's
  localhost. Verify i18n behavior headlessly in Node (mock localStorage/navigator,
  run the real config.js with JSON imports rewritten to import-attributes) or
  against the live site (the public site IS reachable from his browser).
- Live-verifying non-ASCII strings: PowerShell's Invoke-WebRequest decodes the
  JS asset as Latin-1 (no charset header) — accented/em-dash strings read as
  false misses. Decode `RawContentStream` bytes as UTF-8 before .Contains().
- PS 5.1 splits `git commit -m` here-strings at embedded double quotes —
  write the message to a file and use `git commit -F <file>`.

### Deferred items logged by the 2026-07-11 multi-agent review (do not "fix"
without a task): placeholder locales bundle ~3×5KB duplicate English until 1b
(spec said import all four); footer i18n key maps are hand-duplicated in
App.jsx and PageShell.jsx (pre-existing two-footer architecture — every 1b
touch must hit BOTH copies or the missed one renders raw keys). The nav half
of this duplication was RESOLVED by the 2026-08-07 Nav unification; the two
Footers remain separate.

---

## GEO STRATEGY (REWRITTEN 2026-08-07 — statewide positioning)

### Positioning (ADDRESS-EXEMPT amendment, owner ruling 2026-10-16 —
### this is NOT a local re-anchor)
- The practice street address (966 Park St, Building A, Suite A3, Stoughton, MA
  02072) may appear ONLY in contact/legal contexts: footer contact
  column, Contact page info block, Privacy Policy, Terms, and the
  PostalAddress inside structured data. Marketing copy, headings, page
  titles, meta/OG/Twitter descriptions, and areaServed stay statewide
  Massachusetts. No city/town anchor anywhere else.
- "Massachusetts" remains the only permitted geographic reference in
  marketing surfaces (proper noun; stays English in all four locales).
  The address itself is English in all four locales (never translated).
- Boston/Providence no longer appear in UI copy (the 2026-08-07
  no-comparison pass removed the drive-destination contrast from the Signal
  and About sections); one historical blog mention remains under owner
  review. They must never return as positioning anchors.
- The old homepage reach line ("Serving Brockton, Stoughton…") is CANCELLED.

### City Landing Pages (FUTURE option — NOT a build item)
- Gated on BOTH a confirmed practice address AND an explicit owner decision
  to re-anchor locally. Do not draft, scaffold, or build without both.

### Google Business Profile
- UNBLOCKED by the confirmed address (966 Park St, Building A, Suite A3, Stoughton,
  MA 02072) — DEFERRED until move-in (operator action, not a site edit;
  owner ruling 2026-10-16)

---

## COPY RULES — ENFORCED EVERYWHERE

- Talk to ONE person in body copy and headings. Never "patients" or
  "women" in persuasive copy. Status announcements (banner, intake
  capacity) may use plain plural nouns. (Amended 2026-08-07.)
- Lead with the problem, not the service — but ONLY where the problem is
  the patient's own situation. Never frame the problem as another
  provider's failure (Absolute Rule 17). Where that would be unavoidable,
  lead with what RefynMe does. (Amended 2026-08-07.)
- NP credential is a feature. Never a disclaimer.
- Primary CTA is 'Book a Consultation' — never use 'free' language.
- Short sentences. Short paragraphs.

### Banned words — NEVER appear on this site
journey | transform | transformation | holistic |
cutting-edge | wellness journey | affordable

---

## COMPLETED THIS SESSION (2026-10-17 — REAL RESULTS before/after on /weight-loss — 🎉 MERGED + LIVE-VERIFIED)

🎉 SHIPPED 2026-10-17: owner (Mydwine reviewed + approved) go-live;
merge `1aa698a` (--no-ff, history kept); deploy run 39095299758 GREEN
(CI dist commit `404047d`). LIVE on refynme.com.

WHAT SHIPPED — a "Real Results" before/after section on the Weight Loss
page (new src/components/ResultsGallery.jsx), placed in WeightLoss.jsx
AFTER "What to Expect" and BEFORE the Section-5 CTA. Two before/after
pairs (one patient, owner-confirmed), pure-CSS additive (.wl-results* in
App.css, design tokens only), aspect-ratio 3/4 + object-fit:contain (zero
crop), lazy/async imgs with explicit 900×1200, before/after label pills
(3px). i18n weightLoss.results.* added to all 4 locales (en + native-
reviewed FR/ES; KEA English/dark). NO gallery CTA (owner dropped it;
Section 5's CTA is the only one).

PHOTO RELEASE: signed written patient release ON FILE (owner Stivo, this
session). Photos are real, unedited, MD5-gated before AND after copy.
LOCKED HASHES (public/images/results/, live-verified 200 + image/jpeg +
MD5 over HTTP on refynme.com):
  weightloss-set1-before.jpg  218c9b0a2f5f9209df33c33cf3f9e770
  weightloss-set1-after.jpg   d00b05288759b4839fdc4e4b64a305bb
  weightloss-set2-before.jpg  9bd5853d6f2c1d77be4ae38bcfe06fcf
  weightloss-set2-after.jpg   fd6cb74da5eab94fe185daa38b8811c1

TIMEFRAME GATE: RESULTS_TIMEFRAME constant at the top of ResultsGallery.jsx
is EMPTY → the caption line ("Medically supervised GLP-1 program · …") is
hidden entirely (no "·", no blank). Owner shipped without a timeframe; when
a real value is provided it is a one-line edit PLUS i18next count keys
(owner-approved method: results.timeframe_one/_other per locale, e.g.
"{{count}} months" / "{{count}} mois" / "{{count}} meses") so the unit
localizes. Never invent a timeframe.

LIVE VERIFICATION (curl from box, cache-busted): all 4 images 200 +
image/jpeg + MD5 == locked hashes; deployed bundle (index-Dfl6fnIF.js)
contains "Real patient. Real results." + the caption template + the image
path. Build zero NEW warnings (chunk-size >500kB pre-existing). code-reviewer
PASS (no code blockers).

🔴 OPEN (see ATTORNEY open item): attorney/HIPAA review of before/after
medical-weight-loss advertising was NOT done pre-launch. Consent cleared by
owner; advertising/HIPAA legal review still owed.

---

## COMPLETED THIS SESSION (2026-10-16 — PROVIDER PHOTO v2 — 🎉 MERGED + LIVE-VERIFIED)

🎉 SHIPPED 2026-10-16: Stivo phone-verified + typed merge approval;
merge `da13eca` (--no-ff); deploy run 38937584868 GREEN. LIVE-VERIFIED
on refynme.com/about (cache-disabled Playwright): WebP serving at both
widths (340×414 @1440, 260×317 @390; natural 525×640 loaded; contain;
cream bg), both v2 assets 200 w/ correct content-types,
assets-source/ correctly NOT publicly served (SPA fallback
Content-Type), zero console errors, zero overflow.
staging-provider-photo DELETED local+origin after the live pass.
STILL OPEN: the full-size original replaces this interim asset later —
fresh MD5 gate + Rule 18 re-run required on that pass (watch face +
stethoscope engraving may resolve at higher resolution). The About
frame CSS is already shape-agnostic within 525/640 (swap = assets +
width/height attrs + aspect-ratio value if the ratio changes).

Original branch record (now merged):
## COMPLETED THIS SESSION (2026-10-16 — PROVIDER PHOTO v2, staging-provider-photo, AWAITING STIVO PHONE VERIFY + MERGE)

INTERIM About-intro photo swap (owner Mydwine chose the photo, Stivo
confirmed; a full-size original replaces it later):
- SOURCE: Desktop\newrefynmepic.png — MD5 VERIFIED
  E0D3303030A9FAA3C4500F15088B0331 (exact match, gate passed), 525×640
  PNG with transparency. Original copied to
  assets-source/newrefynmepic.png (never served; MD5 re-verified on
  the copy). NO upscale/sharpen/retouch/AI edit — native size only.
- RULE 18 BRAND-MARK CHECK (this asset, at native res): PASS — watch
  face shows no legible logo, stethoscope no legible engraving,
  lab-coat chest embroidery reads as personal monogram lettering, not
  a commercial mark. ⚠ RE-RUN Rule 18 on the future full-size
  original — higher resolution may resolve the watch face/engraving.
- DERIVATIVES (ffmpeg, native 525×640): provider-about-v2.webp
  (alpha preserved, yuva420p, 48KB, q90) + provider-about-v2.jpg
  (flattened onto brand cream #FAF6F0 = var(--cream), 51KB). v2
  filenames = cache-bust. OLD provider-about.* files KEPT (no deletes
  this pass).
- About.jsx: <picture> block only — v2 paths + width/height 525/640.
  FINAL copy untouched.
- App.css additive: .about-photo reshaped to HER photo (aspect-ratio
  525/640, object-fit contain = zero cropping, background var(--cream)
  behind the transparent WebP cutout, max-width 525px so it never
  exceeds native). Radius/gold border inherit unchanged; the
  .about-photo-pic 260/340px widths already sit under the 525 cap.
- VERIFIED (local preview, cache disabled): /about at 1440 → rendered
  340×414 (WebP served, ratio exact, contain, cream bg, under cap);
  at 390 → 260×317; zero console errors, zero overflow, full figure
  visible both widths.

---

## COMPLETED THIS SESSION (2026-10-16 — PAGE TRANSITIONS — 🎉 MERGED + LIVE-VERIFIED)

🎉 SHIPPED 2026-10-16: Stivo phone-verified; merge `43f6287` (--no-ff;
final branch commits incl. the approved .aes-treatments
scroll-margin-top 88px parity fix); deploy run 38932339563 GREEN.
LIVE-VERIFIED on refynme.com (cache-disabled Playwright): 17
direct-load routes incl. /book (redirect target proven = Zanda URL)
and the 3 deleted blog slugs (→ /blog) + nonsense (→ /);
startViewTransition fires on internal links (instrumented: 1 per nav
click) and NOT on the language switcher; "See Treatments" jump = ZERO
transitions and lands at 88px clear of the nav (scroll-margin proven
live); cross-page FAQ lands 88px; reduced-motion →
::view-transition-old(root) animation none; overlay tap → closed on
the new page; zero console errors; zero overflow at 1440 + 390 across
10 pages. staging-page-transitions DELETED local+origin after the
live pass.

STANDING NOTE (Build Studio): the page transition is the studio
standard ported from chikelagency.com /styles.css — same values
everywhere (vt-out .22s cubic-bezier(.4,0,1,1) / vt-in .5s
cubic-bezier(.22,1,.36,1), −6px/+16px, site-header on the fixed nav).
⚠ SPAs need the DATA ROUTER for it: React Router's viewTransition
prop is framework/data-mode only — a declarative BrowserRouter
silently ignores it (this repo was converted 2026-10-16 for exactly
that reason). MPAs get it free via @view-transition{navigation:auto}.

Original branch record (now merged):
## COMPLETED THIS SESSION (2026-10-16 — PAGE TRANSITIONS, staging-page-transitions, AWAITING STIVO PHONE VERIFY + MERGE)

PAGE TRANSITION ported from chikelagency.com /styles.css (Build Studio
standard) — SAME VALUES, verified byte-equivalent against the live
Chikel CSS and our computed styles:
  ::view-transition-old(root): vt-out .22s cubic-bezier(.4,0,1,1) both
  ::view-transition-new(root): vt-in  .5s  cubic-bezier(.22,1,.36,1) both
  @keyframes vt-out { to { opacity:0; transform:translateY(-6px) } }
  @keyframes vt-in  { from { opacity:0; transform:translateY(16px) } }
  .nav { view-transition-name: site-header }   (Chikel's header rule —
  the fixed nav stays still; overlay pattern unaffected, re-verified)
  reduced-motion: all ::view-transition-* animation:none !important
- SPA TRIGGER: Chikel's @view-transition{navigation:auto} is MPA-only.
  React Router's viewTransition prop requires a DATA router (docs:
  [modes: framework, data]) — so main.jsx was converted
  BrowserRouter → createBrowserRouter+RouterProvider (owner-approved
  2026-10-16); routes moved verbatim via createRoutesFromElements
  (exported as appRoutes from App.jsx; same routes/paths/components/
  order; /book redirect + catch-all intact; wrapper tree
  StrictMode→RouterProvider, i18n import order unchanged). The
  viewTransition prop is deprecated-in-docs in favor of React's
  experimental <ViewTransition> — on stable React 19.2 the prop IS the
  correct API.
- FLAG on every internal page-to-page link: nav (desktop+overlay+logo),
  both footers, hero/trust/panel CTAs, Services cards, blog cards,
  article back-link. Excluded: Zanda/tel/mailto anchors, language
  switcher, same-page hash links. BookNow.jsx orphan untouched.
- DATA-ROUTER HASH GOTCHA (load-bearing): the data router syncs native
  fragment jumps into location state as POP navigations and REPLAYS the
  page transition on them once the pathname is in its
  appliedViewTransitions map (react-router chunk, completeNavigation).
  Fixes: Aesthetics hash effect now scrolls per-hash (#faq→faq,
  #treatments→treatments, no-hash→top — the old else-scrollTo(0,0)
  killed the #treatments jump under the data router); the "See
  Treatments" anchor became an UNFLAGGED router Link (PUSH records
  nothing → no transition; effect does the smooth scroll). KNOWN
  RESIDUAL: browser BACK from a hash entry can still replay a
  transition (router-standard POP behavior; not a link click — outside
  the exclusion list).
- eslint: react-refresh/only-export-components file-level disable in
  App.jsx (appRoutes is a non-component export by approved design;
  dev-only Fast Refresh granularity rule).
- RULE DEVIATION (owner-instructed for this pass): vt-out/vt-in
  keyframes live in the App.css additive section, NOT index.css —
  explicit task instruction overrode the keyframes-in-index.css rule
  (2026-07-17 precedent went the other way; move is 2 lines if ever
  wanted).
- VERIFIED (local preview, cache disabled): 17 direct-load routes incl.
  deleted slugs + nonsense URL; back/forward ×5; FAQ 88px; FR persists
  across navigation; startViewTransition fires on internal links only
  (instrumented), not switcher/hash; reduced-motion pseudo
  animation:none + instant; overlay tap→closed on new page, nav
  group named site-header; orbit running post-transition; zero console
  errors; zero overflow 1440+390 ×10 pages; Chikel side-by-side values
  identical (trigger differs by design).

---

## COMPLETED THIS SESSION (2026-10-16 — OFFICE ADDRESS — 🎉 MERGED + LIVE-VERIFIED)

🎉 SHIPPED 2026-10-16: Stivo phone-verified on the LAN preview; FR/ES
status-line drafts APPROVED as written; merge `482ca9f` (--no-ff);
deploy run 38928956635 GREEN. LIVE-VERIFIED on refynme.com
(cache-disabled Playwright): address in the footer on all 10 pages
(8 + Privacy/Terms) at 1440; Contact shows address + status line;
FR/ES switch translates the status line while the address stays
byte-identical English; JSON-LD parses as MedicalBusiness with the
exact PostalAddress (Stoughton/MA/02072/US) + areaServed
State:Massachusetts; zero console errors; zero overflow at 390 on all
10 pages. staging-office-address DELETED local+origin after the live
pass. FR/ES locationNote drafts remain in the native-review queue
with the rest of the draft locales.

Original branch record (now merged):
## COMPLETED THIS SESSION (2026-10-16 — OFFICE ADDRESS, staging-office-address, AWAITING STIVO PHONE VERIFY + MERGE)

Owner rulings applied after the conflict-gate report (all conflicts
ruled D1–D6 / C1–C8; branch pushed, NOT merged):
- ADDRESS PUBLISHED (contact/legal contexts only): 966 Park St,
  Suite A-3, Stoughton, MA 02072. Status line: "New office opening
  soon. Visits by appointment only."
- Doctrine: header + Banner section rewritten (concierge = care style,
  not address-withholding); GEO STRATEGY + Absolute Rule 8 amended
  ADDRESS-EXEMPT (owner-approved wording — NOT a local re-anchor; city
  landing pages stay gated); GBP unblocked-but-deferred to move-in.
- Copy (VALUE edits on existing keys only, ×4 locales): footer
  contact.location + contact.locationValue → the address (English in
  all four files, never translated); contact.locationNote → status
  line (EN; FR "Nouveau cabinet bientôt ouvert. Visites sur rendez-vous
  uniquement."; ES "Nuevo consultorio próximamente. Visitas solo con
  cita previa."; KEA = ENGLISH text by ruling — locale dark, native
  review still owed on the FR/ES drafts).
- Legal: Privacy :9 "based in Massachusetts (address coming soon)" →
  "located at <address>"; Privacy + Terms contact <li> → the address.
- JSON-LD upgraded Organization → MedicalBusiness + full PostalAddress
  (streetAddress/locality Stoughton/region MA/postal 02072/country US);
  areaServed stays State:Massachusetts; NO geo coordinates, NO
  openingHours (ruling); index.html comment updated.
- KEPT by ruling: Contact quote (C5), About FINAL copy (C6 — T1,
  untouched), "By consultation only"/"No walk-ins" (C7), meta/OG/
  Twitter statewide descriptions (C8). No map, no directions link.

---

## COMPLETED THIS SESSION (2026-10-16 — AUDIT-FIXES PASS 1 — 🎉 MERGED + LIVE-VERIFIED)

🎉 SHIPPED TO PRODUCTION 2026-10-16: Stivo phone-verified on the LAN
preview, approved all items incl. the FAQ hash-scroll extension; merge
`19748c8` (--no-ff, 4 commits: f463851 main pass → b1b296d a11y+orphan
deletion → a0f7a68 gold focus ring, each code-reviewer-passed); deploy
run 38924841608 GREEN in 29s (dist commit → prune → SCP → purge).
LIVE-VERIFIED on refynme.com (fresh bundle index-gXp2Bino.js,
cache-disabled Playwright): 8 pages × 1440+390 zero console errors +
zero overflow; /blog exactly 2 articles, all 3 deleted slugs → /blog;
WebP 200 image/webp + rendering via currentSrc; deleted orphans gone
(Content-Type text/html = SPA fallback, per the doctrine check); FAQ
lands #faq at 88px clear of the 72px nav on BOTH widths; live swipe
settles on the card-2 boundary; gold active-nav underline correct on
all 6 nav pages (none on / and /blog — no such nav links, by design);
desktop .aes-cards still grid. Verification gotcha for future sessions:
Playwright's browser cache served the PRE-merge index.html after deploy
— always re-check with cache disabled (CDP Network.setCacheDisabled)
before judging a deploy stale. staging-audit-fixes-1 DELETED local +
origin after the live pass (owner-instructed). Gold focus ring on the
snap row shipped in the same merge (approved verbatim reviewer rule).
NEXT TASK QUEUED BY OWNER: staging-office-address.

Original branch record (now merged):
Branch staging-audit-fixes-1 (pushed, NOT merged). Preceded by a same-day
read-only full-site audit (zero console errors sitewide, zero mobile
overflow, Zanda flow proven, KEA dark confirmed). Shipped on the branch:

1. BLOG UNPUBLISH (Rule 17): the three disparaging articles DELETED
   (botox-conversation-black-latina-women, what-nobody-tells-black-women,
   you-are-not-lazy — recoverable from git history). Deleted slugs
   redirect to /blog via the existing unknown-slug guard. REWRITE is a
   separate future task. Two articles remain.
2. BLOG IMAGES: image: frontmatter removed from both remaining articles.
   public/images/blog/ never existed — every article rendered a silently
   broken <img> (SPA rewrite serves text/html as the image, no 404, no
   console error). Article.jsx's {article.image &&} guard now skips the
   element entirely.
3. FOOTERS (both copies, App.jsx + PageShell.jsx, kept identical):
   IG/TK/FB dead "#" socials REMOVED (restore when real URLs exist),
   Patient Stories REMOVED (no testimonials exist — release-gated),
   Dermal Fillers label REMOVED (card was removed 2026-06-14),
   FAQ repointed /about → /aesthetics#faq. Locale KEYS untouched —
   footer.links.dermalFillers + .patientStories are now unused values
   (same precedent as the 4 unused cred* keys).
4. #faq DEEP LINK: section id="faq" added + Aesthetics.jsx mount effect
   is now hash-aware (useLocation; scroll-to-top for every non-#faq
   visit, scrollIntoView for #faq — the old unconditional scrollTo(0,0)
   made the fragment unreachable). FLAGGED as a small scope extension
   beyond "markup only" — Stivo reviews at merge. .aes-faq
   scroll-margin-top: 88px clears the 72px fixed nav on phones
   (code-reviewer catch: mobile section padding 64px < nav height).
5. AESTHETICS IMAGES → <picture>+WebP (ffmpeg q82, same dimensions,
   PNGs kept as fallback): botox-treatment2 423→82KB (hero),
   botox-treatment3 377→71KB (creds). Also converted while at it:
   aesthetics-treatment 287→86KB + provider-consultation 276→85KB —
   ⚠ both of those are ORPHANED (zero call sites in src; they ship in
   public/ as dead weight). Candidate for a future deletion pass.
6. MOTION TUNING (approved CSS): index.css:87 fade-up 0.7s ease →
   0.45s cubic-bezier(0.23,1,0.32,1); hero fadeUp 0.8s ease → 0.5s same
   curve via the App.css additive end section; .btn transition override
   drops box-shadow (paint path) + transform now 160ms ease-out —
   consequence: btn--rose / btn--cream-espresso hover shadows now appear
   instantly (matches their already-instant hover background).
   Audit correction: .btn:active scale(0.97) + hover gating ALREADY
   existed (App.css:36-41) — only the two Aesthetics photo hover lifts
   were ungated; neutralized on touch via (hover:none),(pointer:coarse).
7. PHONE SNAP ROWS (≤768px only): .snap-row class on .aes-cards +
   .blog-grid — flex, overflow-x auto, scroll-snap-type x proximity,
   smooth scroll, hidden scrollbar, children flex 0 0 85% (next-card
   sliver) + snap-align start. Desktop grids byte-unchanged (verified
   computed display grid / 2-col at 1440). Native inertia = the calm
   "Apple" feel, zero JS. Reduced motion: global index.css block already
   forces scroll-behavior auto; snap positions stay.
8. ACTIVE NAV STATE: Link → NavLink in components/Nav.jsx (is-active
   appended via helper; `end` on / and /services so DOT Exams doesn't
   double-light), subtle 1px gold underline desktop + overlay.
   NavLink auto-adds aria-current="page". Focus trap untouched and
   re-verified (focus lands in overlay, Esc closes).

VERIFIED (Playwright on local vite preview, build+eslint clean, bundle
531→512.7KB): 8 pages × 1440+390 → zero console errors, zero page
overflow (snap rows scroll internally); flick settles on card boundary
(scrollLeft 302 = card-2 edge); footer FAQ from homepage lands #faq top
at 88px (clears nav); deleted slug → /blog; WebP served (currentSrc);
reduced-motion emulation → instant visible entrances + auto scroll.
CODE-REVIEWER ran on the full diff: verdict safe; its WebP-staging
blocker verified staged; its scroll-margin SHOULD FIX applied (see 4).

FOLLOW-UP COMMIT (same branch, 2026-10-16, all three Stivo-APPROVED):
- FAQ hash-aware scroll — approval recorded, kept as shipped.
- Snap-row keyboard fix APPLIED (Aesthetics.jsx attributes only):
  tabIndex={0} + role="group" + aria-label="Aesthetic treatments"
  (hardcoded English per never-extract; NO i18n key). Blog row needed
  NOTHING — each blog card already holds a focusable "Read More" link,
  so keyboard scroll works there (reviewer-confirmed, re-verified).
- Orphan assets DELETED (grep-proven zero references outside this
  file's own notes): aesthetics-treatment.png/.webp +
  provider-consultation.png/.webp removed from public/images/.
  provider-consultation.png references in older session notes below
  are HISTORY — the file is gone from the repo (recoverable from git).

OPEN from this pass (owner items):
- Stivo phone verify, then Cous-approved merge (git merge --no-ff).
- dist/ deliberately NOT rebuilt on the branch — CI owns the dist
  commit on merge to main (local builds were checkout-reverted).

---

## COMPLETED THIS SESSION (2026-08-09 — PRODUCTION DEPLOY + ZANDA ADMIN COMPLETE)

- 🎉 SHIPPED TO PRODUCTION: the approved 4-commit stack merged to main
  (merge 6d385a6, --no-ff; CI dist commit e75a16d; deploy workflow
  green) and LIVE-VERIFIED on refynme.com — served JS carries the Zanda
  URL, 17 noopener pairs, Formspree xkoaekjo, and the August 9, 2026
  privacy date; served CSS carries the 16px inputs and the ≤480px
  submit-row stack; shared .footer__* byte-unchanged. Stack: d8906f5
  docs sync → 61c772e Zanda migration → c7e5b71 Contact readability →
  f483562 privacy revision date.
- ZANDA ADMIN SETUP COMPLETE (operator-confirmed 2026-08-09): portal
  enabled, online booking active, practitioner availability configured,
  services expanded to six, Saleable Categories created and assigned,
  portal category filtering live — canonical detail in the "Zanda Health
  platform status" standing section above.
- State distinction (canonical):
  (a) website integration — COMPLETE
  (b) Zanda service/category configuration — COMPLETE
  (c) service-specific calendar deep-link optimization — UNRESOLVED;
      future task gated on a verified Zanda deep-link mechanism (see the
      "Zanda UX — service selection" standing section).
- Non-blocking review notes carried forward: Privacy "only processor is
  Google Analytics" wording → fold into the attorney-review live-exposure
  item; screen-reader "opens in new tab" announcement on booking anchors
  = separate task; rose→espresso on two Contact micro-labels awaits owner
  visual sign-off; merged staging branches (staging-zanda-booking,
  staging-contact-readability, staging-docs-session-close) not yet
  deleted — branch deletion is its own gated step.
- Docs alignment pass 2 (same day, owner-instructed): standing
  architecture stated as two flows (Booking → Zanda; General inquiries →
  /contact → Formspree); /contact explicitly ACTIVE/not-retired with a
  never-remove-Formspree guard; booking-era Contact wording ("REQUEST A
  CONSULTATION" etc.) flagged for FUTURE copy-alignment review (no copy
  changed); Zanda accuracy rule extended — never claim a service is
  online-bookable without verified practitioner/portal assignment.

---

## COMPLETED THIS SESSION (2026-08-09 — CONTACT READABILITY PASS)

- Branch staging-contact-readability (off staging-zanda-booking 61c772e).
  Value-only typography edits INSIDE the Contact block (App.css
  2449–2760); no new selectors, no layout/spacing/structure changes;
  shared .footer__* untouched (verified in source diff + minified CSS).
- Sizes: statement sub 14→16, eyebrow 9→11/600, info label 9→11,
  info value 17→18, info note 11→13, quote 14→16, quote attr 10→11/600,
  form h2 22→24, field label 9→12, input 14→16 (kills iOS focus-zoom),
  button 11→13, form note 11→13, strip label 9→11, strip value 13→16,
  strip sub 11→13.
- Alphas raised for legibility: espresso 0.62→0.75/0.8, statement cream
  0.55→0.7, strip gold 0.75→0.85, strip cream 0.55→0.7.
- ROSE REMOVED from .con-eyebrow + .con-quote__attr (task-mandated:
  rose-on-cream ≈3.5:1 fails AA at small sizes and cannot pass without a
  new color) — now espresso 0.75 at 11px/600. Rose remains elsewhere on
  the page (quote border, CTA palette) — brand intact.
- QA: build+eslint clean; puppeteer-core (scratchpad, not a repo dep)
  computed-style + overflow harness at 1440/768/375/320 — zero horizontal
  overflow, nothing clipped, inputs 16px at all widths. Mobile Send
  Message button wraps to two lines at ≤375px — measured PRE-EXISTING
  (11px: 159×61@375, 139×75@320), not a regression.
- FOLLOW-UP POLISH (same day, approved): submit row stacks vertically at
  ≤480px (new @media block at the end of the Contact section — button
  needs ~207px for one line at 13px; the wrap zone extends to ~450px
  viewport, so the breakpoint is 480, not 375). Button one line 207×50 at
  EVERY width; note flows full-width left-aligned below. Side-by-side
  preserved ≥481px. Verified both sides of the breakpoint.
- Minifier gotcha (new): rgba() in authored CSS ships as hex-alpha
  (#faf6f0b3) — grep deployed CSS for hex forms, not rgba().

---

## COMPLETED THIS SESSION (2026-08-09 — ZANDA BOOKING MIGRATION)

- All 17 live booking CTAs (13 files) repointed from /contact to the
  canonical Zanda Health booking URL, new tab, rel="noopener noreferrer".
  Labels, classNames, i18n keys, styling untouched (zero CSS, zero locale
  changes). Constant lives in src/bookingUrl.js.
- /book route repointed: Navigate→/contact replaced by BookRedirect
  (window.location.replace to Zanda). Catch-all and /contact untouched.
- Contact.jsx / Formspree (xkoaekjo) fully untouched — /contact remains
  general inquiries. BookNow.jsx left orphaned as-is.
- CLAUDE.md standing sections updated (Booking CTAs, Routes, Known Gaps).
- Privacy Policy accuracy fix (owner-instructed 2026-08-09, same lane):
  the "Information We Collect" sentence "No booking platform is currently
  connected to this site" replaced with "Online appointment booking is
  provided through a third-party scheduling platform." One sentence only;
  no other legal text touched.

---

## COMPLETED THIS SESSION (2026-08-07 — STATEWIDE + COMPLIANCE + NAV DAY)

Fourteen lanes shipped, each via the full staging→review→merge loop:

1. Statewide positioning — all city/town/region anchors removed sitewide,
   four locales, meta, JSON-LD downgraded to Organization
2. Testimonial section removed (unverified) — release policy locked
3. WCAG AA contrast pass across Contact and footer
4. Nav transparency bleed and top-offset strip fixed
5. 375px horizontal overflow fixed (pre-existing on main)
6. KEA disabled — unreviewed machine translation had been live 27 days
7. Contact hours corrected to 9am–6pm in all locales
8. ES mistranslation fixed (se sienta → se planta); proveedora calque
   replaced
9. Semaglutide localization reverted — medication names match the box
10. Language pills replaced with desktop dropdown
11. Nav unified — secondary pages had NO mobile navigation at all
12. 769–1080 dead band closed; focus trap made deterministic
13. Comparison copy replaced with direct positioning (Signal, About,
    Contact)
14. Provider panel interim image placed, then replaced with portrait v2;
    the weight-loss panel image also shipped (contain fit, WebP + JPEG
    fallback, lazy-loaded)

---

## OPEN ITEMS (as of 2026-08-07 session close)

- Tier 1/2 disparagement copy still live (6 strings, PENDING MYDWINE
  sign-off per string): panel2 "not a technician", trust "Finally close
  to home" and "not a number", contact.sub "no call centers", aesthetics
  "difference", weightLoss "working you over", about phil1/phil2, meta
  descriptions ×3
- [x] Three disparaging blog articles — UNPUBLISHED 2026-10-16
  (staging-audit-fixes-1, deleted from repo, git history keeps them).
  REWRITE still open as its own future task.
- [x] "Patient Stories" footer label — REMOVED 2026-10-16 (both footers)
- KEA re-enable: native review of all 254 strings + owner sign-off
- Two Footers still duplicated — same root cause as the two Navs
  (2026-10-16 pass edited BOTH copies identically; unification still
  its own future task)
- Mydwine's written approval for the weight-loss image not on file
- New provider photo: pending the original file + written approval
  (re-run the Rule 18 brand-mark check on any new asset)
- 1200×630 OG share card (og/twitter images still the 147×52 nav logo)
- 2× nav logo export (retina softness at 64px) — ask the logo's creator
- [x] website-builder skill (studio-skills repo, NOT this repo): its
  "REFYNME BRAND" table was stale — FIXED 2026-10-18 (studio-skills
  master 697fa7d, skill v1.1): "Book Your Free 15-Min Consult" → "Book a
  Consultation", cancelled towns → statewide MA, superseded hero hook →
  current headline, banned-words list completed. claude.ai zip re-upload
  remains (owner click).
- [x] Aesthetics snap-row keyboard access — APPLIED 2026-10-16
  (approved; attributes on the snap-row div, no i18n key)
- [x] Orphaned assets — DELETED 2026-10-16 (approved; grep-proven
  zero references; git history keeps them)

Ahead of all website work: the practice is operating and seeing
patients. Malpractice coverage, attorney review of all 14 consent forms
(12 have had no revision pass), and HIPAA handling are live exposure,
not pre-launch tasks.

---

## COMPLETED THIS SESSION (2026-07-17 — HERO REDESIGN ×2, MONOGRAM FINAL)

- HERO REDESIGNED TWICE in one session, both Stivo-specced, both via the
  full staging→approve→merge loop:
  - v1 (merge `2a6c95a`, lived ~1 hour): centered type-led hero — photo +
    cert badge removed, credential strip (incl. a Brockton item by explicit
    spec). SUPERSEDED same day; described here only for git-history context.
  - v2 FINAL (merge `852f5bb`, LIVE): two-column restored (values
    byte-matched to 901e390) + animated monogram-orbit panel — see the
    rewritten Hero section above for the standing spec.
- provider-hero.png DELETED (repo + server, Content-Type-verified);
  provider-consultation.png untouched. og:image / twitter:image / JSON-LD
  image → refynme-logo-gold.png (refynmelogo.png hasn't existed since
  7-04). Proper 1200×630 OG card = future asset.
- ASSET public/images/refynme-r-mark-v2.svg (FINAL, Stivo logo-derived potrace, merge 8e9ef69 — replaced+deleted the interim Great Vibes substitute same day) — see the ASSET note in the
  Hero section (outlined Great Vibes glyph; artwork, not a font).
- i18n: +6 home.hero.cred* keys (UNUSED after v2; English in all four
  locales; translate only if reused); badgeTitle/badgeSub removed in v1,
  RESTORED in v2 with exact prior draft values. en.json = 267 strings,
  parity ×4 verified.
- Keyframes heroOrbit + heroRingPulse added to index.css (keyframes-only
  rule); hero column-collapse breakpoint moved 768 → 900px (Stivo spec).
- Box gotcha for future sessions: `python -c` with non-ASCII arguments
  mangles UTF-8 on this machine — write script FILES and run
  `python -X utf8`; verify accented values via ascii() repr, not console
  output (an é/è mangling in fr.json was caught and fixed this way).
- Both versions live-verified with headless-Chrome screenshots (the local
  vite-preview + `--virtual-time-budget` pattern works for animation
  states); deploys green; staging branches deleted after merge.
- LATE SESSION — R-MARK CORRECTED (merges `8e9ef69` code + `fabd1a0` docs):
  the interim Great Vibes glyph substitute was replaced by Stivo's REAL
  logo-derived asset, refynme-r-mark-v2.svg (potrace trace of the brand R
  with the flowing-hair profile letterform). Delivery lesson: two
  file-drop attempts failed (files save to Stivo's LOCAL machine, not
  this box — same trap as screenshots); the working method was PASTING
  THE FILE CONTENT IN-CHAT with a pinned MD5
  (5c0dff8bf3ad22c26e1bc30c85926431) and a strict no-authoring
  instruction — hash matched first try. Old asset deleted repo+server
  (Content-Type-verified); one-line src repoint; v2 filename =
  cache-bust, keep. For any future Stivo-supplied asset: prefer
  content-in-chat + hash pinning over file drops.

---

## COMPLETED THIS SESSION (2026-07-11, NIGHT — ABOUT TRANSLATION)

- ABOUT PAGE TRANSLATED (merge `d797880`; feat `2ffda66`) — Stivo's explicit
  instruction closed the English-only exception from earlier tonight. New
  18-key about.* namespace in all four locales; ORPHANED old values DELETED
  (never reused, per the rulebook guard). Key contract now 261 strings.
- English rendering is byte-identical to the approved FINAL copy — verified
  by reassembling the split phil1 keys to the exact spec sentence.
- The <em>why</em> rule carries per language via split keys: why / pourquoi /
  por qué / pamodi — live-verified ×1 per language in Stivo's browser, along
  with H1s, pull-lines, credlines (middle dots intact), html-lang tracking.
- 32/32 verification checks (copy fidelity, key parity 261×3, zero stale
  keys, banned scan ×4, GLP-1/Botox/Dysport/NRCME/DOT + proper nouns
  preserved, 175 static t() keys resolve, real-config render per language).
- ⚠ For the native reviewers, flagged wordplay: closing line "That's the
  practice." (clinic + way of practicing) → FR "C'est ça, la pratique." /
  ES "Esa es la práctica." / KEA "Kel-la é prátika." — confirm these land.
- NATIVE REVIEW scope is now 261 strings.

---

## COMPLETED THIS SESSION (2026-07-11, EVENING — ABOUT PAGE REWRITE)

- ABOUT PAGE FINAL COPY LIVE (merge `b6a22e5`; feat `79d2be7`) — full rewrite
  to Stivo-approved FINAL copy (verbatim contract: 15/15 blocks verified
  programmatically; 12 em dashes + 2 middle dots preserved; <em>why</em>
  exactly once). Structure: H1 → 3-para intro → gold italic pull-line
  (.about-pull) → H2 → 4 prose paras → H2 → 2 paras → muted credentials line
  (.about-credline) → rose CTA. Old provider grid / We Get It / Our Approach /
  cred-card bar REMOVED (their CSS left as unused fallback).
- Page body is ENGLISH-ONLY by instruction — see the About exception in the
  I18N section. Copy is FINAL: do not edit, reword, or re-extract without
  explicit instruction.
- New additive CSS: .about-intro (fixed-nav clearance 140/120px), .about-pull,
  .about-credline, .about-cta-inner — about-* convention, vars only.
- Provider photo LIVE 2026-10-06: .about-intro__grid two-column intro
  (340px photo left, top-aligned; text keeps 720px measure; inner 1108px),
  collapsing to 260px centered above the h1 below 900px. Asset =
  git-recovered truecolor original, 897px native, INTERIM — replace with a
  professional shot when available and re-run the Rule 18 brand-mark check
  on the new file (the stethoscope diaphragm has engraved text that may
  resolve at higher resolution). Mydwine's written approval on file
  2026-10-06.
- CTA flag RESOLVED same evening: Stivo chose /contact — switched in
  `51f4269` (merge `8109ac7`), live-verified href=/contact. The
  all-booking-CTAs-to-/contact convention holds SITEWIDE with no exceptions
  [SUPERSEDED 2026-08-09: booking CTAs now → Zanda Health — see the
  Booking CTAs standing section];
  copy/spec references to /book are satisfied by the standing redirect but
  new CTAs always target /contact directly.
- Live-verified in Stivo's browser (hard load): mounts, structure + em-why +
  credline render, no console errors. 390px phone glance still worth doing.

---

## COMPLETED THIS SESSION (2026-07-11, FINAL — WHITE-SCREEN FIX + FULL VERIFY)

- 🔴 LIVE BUG found during Phase 2 live verification, FIXED + DEPLOYED
  (merge `b3a8ad9`): nested routes white-screened on hard load — see the new
  "WHITE-SCREEN PATTERN" section under Deploy failure modes. Pre-existing
  since the initial commit; NOT an i18n regression; affected /services/
  dot-exams, /services/hormone-vitamin-therapy and every /blog/:slug in all
  languages. Fix = vite base './' → '/' (one line, `3398671`), verified via
  vite preview locally, then live (nested hard loads now fetch
  /assets/*.js as JavaScript and the app mounts).
- FULL i18n verification matrix COMPLETE in Stivo's browser on the live site:
  Home FR/ES/KEA, Weight Loss FR, Contact form KEA, Aesthetics KEA (tagline
  correctly English), Services ES, DOT Exams FR, Hormone KEA, About ES —
  all render translated; medical terms/phone/tagline/provider name intact;
  CTAs consultation-only; html-lang + persistence working; browser left on EN.
- i18n is now COMPLETE pending only: native review (259 strings), and the
  parked legal/blog decisions.

---

## COMPLETED THIS SESSION (2026-07-11, LATEST — PHASE 2: SECONDARY PAGES)

- I18N PHASE 2 LIVE — merge `3514e56` to main, deploy green, bundle +
  in-browser verified (FR /weight-loss w/ screenshot, KEA /contact full form,
  KEA /aesthetics with the tagline correctly staying English).
  - Context: Stivo flagged that secondary pages didn't translate — that was
    the designed 1a scope (Nav + Footer + Home only). Phase 2 closed it.
  - `53ccd16`: ~130 new strings (en.json now 259) across Services, Weight
    Loss, Aesthetics, DOT Exams, Contact, Hormone & Vitamin Therapy, About +
    PageShell; drafted FR/ES/KEA under the locked TRANSLATION CONSTRAINT.
  - New verification check added: every static t('...') key used in src must
    exist in en.json — immediately caught a missing about.cta in all 3 drafts.
  - Bundle crossed Vite's 500 kB minified warning (531 kB / 161 kB gzip) —
    purely translation content; code-split is a future task if it keeps
    growing.
  - Contact form: LABELS translate; Formspree still receives English field
    names (first_name etc.) — how Stivo receives submissions is unchanged.
  - NATIVE REVIEW scope is now 259 strings — line up the Kriolu reader.

---

## COMPLETED THIS SESSION (2026-07-11, LATER — PHASE 1B)

- I18N PHASE 1B DRAFT TRANSLATIONS LIVE — merge `2a21ef5` to main, deploy
  all-green, live bundle verified (FR/ES/KEA strings present, DRAFT markers ×3,
  zero gratuit/gratis, Botox/GLP-1/DOT intact, EN untouched).
  - Context: Stivo flagged "languages don't change the content" — that was the
    designed 1a placeholder state; he then authorized machine drafts under the
    TRANSLATION CONSTRAINT (see I18N section).
  - `2b951fd`: all 102 strings × FR/ES/KEA, values only, keys frozen, 34/34
    verification checks (key parity, accent-insensitive banned-word scan,
    medical terms, CTA purity, real-config rendering).
  - ⚠ TOP OPEN ITEM: NATIVE REVIEW — the drafts are live to real visitors NOW.
    Kriolu (Santiago) most urgent. "_status" DRAFT markers stay until then.
  - IN-BROWSER LIVE VERIFICATION (Stivo's Chrome, all four languages, PASS):
    each pill switches banner/nav/hero/badge/CTAs/footer to that language and
    updates localStorage + <html lang>; EN restores original English. Invariants
    held in every language: brand tagline + phone English/intact, GLP-1/Botox/
    DOT untranslated, all CTAs consultation-only (no free/gratuit/gratis),
    layout/colors/rhythm unchanged. Screenshots taken FR/ES/KEA.
  - Notes from verification (not defects):
    1. FR/ES hero wraps to more lines than EN (longer copy; clamp() handles
       it) — optional copy-tightening candidate for the native-review pass.
    2. The pill row shifts position per language as nav-label widths change —
       inherent to space-between nav; acceptable.
- Phase 1a live-verified in Stivo's browser earlier the same day: pill states,
  localStorage persistence across full page loads, html-lang sync, overlay
  visibility fix, breakpoint rules in CSSOM. His window couldn't be resized
  remotely — mobile interaction still needs a phone check.
- Cosmetic, not a bug: on first visit the detector caches raw `en-US` into
  refynme-lang; resolution still lands on en. Any pill click stores the clean code.

---

## COMPLETED THIS SESSION (2026-07-11)

- I18N PHASE 1A BUILT, REVIEWED, MERGED, DEPLOYED — merge `802e692` to main,
  Actions run all-green 38s, live-verified on refynme.com (bundle contains
  refynme-lang key, switcher, i18n keys, PLACEHOLDER markers, html-lang sync).
  See the new "I18N" section above for the standing rules.
  - `297c148` feat: i18next infra + 102-string EN extraction + LanguageSwitcher
  - `bad3690` fix (from a multi-agent review of the branch, 0 findings refuted):
    1. Tablet nav overflow 769–1110px → pills compact ≤1200px, hidden ≤1080px
    2. Closed hamburger overlay kept its (invisible) controls keyboard-focusable
       — buttons could silently change persisted language. Appended
       `.nav__overlay` visibility hidden/visible override, fade preserved via
       delayed visibility transition. Also fixes the pre-existing invisible-link
       tab-order quirk.
    3. `<html lang>` now follows the active language (screen readers / browser
       auto-translate — matters the moment 1b real translations land)
- Branch hygiene: `staging-i18n-phase1` deleted origin + local after merge;
  repo carries only main between tasks.
- npm audit (PRE-EXISTING, not from this session): vite 8.0.14 high +
  @babel/core low — a vite bump is its own future task.
- Doc drift noticed, NOT fixed (needs its own pass): the Hero section above
  still describes the old "Finally. / Someone who / gets it." headings; the
  live code (and en.json) has "Refined care / for the way you want / to look,
  feel and live." Reconcile with Cous which is canonical.

---

## COMPLETED THIS SESSION (2026-07-04)

- Nav brand replaced with gold logo image sitewide (both navs) — see "Nav brand"
  section above. Path there was iterative: raw screenshot logo (dark canvas) →
  enlarged + hover pop → gold/rose per-pixel recolor (REJECTED) → reverted to
  text wordmark → final flat-gold client asset de-blended to transparent exact
  #D4A853 with ".com" cropped → LIVE + verified (merge c2c8b4e) → enlarged to
  64px/48px + hover 1.12 (merge f24340b).
- Repo cleanup (merge 92ad5b5): obsolete refynmelogo.png + refynmelogo-gold.png
  deleted (~2.1MB, recoverable from history); ALL merged staging branches
  deleted local + origin — repo carries only main between tasks.
- Deploy pipeline failure modes documented (see Deploy failure modes section).

## COMPLETED THIS SESSION (2026-06-23)

- Privacy Policy (/privacy-policy) + Terms & Conditions (/terms) pages built & live;
  footer links in both PageShell and homepage footers; not in main nav.
- All booking CTAs sitewide routed to /contact [SUPERSEDED 2026-08-09 →
  Zanda Health]; dead Calendly link on BookNow.jsx replaced.
- /book route now redirects to /contact (Navigate replace); BookNow.jsx orphaned but kept.
- BUG AUDIT — fixes applied:
  1. Added catch-all route (path="*") → redirects to / (was: unknown URLs rendered blank).
  2. Removed unused BookNow import from App.jsx (dead code after redirect).
  3. Fixed redundant Aesthetics FAQ copy ("talk through your goals" appeared twice).
- Hormone & Vitamin Therapy page built (/services/hormone-vitamin-therapy) — PageShell
  layout reusing dot-* CSS classes; Services card link now resolves (was the audit flag).
- Audit clean on: banned words (none), 2025 (none), inline hex (none), image src refs
  (all resolve), form labels (properly associated), image alt text (present).
- Footer Services links in PageShell.jsx repointed from /services to specific pages
  (/weight-loss, /aesthetics) to match the homepage footer.
- BLOG built & live (/blog + /blog/:slug) — data-driven, Markdown-backed, 5 articles.
  Added react-markdown dep. Per-article meta via React 19 native head hoisting.
  Footer "Blog" link repointed to /blog in both footers. See "### Blog" section above.
  Phase 2 (prerender + sitemap for social cards) NOT yet built.

---

## COMPLETED THIS SESSION (2026-06-16)

- SEO metadata added to index.html — description, robots, canonical, theme-color,
  Open Graph, Twitter cards, MedicalBusiness JSON-LD (verified live)
- prefers-reduced-motion accessibility block added to src/index.css
- DEPLOY PIPELINE REWRITTEN — root cause: old appleboy/ssh-action ran a server-side
  git fetch/checkout + cp with no `set -e`, so a silent git failure re-copied STALE
  dist while the step still exited 0 (pipeline green, live served old content).
  Fix: appleboy/scp-action copies the runner's fresh dist/ directly into public_html
  (source: "dist", strip_components: 1, overwrite: true).
- Added ssh-action purge step (set -e) that removes stale repo cruft from public_html
  after deploy: dist src public .github .git CLAUDE.md eslint.config.js package.json
  package-lock.json README.md vite.config.js. Removing .git closes exposed-source risk.

---

## COMPLETED THIS SESSION (2026-06-14)

- Aesthetics page built and live (/aesthetics) — hero, 3 treatment cards (Botox, Lip Filler,
  Consultation + Plan), credentials section with provider-consultation.png placeholder, FAQ, CTA strip
- Contact page built and live (/contact) — editorial statement section, split info/form layout,
  Formspree wired (endpoint: xkoaekjo — updated 2026-06-16 from xojzygjo)
- Free consultation language removed sitewide — all CTAs now read "Book a Consultation"
- Real phone wired sitewide: 774-312-9806
- Real email wired sitewide: refynmemedical@gmail.com
- Hard refresh 404 fixed via public/.htaccess Apache rewrite rule
- GitHub Actions write permissions fixed
- deploy.sh updated to explicitly copy .htaccess hidden file
- git pull --rebase added to pipeline before dist push

---

## KNOWN GAPS — DO NOT CLOSE WITHOUT INSTRUCTION

LIVE EXPOSURE (the practice has LAUNCHED and is seeing patients — these
outrank ALL website work; operator items, recorded 2026-08-07):
  [ ] Malpractice coverage
  [ ] Attorney review of all 14 consent forms — 12 have had no revision
      pass
  [ ] HIPAA handling — a live obligation, not a pre-launch task

CRITICAL (website):
  [x] Real phone number — 774-312-9806
  [x] Real email — refynmemedical@gmail.com
  [ ] Lead capture form — needed before any paid traffic
  [x] Provider hero photo — REMOVED 2026-07-17 (hero redesigned to monogram panel; provider-hero.png deleted, og/twitter/JSON-LD images repointed to refynme-logo-gold.png — a proper 1200×630 OG card is a future asset)

IMPORTANT:
  [x] SEO meta tags — done & live 2026-06-16 (title, description, OG, Twitter, canonical, theme-color, MedicalBusiness JSON-LD in index.html; per-page title + description + canonical since the 2026-12-16 GEO branch — see STATUS block)
  [x] Google Analytics — GA4 wired & live 2026-06-16 (Measurement ID G-5Y6VK96Y1K in index.html)
  [~] Social handles — Instagram (instagram.com/refynmemedical) restored in
      both footers + JSON-LD sameAs on the GEO branch 2026-12-16 (owner
      ruling 4: the only social link). TK/FB stay removed.
  [ ] 2× nav logo export (~400px wide, transparent, no ".com") — current asset
      is slightly soft on retina at 64px; drop-in swap when it arrives
  [x] About page — FINAL approved copy live 2026-07-11 (merge b6a22e5);
      still pending: provider portrait (comment placeholder in Section 1)
  [ ] Formspree endpoint (xkoaekjo) live but untested end-to-end — submit the contact form once to activate it (Formspree needs a first submission)
  [x] Booking flow — Zanda Health online booking live on all booking CTAs
      2026-08-09 (new tab; src/bookingUrl.js). Calendly abandoned 2026-06-23;
      the interim all-CTAs-to-/contact era ended 2026-08-09
  [~] Provider PHOTO — About frame FILLED 2026-10-16 with the interim
      owner-chosen v2 portrait (see STATUS block; full-size original
      still owed). Trust frame still carries the interim flat-lay —
      Mydwine's professional photographs remain outstanding for both
      final slots
  [x] Practice address — CONFIRMED + PUBLISHED 2026-10-16 (966 Park St,
      Suite A-3, Stoughton, MA 02072; contact/legal contexts only, per
      the address-exempt rule)
  [x] Privacy Policy + Terms & Conditions pages — built & live 2026-06-23
      (/privacy-policy + /terms; footer links in PageShell + homepage footer; not in main nav)

IMAGES (state as of 2026-08-07):
  DONE:
    [x] Weight loss panel (2026-08-07)
    [x] Provider panel v2 (2026-08-07) — INTERIM, reserved for
        Mydwine's professional photograph
  OPEN:
    [ ] Mydwine's professional photographs — replace the provider panel
        interim image (Trust) and the interim v2 About portrait
        (About frame FILLED with the owner-chosen interim 2026-10-16;
        full-size original owed, MD5 + Rule 18 gates apply). Shoot at
        1120px wide minimum for the Trust frame.
    [ ] Aesthetics panel before/after — blocked on a real consented
        patient with a signed release. Not a design task.
  CONVENTIONS (cross-reference, do not duplicate):
    - Interim images carry a dated note and are never treated as a
      filled slot
    - assets-source/ holds retouched originals outside public/
    - Every outside image gets a brand-mark check before placement
      (Absolute Rule 18)

DO NOT RE-ADD WITHOUT EXPLICIT INSTRUCTION:
  - Dermal Fillers treatment card (removed 2026-06-14 — confirm with wife before restoring)
  - NRCME credential on Aesthetics page (removed 2026-06-14 — do not re-add)

PENDING DECISIONS (need confirmation from wife):
  - [RESOLVED 2026-08-07] Banner copy — interim "✦ NOW ACCEPTING NEW
    PATIENTS ✦" set by owner (see Banner section; KEA draft native-gated).
  - [RESOLVED 2026-08-07] Geographic positioning: statewide Massachusetts —
    decided, executed sitewide, and enforced as Absolute Rule 8 (see GEO
    STRATEGY). No longer pending.
  - [RESOLVED 2026-10-16] Practice address — confirmed + published
    (966 Park St, Suite A-3, Stoughton, MA 02072); GBP now deferred
    until move-in (operator action)
  - [RESOLVED 2026-08-07] Language switcher gaps: secondary-page mobile
    CLOSED (Nav unified), and the 769–1080px band CLOSED same day
    (hamburger raised to 1080 + overlay cutoff to 1081 — a matched pair;
    see NAV BREAKPOINTS rule + Absolute Rule 16)
  - [RESOLVED 2026-07-11] About CTA target: Stivo chose /contact — the
    all-booking-CTAs-to-/contact convention held sitewide until
    [SUPERSEDED 2026-08-09: booking CTAs now → Zanda Health, owner
    ruling — see the Booking CTAs standing section]
  - [RESOLVED 2026-07-11 night] About page translation: extracted + drafted
    FR/ES/KEA (merge d797880); orphaned keys replaced, not reused
  - [RESOLVED 2026-07-17, confirmed by 2026-08-07 audit] Hero heading doc
    drift — closed by the hero-section rewrite in the monogram session

NEXT BUILD WORK:
  [x] i18n Phase 1b — DRAFT machine translations live 2026-07-11 (merge 2a21ef5)
  [x] i18n Phase 2 — secondary pages extracted + drafted, live 2026-07-11
      (merge 3514e56; en.json now 259 strings)
  [ ] i18n NATIVE REVIEW — replace draft values with reviewed FR/ES, delete
      "_status" lines (values only, keys frozen; FR/ES drafts are live to
      real visitors; scope = 254 strings per locale (4 cred* keys are UNUSED English placeholders — translate only if reused) incl.
      the About wordplay flag in the 2026-07-11 night session notes and the
      2026-08-07 home.signal FR/ES drafts (owner-APPROVED 2026-08-07).
      KEA is DARK (2026-08-07): its review happens offline; re-enable gated
      on native review of every string + explicit owner approval +
      documented sign-off (see KEA — DARK + Absolute Rule 15)
  [ ] i18n decisions pending: Privacy/Terms translation (legal), Blog
      per-language strategy
  [ ] Bundle code-split if it keeps growing (531 kB minified, warning
      threshold crossed 2026-07-11)
  [ ] 1200×630 OG share card asset (og/twitter images currently the
      147×52 nav logo — works but weak on social shares)
  [—] City landing pages — DOWNGRADED 2026-08-07 to FUTURE option, gated on
      confirmed practice address + explicit owner re-anchor decision
      (see GEO STRATEGY)
  [—] Reach line below Trust Builder — CANCELLED 2026-08-07 (town list
      violates statewide positioning)
  [x] Node.js bumped to 24 in deploy.yml (done)

---

## ABSOLUTE RULES — NEVER VIOLATE

1. Never add a new CSS color variable
2. Never use a hex value inline — always use CSS variable
3. Never add a third font
4. Never make CTA buttons full-width on desktop
5. Never change tag pill border-radius from 3px
6. Never change section padding rhythm (96px/64px)
7. Never add a CTA button to the Signal section
8. Never anchor marketing copy to any city, town, county, or region —
   statewide Massachusetts positioning (owner ruling 2026-08-07).
   ADDRESS-EXEMPT amendment (owner ruling 2026-10-16): the practice
   street address may appear ONLY in contact/legal contexts (footer
   contact column, Contact info block, Privacy, Terms, PostalAddress in
   structured data). Marketing copy, headings, page titles, meta/OG/
   Twitter descriptions, and areaServed stay statewide. This is not a
   local re-anchor.
9. Never change the banned words list without approval
10. Never push to main without a clean `npm run build` first
11. Never add dist/ to .gitignore
12. Never reorder homepage components without approval
13. Copyright year is 2026. Always. Never 2025.
14. Never push directly to main — all changes go to staging branch first, Cous approves before merge
15. No locale is added to the switcher until every string in it has been
    reviewed by someone fluent in that language. Draft translations may
    exist in the repo. They may not be selectable, and they may not be
    imported into the i18n config.
16. Any nav breakpoint change must be verified by asserting the overlay's
    COMPUTED DISPLAY and that focus actually lands inside it — never by
    checking whether the hamburger is visible. A visible hamburger proves
    nothing (it can open a display:none overlay with no console error).
17. No copy may state or imply that care from any other provider is worse.
    Describe what RefynMe does; make no claim about anyone else. This
    includes blog content.
18. Any image sourced from outside the repo must be checked for legible
    third-party brand marks, trademarks, and logos before placement.
    AI-generated imagery frequently reproduces real brand marks.