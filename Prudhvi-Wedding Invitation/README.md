# Telugu Wedding Invitation Website

A responsive, royal South Indian wedding invitation for **Datla Prudhvi Raj & Alluri Triveni (Trisha)**.

## What's included
- **Interactive Gold-Foil Scratch Cards (Page 5 — Save the Date):** Guests scratch or tap the 3 metallic gold seals to reveal the Date, Muhurtham Time, and Couple Names, complete with sparkle glow, confetti finale, and an **Add to Calendar (.ics)** download.
- **Balanced Haldi & Ceremony Framing:** Haldi artwork is properly proportioned and aligned (with the smiling subject, garlands, and brass bowls centered cleanly without clipping or watermarks), and navigation buttons sit neatly centered beneath every page on both desktop and mobile.
- **Link-Ready Sharing:** Open Graph/WhatsApp preview card (`assets/images/og-preview.jpg`), **Share Invitation** (native mobile share sheet), **Share on WhatsApp**, **Copy Link**, and direct section links (`#save-date`, `#muhurtham`, `#haldi`, `#venue`, etc.).
- **Optimized for fast mobile loading:** Royal bride and groom portraits are compressed high-quality JPEGs so the invite opens quickly over mobile data.

## How to get a shareable link (free in ~1 minute)
A zip file must be hosted online before you can send a link on WhatsApp:

### Option 1: Netlify Drop (Fastest — no coding)
1. Go to https://app.netlify.com/drop
2. Drag and drop the **`south-indian-wedding-invitation`** folder onto the page.
3. Netlify instantly gives you a live `https://...netlify.app` link to share with friends & family!

### Option 2: GitHub Pages
1. Create a free GitHub repository and upload all files inside `south-indian-wedding-invitation/`.
2. Open **Settings → Pages → Deploy from branch (`main` / root)**.
3. Copy your `https://<username>.github.io/<repo>/` URL.

### Optional: Rich WhatsApp Thumbnail
After you get your live URL (for example `https://prudhvi-trisha.netlify.app/`), open `index.html` and change both `og:image` and `twitter:image` lines to the full URL:
```html
<meta property="og:image" content="https://prudhvi-trisha.netlify.app/assets/images/og-preview.jpg">
<meta name="twitter:image" content="https://prudhvi-trisha.netlify.app/assets/images/og-preview.jpg">
```

## Personalize before publishing
- **Background Music Included:** Bundled at `assets/music/wedding-music.mp3`. Music starts automatically when the invitation opens (or on the guest's first tap if the browser blocks autoplay), and loops seamlessly. Guests can tap the **`♫`** button in the top-right corner anytime to turn music on or off.
- Verify the **Dinner** timing on the Venue card (`11-02-2027`, starts from `7:00 PM`).
- Verify the Google Maps pin for `Shrirastu Kalyana Mandapam, Poolbhag Colony, Near Victory Bazar, Vizianagaram`.
