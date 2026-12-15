# Portfolio release quality

## Acceptance checklist

- Existing CI succeeds (lint, build, enquiry tests, browser regression tests and backend tests).
- Portfolio quality workflow succeeds: actual production-build routes in Chromium, Firefox and WebKit; no horizontal overflow or page errors; keyboard menu and walkthrough interactions work; no serious or critical axe WCAG violations on the seven audited routes.
- Review **all** axe findings, including moderate/minor and incomplete results. Automated checks are not a WCAG certification.
- Review the full-page desktop and mobile screenshots in the quality artifact against the approved design. Screenshots are from the local production build, with motion reduced; check the deployed preview manually with motion enabled too.
- Establish a measured Lighthouse baseline. First-pass performance targets are advisory: performance >=85, accessibility/SEO >=95, simulated LCP <=2.5s, CLS <=0.1, TBT <=200ms. These are lab measurements, not field Core Web Vitals. Investigate regressions before making these numerical thresholds hard gates.
- Check the three external Vercel applications on their own deployments and capture genuine screenshots; do not substitute illustrations for screenshots.
- Review Vercel preview and production logs. Require both CI and Portfolio quality checks in the repository's branch protection before release; this PR does not change repository rules or release settings.

## Reports

On the PR, open Actions > Portfolio quality > the latest run. The job summary shows scores and findings. Download the portfolio-quality-report artifact for the raw Lighthouse JSON, axe summaries and full-page screenshots. Reports contain public portfolio pages only; no authenticated browser state, traces, or private form submissions are uploaded.

## Analytics (not activated)

Use the official Vercel Web Analytics Next.js integration only after the owner chooses to enable it. See https://vercel.com/docs/analytics/quickstart. Enable Analytics on the portfolio project in Vercel, verify plan usage/cost implications, install the reviewed @vercel/analytics package with the npm lockfile updated, then use Analytics from @vercel/analytics/next at the root layout. Restrict telemetry to public route views; do not send contact form contents, email addresses, project brief inputs, identifiers or sensitive query parameters. Review the privacy notice and applicable consent requirements before activation. Confirm the production view request and dashboard after release. No analytics script, custom event, tracker, paid feature or account setting is enabled by this change.

## Security boundaries

The frontend sends basic anti-framing, MIME sniffing, referrer and browser-permission headers. A strict CSP needs a separate report-only rollout and review of Next.js runtime, inline styles and optional Turnstile scripts. Live enquiry delivery is not tested with real messages; keep the mailto fallback. CI must not use production credentials.

## Dependency follow-up

Older 3D and custom-scroll packages remain in the workspace lockfile. Current hero artwork does not use them. Remove them in a separately verified npm lockfile regeneration rather than editing the lockfile by hand. No assertion is made about bundle savings until reports are measured.


## Final visual audit — 14 December 2026

Baseline: PR #15, head b531b72e4ed3cb043e17f145ebd01b828b8172a7; quality run 49281771867 and regression run 49281771874. Production alias verified on merged commit 905813be9427207feda538bb706a8e6f6740974f.

- 21 regression tests passed, 22 browser checks completed, no axe violations reported; each of the 14 axe route/viewport scans still had an incomplete colour-contrast finding requiring manual review.
- Actual local production-build screenshots downloaded and reviewed: approved hero and showcase composition render correctly; the FootballEngineering case-study title breaks inside the compound name on desktop and mobile. Fix with a meaningful break opportunity and protected words; verify across 320, 390, 768 and 1440px.
- Lighthouse scores: home desktop 100/100/100/100; home mobile 92/100/100/100; archive mobile 96/100/100/100; matching engine mobile 99/100/100/100 (performance/accessibility/best practices/SEO). Home and archive mobile TBT 304ms and 235ms. These are lab scores, not field CWV. Archive now uses lightweight scroll progress rather than loading full GSAP; remeasure before claiming an improvement.
- The independent Public application captures workflow checks only the three supplied public deployments and captures a screenshot only if its origin, HTTP response and expected interface markers match. The report may contain unverified entries. Successful capture verifies the displayed interface, not complete app functionality; review the data/engine status and screenshots before replacing the illustrative artwork. Never commit a login screen, error page or mock capture as an actual application screenshot.
