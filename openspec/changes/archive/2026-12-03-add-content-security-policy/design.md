## Context

The page loads its own bundle, Google Fonts, and Cloudflare Turnstile on the contact form. The same
CloudFront response headers policy covers the site and `/api/*`.

## Goals / Non-Goals

**Goals:** a policy with no `unsafe-inline` or `unsafe-eval`, proven in report-only before enforcing.

**Non-Goals:** collecting reports from visitors' browsers; Permissions-Policy.

## Decisions

- **No report collector.** The site is small with few outside origins, all testable by hand. A
  collector adds a public endpoint and a Lambda that would share API throttling with the contact form;
  a third-party service would receive visitor data. Accepted cost: problems seen only in some
  visitors' browsers go unnoticed.
- **Custom header while report-only.** CloudFront's `security_headers_config` can only emit the
  enforcing header, so report-only goes in `custom_headers_config`.
- **`frame-ancestors` waits for enforcement.** Browsers ignore it in report-only and log a warning.
  `X-Frame-Options: SAMEORIGIN` keeps covering framing meanwhile.
- **Rocket Loader off in Terraform**, so it cannot be switched back on unnoticed.
- React `style` props are applied through the CSSOM in a client-rendered app, so `style-src` needs no
  `unsafe-inline`. The browser check confirms it.

- **Web Analytics is allowed.** The live check found Cloudflare injecting its beacon from
  `static.cloudflareinsights.com` for real browsers only, so neither curl nor the local build showed
  it. The owner chose to keep the visitor stats.

## Risks / Trade-offs

- Cloudflare may inject other scripts at the edge for some visitors → the live browser check looks for
  them before enforcing.
- Cached HTML still carrying Rocket Loader → `index.html` is `no-cache`.

## Migration Plan

Release report-only, check the live site, then release enforcing. Rollback is reverting the commit;
Rocket Loader can be re-enabled by reverting its resource and setting it to `on`.
