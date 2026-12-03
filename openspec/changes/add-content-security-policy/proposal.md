## Why

The site sends baseline security headers but no Content Security Policy, so a browser would run script
from any origin if something injected it. Cloudflare's Rocket Loader, left on since the WordPress
site, also rewrites the app's script tag and injects its own loader, which works against a strict
policy and does nothing useful for a single-bundle React site.

## What Changes

- Turn Cloudflare Rocket Loader off, managed in Terraform.
- Send `Content-Security-Policy-Report-Only` from the CloudFront response headers policy.
- Cloudflare Web Analytics' script origin is allowed.
- No report collector: violations are checked in a real browser by the maintainer.
- A later release switches the same policy to enforcing and adds `frame-ancestors`.

## Capabilities

### New Capabilities

- `content-security-policy`: the browser resource policy for the site and how it is rolled out.

### Modified Capabilities

None.

## Impact

`infrastructure/terraform/main/cdn.tf`, `cloudflare.tf`, `tests/domain.tftest.hcl`. No new AWS
resources and no application code changes. Visitors see no change while report-only.
