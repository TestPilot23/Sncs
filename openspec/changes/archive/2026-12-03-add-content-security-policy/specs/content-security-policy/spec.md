## ADDED Requirements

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

### Requirement: The Policy Is Proven Before It Is Enforced

The policy SHALL first be sent as `Content-Security-Policy-Report-Only`. It SHALL be switched to
`Content-Security-Policy`, with `frame-ancestors 'self'` added, only after the live site passes the
browser check.

#### Scenario: Report-only blocks nothing

- **WHEN** a page violates the report-only policy
- **THEN** the resource still loads and the violation is logged in the console
