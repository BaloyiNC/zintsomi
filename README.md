# Zintsomi website

A redesign of [zintsomi.co.za](https://zintsomi.co.za/) for Zintsomi Story Holdings, a storytelling and children's publishing company in Midrand, South Africa.

It is a static site with no build step. It is plain HTML, CSS and JavaScript, so it runs on GitHub Pages, Netlify, Vercel or any web host.

## What's in it

| Page | Route | Notes |
|---|---|---|
| Home | `#home` | Animated night-sky opening section with rising embers, a ribbon of greetings in South Africa's languages, highlights, books, the founder, upcoming events and the video |
| About | `#about` | Company timeline and Dr Nomsa Mdlalose's bio |
| Storytellers | `#storytellers` | Team cards |
| Shop | `#shop` | Books and Khalulu the doll, with links to the online shop |
| Events | `#events` | Upcoming and past events |
| Gallery | `#gallery` | Photo grid |
| Contact | `#contact` | Contact details and enquiry form |
| Admin | `#admin` | Dashboard for messages, events, products, storytellers, gallery photos, site text, logo and brand colours |

Motion: the headline animates in word by word, embers rise on a canvas, the greetings ribbon scrolls, book covers tilt under the cursor, the main buttons lean towards the pointer, the stats count up, sections slide in on scroll, and a progress bar runs along the top. All motion turns off when the visitor has `prefers-reduced-motion` set.

## Project structure

```
index.html        page shell, navigation and footer
css/styles.css    all styles (brand colours are CSS variables at the top)
js/app.js         content, page views, admin dashboard, animations, storage
assets/           favicon (add the real logo and photos here)
```

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Publish on GitHub Pages

1. Create a repository and upload the contents of this folder (`index.html` must be at the top level).
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
3. The site goes live at `https://<your-user>.github.io/<repo>/`. To use a custom domain such as zintsomi.co.za, set it in the same screen.

## ⚠️ The admin dashboard runs in demo mode

When it runs outside claude.ai, the dashboard has **no login and no server**:

- Everything you add or change is saved only in the browser you used (`localStorage`). Other visitors won't see it.
- Contact-form messages go to that same browser's demo inbox. **No email is sent.**
- Photos are shrunk and stored in the browser too, with a limit of about 5 MB in total.

This is enough to demonstrate the features to the client. Before launch, connect a real backend. All storage goes through two small adapters in `js/app.js`, `localDB()` and `localAssets()`, so you only need to replace those two:

- **Supabase** or **Firebase** for the database, logins (to protect `#admin`) and photo storage
- an email service (for example Resend or EmailJS), or a Supabase/Firebase function, so contact messages also reach `nomsa@zintsomi.co.za`

The adapter interface matches a Firestore-style API: `collection(path).add/onSnapshot`, `doc(path).get/set/update/delete/onSnapshot`, and `upload(file) → {id, url}`.

## Content still to supply

- **Logo**: the header currently shows a placeholder flame and wordmark. Upload the real logo in Admin → Site & brand, or put it in `assets/` and point to it from `applyBrand()` in `js/app.js`.
- **Brand colours**: the defaults are `#e8902b` (flame) and `#c4472e` (clay). Change them in Admin → Site & brand, or in the `--brand` and `--accent` variables at the top of `css/styles.css` and in `DEFAULT_SITE` in `js/app.js`.
- **Photos**: book covers, storyteller portraits, the founder photo and gallery images. The drawn covers and initials stand in until these are added.
- **Prices, storyteller bios and events**: add them in the dashboard.

Default content lives at the top of `js/app.js` (`DEFAULT_SITE`, `DEFAULT_PRODUCTS`, `DEFAULT_PEOPLE`).

## Credits

Content comes from zintsomi.co.za. Fonts: Bricolage Grotesque, Instrument Sans and JetBrains Mono, all from Google Fonts.
