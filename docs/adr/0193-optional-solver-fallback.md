<!-- translated-from: docs/zh-CN/adr/0193-optional-solver-fallback.md sha256:a46ff33cc3d3 -->

# ADR-0193: Allow an optional self-hosted solver fallback without a browser

**English** · [简体中文](../zh-CN/adr/0193-optional-solver-fallback.md)

- Status: Accepted
- Date: 2026-12-13
- Revises: [ADR-0065](0065-cloudflare-sources-load-in-the-local-browser.md) (prohibition on solver services)

## Context

Docker deployments may lack a usable browser, leaving scheduled collection blocked. A user may already run a self-hosted FlareSolverr-compatible service.

## Decision

The service is disabled by default. Users supply the full API URL and enable individual sources. On HTTP refusal, the local browser remains preferred; selected sources may use the service when that browser is unavailable. The service owns its network route and session and receives no Peach proxy, user cookies, or authorization headers. FC2PPV-DB receives only the fixed marker set by its age confirmation button. Cooldowns are recorded separately for each transport.

## Consequences

Users are responsible for trusting and running the service, which sees requested URLs and returned content. It cannot guarantee that a site will pass verification. Connection failures and source refusals are reported separately. An empty URL or disabled source retains the previous behavior.
