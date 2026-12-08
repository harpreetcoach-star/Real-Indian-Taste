# Real Indian Taste client demo

## Run locally

Use Node.js 22 or newer and the pnpm version pinned in package.json.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

## Deploy from GitHub with Vercel

Push this project to a GitHub repository, then in Vercel select **Add New → Project**, import that repository, and deploy. Keep the project root as the Root Directory and set the Node.js version to 22.x. The included `vercel.json` selects Next.js and installs from the lockfile with the pinned pnpm version via Corepack; Vercel uses `pnpm build` automatically. No environment variables are required. Optionally set `DEMO_SITE_URL` to the demo's full origin for the Open Graph image URL.

After connecting the repository, pushes to the production branch create production deployments and pull requests create preview deployments.

Keep the existing noindex meta and response headers. Use Vercel Deployment Protection if access should be limited to invited viewers. The footer links to the kitchen demo.

## Owner walkthrough

Open the menu and kitchen dashboard in two tabs of the same browser. Add and customise a dish, submit a pickup with the sample details, then accept it in the kitchen and mark it ready. The customer account shows the new status. Use **Reset demo** in the kitchen to restore the starting data.

The preview uses browser-local sample data. Ordering, enquiries, payments and customer accounts are simulated. Kitchen sound requires activation in its tab.

## Verify

```sh
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm exec playwright install chromium
corepack pnpm test:demo
```

Playwright captures desktop, tablet and mobile screenshots for the seven pages plus dish customisation and the bag under `test-results/`.

