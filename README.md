# Jaydin Morrison / Portfolio

An independent software engineering portfolio built with the Next.js App Router, React, and Tailwind CSS. The public site and case studies render without a backend. GSAP and ScrollTrigger animate reveals without overriding native scrolling, and Framer Motion handles control transitions. The hero uses a responsive WebP with optional ambient motion. See [DESIGN.md](DESIGN.md) for image credits and the visual direction.

## Local development

Use Node.js 22 or later and install from the repository root, which owns the npm workspace lockfile.

```sh
npm ci
npm run dev:frontend -- --port 3100
```

Open [http://localhost:3100](http://localhost:3100). Django and Express remain available for the legacy self-hosted setup; they are not required to view the portfolio. Set `API_PROXY_TARGET` to the Django origin only when the legacy `/api` routes are needed through Next.js.

## Content and deployment

- Edit case studies and verified links in [frontend/data/case-studies.js](frontend/data/case-studies.js). New entries appear in the archive, project routes, and sitemap. The curated homepage covers and captions live in [FeaturedShowcase.jsx](frontend/components/FeaturedShowcase.jsx).
- Update services, skill groups, and the technology strip in [frontend/data/site.js](frontend/data/site.js). Keep claims tied to project evidence.
- Deploy to Vercel with the Next.js preset, `frontend` as the root directory, Node.js 22 or later, and the root workspace lockfile. Allow workspace files outside the root directory when configuring the project. The canonical URL is set in the case-study data.

## Enquiries

The project brief opens a prefilled draft addressed to `jaydenmorrison2017@gmail.com` in the visitor's email app. The brief is not stored or sent by the site. Direct email is also available. To also accept messages inside the site, create a managed Cloudflare Turnstile widget restricted to the portfolio hostnames and verify the sender domain in Resend. Set all four variables in the Next.js deployment before building:

| Variable | Purpose |
| --- | --- |
| `TURNSTILE_SITE_KEY` | Public widget key, passed to the browser only when the form is enabled |
| `TURNSTILE_SECRET_KEY` | Server-only challenge verification key |
| `RESEND_API_KEY` | Server-only key with sending permission |
| `ENQUIRY_FROM_EMAIL` | Sender address on the verified Resend domain |

For local configuration, put the variables in `frontend/.env.local`. Do not put secrets in `NEXT_PUBLIC_` variables or commit them. The route validates payload size and origin, checks the challenge action and hostname, and sends plain text to the fixed portfolio inbox. Email from the visitor is used only as the reply-to address. The form is built into the public Next.js deployment, not the legacy Django message store; test a real delivery after enabling it.

## Verification

```sh
npm run lint:frontend
npm run test:enquiry --workspace frontend
npm run build:frontend
npm exec --workspace frontend -- playwright install chromium
npm run test:e2e --workspace frontend
```

The browser suite starts the built site on port 3100 by default. Set `PORTFOLIO_TEST_URL` to target an existing server, or `PLAYWRIGHT_CHANNEL=chrome` to use an installed Chrome. Tests cover the project rail, accessible navigation and controls, mobile overflow, motion preferences, sculpture pixels and fallback, and case-study and SEO routes.
