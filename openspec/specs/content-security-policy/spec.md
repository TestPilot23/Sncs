# content-security-policy Specification

## Purpose

The browser resource policy for the site: what it may load, and how a change to it is proven. There is
no report collector, so changes are checked in a real browser.

## Requirements

### Requirement: The Edge Does Not Rewrite the Site's Scripts

Cloudflare Rocket Loader SHALL be off for the zone, managed by Terraform.

#### Scenario: Served HTML matches the build

- **WHEN** a client requests `https://stitchesncolorstudio.com/`
- **THEN** the app's script tag has `type="module"` and no `rocket-loader` script is present

### Requirement: The Policy Allows Only the Origins the Site Uses

The policy SHALL default to the site's own origin; allow scripts and frames from
`https://challenges.cloudflare.com`, scripts from `https://static.cloudflareinsights.com` (Cloudflare
Web Analytics), stylesheets from `https://fonts.googleapis.com` and fonts from
`https://fonts.gstatic.com`; forbid plugins; and contain neither `unsafe-inline` nor `unsafe-eval`.

#### Scenario: Every page and the contact form

- **WHEN** each page is visited and the Turnstile check on the contact form completes
- **THEN** the browser console reports no policy violation

### Requirement: The Policy Is Enforced

The site and `/api/*` SHALL send `Content-Security-Policy`, including `frame-ancestors 'self'`, from the
CloudFront response headers policy. A change that adds an outside origin SHALL be checked on the live
site in a real browser, because Cloudflare injects some scripts that non-browser clients never receive.

#### Scenario: An origin that is not allowed

- **WHEN** a page tries to load a script from an origin the policy does not list
- **THEN** the browser blocks it
