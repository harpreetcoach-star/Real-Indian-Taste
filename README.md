# Real Indian Taste — Sweets & Takeaway

The customer site uses Next.js App Router, TypeScript and local menu data. Telephone orders go directly to the restaurant. The previous ordering demo is preserved in the local Git branch `archive/advanced-ordering` at `5e0beb8`.

## Run and verify

Use Node.js 22 or newer and the pnpm version pinned in `package.json`.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm exec playwright install chromium
corepack pnpm test
```

Edit prices in `lib/menu-data.ts` (integer NZD cents) and restaurant details in `lib/restaurant.ts`. The menu includes 93 unique dishes and three deals. Vegetable Samosa is one dish with two price variants.

## Owner approval before launch

- Confirm the trading name, address, telephone, email, services, catering occasions and the intended domain `realindiantaste.nz`.
- Verify the Google Business Profile for Maps place ID `ChIJmylS8nUjbW0Rmh14ANvR9vc` and confirm the Facebook page URL if a link is wanted.
- Confirm daily 10:00 am–8:30 pm opening hours. An external listing shows an 11:00 am opening time.
- Compare the full digital menu with current printed menus. Confirm the separate $3.00 Raita and $5.00 Onion / Boondi Raita entries, the samosa variants, the egg classification and the combo restrictions.
- Approve the featured picks. Review the eight supplied descriptions and confirm any additional descriptions or dietary claims before publication.
- Confirm restaurant ownership or usage rights for each existing illustrative image. Replace preview images with approved assets where needed. Review the AI-generated food illustrations under public/images and supply restaurant-owned photos where available.
- Supply the approved peacock logo and approve the social-share image. The repository currently contains the tandoor mark used in the preview.
- Approve the final website and its deployment. Keep preview deployments noindex. Set `RESTAURANT_INDEXING=approved` only in the approved production environment before the production build. Canonical URLs and the sitemap use `www.realindiantaste.nz`.

Design references were supplied as screenshots. A line-by-line audit against physical printed-menu photographs remains pending.


## Draft image prompts

The built-in ImageGen tool produced the illustrative WebP assets under `public/images/`. The hero and buffet are separate images. The remaining files are crops from the food contact sheet.

1. Use case: photorealistic-natural. Generate one horizontal editorial hero photograph for an Indian takeaway website. A sumptuous overhead North Indian dinner spread filling the entire frame: bright butter chicken, golden dal, green palak paneer, brick red curry, lightly charred tandoori naan and subtle small bowls of spices on dark warm timber. Balanced composition with the main food grouped centrally so a square or panoramic crop is successful. Real food textures, natural warm side lighting, softly shadowed, understated props. No typography, humans, logos or watermark. Illustrative image for owner review.
2. Use case: photorealistic-natural. Generate one wide editorial photograph illustrating North Indian catering. A beautifully arranged buffet with brass serving dishes full of distinct Indian curries, golden rice and tandoori breads, a ladle, textures of linen, warm natural window light, elegant but believable setup, dishes visible in the foreground. Crop-safe central composition. No text, branding, signage, identifiable premises or people. Illustrative image for owner review.
3. Use case: photorealistic-natural. Generate a single contact sheet of nine DISTINCT, self-contained photographs for an Indian restaurant site, 3×3 perfectly equal edge-to-edge tiles with no gutters, no labels, no text, and no objects crossing tile boundaries. Each dish is centered within its own tile with independent angle and plate. Order row 1: Amritsari kulcha with channa masala, grilled paneer tikka cubes, orange shahi paneer. Row 2: lamb rogan josh, two large curry bowls with two portions of rice and naan, three large curry bowls with three portions of rice and naan. Row 3: pappadom with raita and pickle, ras malai and hot gulab jamun, masala tea and coffee in separate cups. Warm editorial side light, dark wooden backdrop, realistic colours and food presentation. Ensure each tile is a plausible standalone crop. Illustrations for owner review.
