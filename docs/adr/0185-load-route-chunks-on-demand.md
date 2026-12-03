<!-- translated-from: docs/zh-CN/adr/0185-load-route-chunks-on-demand.md sha256:835b729298dd -->

# ADR-0185: Load low-traffic page code on demand

**English** · [简体中文](../zh-CN/adr/0185-load-route-chunks-on-demand.md)

- Status: Accepted
- Date: 2026-12-03
- Revises: [ADR-0118](0118-main-bundle-route-chunks.md) (bulk preloading and its failure handling)

## Context

After the first route has fetched its initial data, the browser downloads every low-traffic page's code during idle periods. Images and other API requests can still be in flight while the browser's main thread is idle. On a slow connection, those downloads compete with the page's requests for bandwidth. A visit limited to the homepage still downloads the entire batch.

## Decision

Remove bulk preloading. When a low-traffic page opens, its route loads the page's code and initial data in parallel. Loaded modules are reused throughout the session. Stale entry points still follow the reload conditions in [ADR-0118](0118-main-bundle-route-chunks.md).

## Trade-off

The first visit to a low-traffic page waits for its code. If the code arrives after the data, the difference adds to the wait on that first visit. Sessions limited to frequently used pages save the background traffic.
