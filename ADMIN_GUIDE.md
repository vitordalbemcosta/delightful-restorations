# Admin guide

How to run your website without touching any code. Everything works on a phone or a computer.

**To log in,** go to **yourwebsite.com/admin** and enter your email and password. Bookmark this page on your phone's home screen. In Safari, tap Share, then **Add to Home Screen**.

The first screen has big shortcut buttons for the most common jobs.

**Saving vs. publishing.** On pieces and projects, **Save Draft** keeps your work private. **Publish changes** puts it on the website. Everything else (Homepage, Business info and so on) goes live when you press **Save**. The website updates within a few seconds, so refresh the page to see it.

---

## How to add a new piece

1. Tap **Add a piece for sale** on the dashboard (or **Pieces for sale → Create new**).
2. **Name of the piece**: for example, "1960s Walnut Six-Drawer Dresser".
3. **Is this piece available, reserved or sold?**: leave it on *Available*.
4. Tick **Show on the homepage** if it's one of your favourites.
5. **About the piece** tab: write a one-line description, the full description (optional), the type of furniture, materials and size. Leave the size blank if you haven't measured.
6. **Photos** tab:
   - **Main photo**: tap it, then **Create new** to upload from your phone. Write a short description of the photo when asked (for example, "Walnut dresser, front view"). This helps Google and people using screen readers.
   - **More photos**: drawers, hardware, close-ups and the back.
   - **"Before" photo** (optional): if you have one, the page shows a before/after slider.
7. **Restoration story** tab: what you did, plus honest notes on condition.
8. **Price & selling** tab: the price (numbers only). Tick **Hide the price** if you'd rather people ask.
9. Press **Publish changes**.

**Photo tips.** Shoot in daylight, straight on, against a plain wall. Big photos straight from your phone are fine, because the website shrinks them automatically and strips location data from the versions it shows.

**Privacy tip if you work from home.** Phone photos can contain the GPS location where they were taken. For extra safety, turn location off for your camera. On iPhone: Settings → Privacy & Security → Location Services → Camera → **Never**. On Android: open the Camera app settings and turn off **Location tags**.

## How to mark a piece sold

1. Open **Pieces for sale** and tap the piece.
2. Change **Is this piece available, reserved or sold?** to **Sold** (or **Reserved** if someone is holding it).
3. Press **Publish changes**.

The piece stays on the website with a **SOLD** label and appears in the "Sold archive". Instead of a buy button, visitors see "Interested in something similar?", which leads to your quote form. That way sold pieces keep working for you as portfolio pieces. If you ever want a piece gone completely, open it, tap the **⋮** menu and choose **Delete**.

## How to add a before & after project

1. Tap **Add a before & after project** on the dashboard.
2. **Project name**: for example, "Mid-century dresser, refinished in natural walnut".
3. **Photos** tab:
   - **Before photos**: how it looked when it arrived.
   - **After photos**: the finished piece.
   - The **first** before photo and the **first** after photo become the slider, so try to take both from the same angle.
4. **The story** tab: a short summary (1–2 sentences), then the full story in your own words. Under **Work performed**, put one item per line, for example:
   ```
   Stripped the old finish
   Repaired loose joints
   New brass pulls
   ```
5. If the piece is also for sale, pick it under **Is this piece for sale on the site?**.
6. Tick **Show on the homepage** for your best ones.
7. Press **Publish changes**.

## How to edit the homepage

1. Tap **Edit the homepage** (or **Homepage** under *Website*).
2. The tabs follow the page from top to bottom:
   - **Top of page**: the headline, the text under it, the big photo and the button text.
   - **Before & after**: choose which project gets the big slider.
   - **Two ways to work together**: the "Have a piece to restore?" and "Looking for something unique?" boxes, each with an optional photo.
   - **Process**: the four "How it works" steps.
   - **Trade, about & closing**: the trade box, the short "about" section with your photo, and the final "Have a piece worth saving?" line.
3. Press **Save**.

Which **projects** and **pieces** appear on the homepage is controlled by ticking **Show on the homepage** on each one.

**Other pages.** Text for the Restoration, Trade, About, Contact and Quote pages is under **Page text**. Your story for the About page goes in **Page text → About → Your story**.

## How to view quote requests

1. Tap **Quote requests & messages** on the dashboard. The newest are at the top.
2. Tap one to see everything they sent, including their photos.
3. Use **Where is this at?** on the right (New → Replied → Estimate sent → Booked → Closed) to keep track, and **Your private notes** for anything you want to remember. Only you can see these.
4. To reply, use their email or phone. The admin doesn't send replies itself.

Customer photos are private. They're stored separately from your website photos and never appear on the site. They're listed under **Customer photos (private)**.

If email notifications have been set up (see DEPLOYMENT.md), you'll also get an email for each new request. Either way, requests are always saved here.

## How to change business info

**Settings → Business info**, then press **Save** when done.

- **Business**: the business name (changes everywhere on the site), tagline, logo, website address and footer line.
- **Contact**: public email, public phone, whether people may text, your usual reply time and opening hours. Leave anything blank to hide it.
- **Location & service area**: your city and state, the areas you serve (keep it short and true), pickup and delivery text, and **Show my street address publicly**. Leave that **off** if you work from home.
- **Social & links**: Instagram, Facebook, Marketplace and Google Business Profile.

How the site looks in Google and in link previews is under **Settings → Google & sharing**. The defaults are fine.

## How to update Facebook links

- **Your Facebook page, Marketplace profile and Instagram**: go to **Business info → Social & links**, paste the full links (starting with https://) and press **Save**. They appear in the footer.
- **A Marketplace listing for one piece**: open the piece, go to the **Price & selling** tab and paste the listing link into **Facebook Marketplace listing link**. A "View Marketplace Listing" button appears on that piece's page. Press **Publish changes**.

### Writing the Marketplace listing (helper)

On every piece's **Price & selling** tab there's a **Facebook Marketplace listing helper** box. It builds the listing text from what you've already entered (title, size, materials, condition, pickup, price and a link back to the piece on your website).

1. Fill in the piece and press **Publish changes**.
2. In the helper, tap **Copy title** and paste it into Marketplace's title.
3. Tap **Copy description** and paste it into Marketplace's description.
4. Add your photos in Facebook, then post.
5. Copy the new listing's link back into **Facebook Marketplace listing link**.

Posting happens in the Facebook app. The website doesn't post for you, because Facebook doesn't offer that for personal Marketplace listings.

---

## Before launch: remove the demo content

The sample pieces and projects all start with "Example —" and have **Demo content** ticked. Delete them one by one (open → ⋮ → Delete), or ask your developer to run `pnpm seed:clear`, which removes all of them and their placeholder photos at once. Then go to **Services**, edit each service's text so it's true for you, and tick **I offer this — show it on the website** only for the ones you actually do.

## Adding a customer's kind words

Only add real quotes from real customers who said it's OK. Go to **Customer kind words → Create new**, paste what they said and add their name (however they agreed to be named). Tick **The customer gave permission** and then **Show on website**. Nothing appears until both are ticked.

## Forgot your password?

Tap **Forgot password?** on the login page. If email isn't set up, ask your developer to run `pnpm create:admin` (see DEPLOYMENT.md).
