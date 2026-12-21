# Design research

Short notes from looking at current furniture restoration and vintage furniture sites before designing this one. The goal was to learn patterns, not copy anything. No layouts, text, branding or code were reused.

Researched December 2026.

## Twin Cities

**Danish Teak Classics (Minneapolis).** Mid-century vintage dealer. Restoration is one item in a busy "Services" menu next to buying, interior design and rentals. The restoration page is short prose: what they fix (rings, veneer, joints, upholstery), a realistic timeline with an honest "no guaranteed date" caveat, and a three-step contact → estimate → bring it in process. The estimate form takes up to 5 photos. There are **no before/after photos on the page**, and Minneapolis doesn't appear in the page title.

**Niola Furniture, Four Fields Furniture, Ackerman's Furniture Service.** I couldn't find a current standalone website for any of the three. Search mostly turns up directory listings (Angi, HomeAdvisor, Houzz, BBB, Checkbook). Ackerman's listing is under Burnsville. That's a finding in itself: **many established local refinishers depend on directories and word of mouth, and barely use their own sites.** A clear, fast, photo-led site that explains the work is a real advantage in this market.

**Strippers Furniture Restoration (Saint Paul).** A long-running Saint Paul shop. It shows up mainly through Thumbtack and Angi, which again points to directories, not owned sites.

## Outside Minnesota

**Mid-Century Møbler (Berkeley, CA).** The restoration page is essentially a **before/after essay**: paired photos from matching angles (front, side, legs, arm close-ups), plus one short story per piece. The "before" shots are plain reference photos, and that honesty works. There's a trade program link in the header and footer. Conversion is by appointment booking, not a quote form.

**ModCityMad (New Jersey).** A clear hero: "Restored by hand", a short subline, **two CTAs ("Shop the pieces" and "Restore a piece you own")** and a timeline callout. A numbered 5-step process with one line per step. **Draggable before/after sliders captioned by area** ("The top", "Right corner"). The quote form is simple (name, email, optional phone, item type, scope, description) and sets an expectation for the reply time.

**Rescue Vintage case studies.** Portfolio cards with a category label, a date, a title and about 60 words of summary. The CTAs are "Work with us" and "Start your project". It's tidy, but the listing shows no before/after images, so the cards undersell the work.

## Useful patterns

1. **Two business paths up front.** The best sites split "buy a finished piece" from "restore yours" in the first screen. This site does the same in the hero and again in its own section.
2. **Before/after is the most persuasive content, and it's often missing.** Local competitors rarely show it. Make it the core of the homepage and of every project page. Pair the photos by angle, and label BEFORE and AFTER every time.
3. **Honest process copy builds trust.** Realistic timelines, "not every piece is a candidate", and visible condition notes beat superlatives. The site uses plain process steps and an editable "honest note" on the Restoration page.
4. **Photo-first quote form.** Everyone asks for photos, and 5 is the common limit. Keep the form short, make the photos optional but encouraged, and say what happens next.
5. **Trade is a quiet but real channel.** Strong dealers link a trade page from the header and footer. Nobody explains the collaboration well, so a dedicated, credible /trade page that a shop owner can scan is a differentiator.
6. **Inventory should feel curated, not like a shop.** Large photos, few words, a clear status (available, reserved, sold). Keep sold pieces as portfolio items.
7. **Local SEO is weak locally.** Competitor titles often leave out the city. Use natural "Saint Paul / St. Paul / Twin Cities" phrasing in titles and descriptions, and add structured data. Don't create thin city pages.

## Design decisions that follow

- **Type:** Instrument Serif for headings (editorial and contemporary, not antique) with Inter for UI and body text. Large serif headings, small uppercase tracked labels ("eyebrows").
- **Color:** Warm Ivory backgrounds, Charcoal text, and Walnut only for small accents (step numbers, focus rings, link underlines). Muted Olive is used only for the "Available" status, in a darker shade (`#5E6450`) so it meets WCAG AA. The footer is the only dark block.
- **Shape:** Square corners, thin hairline rules, and no gradients, shadows-as-decoration or icon sets. The only icon is the slider handle.
- **Layout:** Wide images, generous vertical spacing (96–144px between sections), and text kept to 2–3 sentences per block.
- **Before/after:** A native range input drives the comparison, so keyboard, screen reader and touch all work. Under the slider, three buttons (Before, Compare, After) give phone users a one-tap way to see each state.
- **Placeholders:** Until real photos exist, line-drawing placeholders that say "PLACEHOLDER PHOTO" are used, never stock photography.
