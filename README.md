# Ween / Samruddhi Group of Industries — Website + WeenAI

Next.js (App Router) site with:
- `/` — Home: video hero (shrinks on scroll), categories, product slider, vision/mission, why-choose-us, testimonials, CTA
- `/about` — Company mission & vision
- `/contact` — Phone, email, address, hours, WhatsApp/Instagram
- `/ai` — Fullscreen "WeenAI" chat that reads products straight from Firestore and answers in simple Hindi/English, showing product cards inline. Also understands `?product=DOC_ID` links (e.g. `getween.in?product=BmX943LEFnDnpRcCCwuj`).

## 1. Install dependencies

```bash
npm install
```

## 2. Create a Firebase project & get your web config

```bash
npm install -g firebase-tools
firebase login
firebase init firestore
```

- In the [Firebase console](https://console.firebase.google.com), open your project → **Project settings → General → Your apps → Add app → Web**.
- Copy the config values it gives you.

## 3. Add environment variables

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_SHOP_URL=https://getween.in
```

## 4. Firestore data shape

Create a collection called **`products`**. Each document = one product, and the **document ID is what appears in the URL** (`getween.in?product=<docId>`):

```json
{
  "name": "Ween Washing Powder – 100 Gm (Box of 250 Pcs)",
  "category": "washing powder",
  "price": 1750,
  "rating": 4.5,
  "image": "https://.../washing-powder-100g.jpg"
}
```

The home page and `/ai` chat both read this collection. If Firestore isn't configured yet, the site falls back to bundled sample data (`lib/sampleProducts.js`) so the UI still looks complete.

## 5. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

## 6. Hero video

Drop your looping background video into `public/videos/hero.mp4` (and an optional poster image at `public/images/hero-poster.jpg`). As the user scrolls past the hero, the video fades and shrinks automatically.

## 7. Deploy

Deploy to Vercel (recommended for Next.js) or any Node host:

```bash
npm run build
npm start
```

Point `ai.getween.in` at this deployment, and keep your existing shop at `getween.in` — the "Shop Now" buttons and product cards already link out to `NEXT_PUBLIC_SHOP_URL`.

## How the "AI" works

Per the brief, this does **not** call an external AI API — it is a lightweight Firestore-only assistant:
1. It loads all documents from the `products` collection.
2. When the user types a question, it matches keywords against product names/categories.
3. It replies in short, simple sentences and renders matching products as clickable cards (linking to `getween.in?product=<id>`).
4. If the page loads with `?product=<id>` in the URL, it fetches that exact Firestore document and shows it immediately in the chat.

If you later want a smarter model-based assistant, you can swap the `findMatches`/`replyFor` logic in `app/ai/page.js` for a call to your own secured API route (never call a paid AI API with a secret key directly from the browser).
