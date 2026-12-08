# `@defer (hydrate when …)` SSR bug repro: NG0600, then missing content and NG0500

Starting with the second SSR request in a long-lived server process, the `@defer (hydrate when …)` content is missing from the server HTML. The server logs NG0600, and the hydration data still says the block is complete (`"s":2`).

Relevant files: `src/app/app.ts`, `src/app/app.html`, `src/app/child.ts`. In `app.routes.server.ts`, the render mode is set to `Server`.

## Run

```sh
npm ci
npx ng build
NG_ALLOWED_HOSTS=localhost node dist/ng-hydration-defer-bug-repro/server/server.mjs
```

In another terminal:

```sh
curl -s http://localhost:4000/ > first.html
curl -s http://localhost:4000/ > second.html
grep -c 'class="deferred"' first.html second.html   # first: 1, second: 0
```

For a full NG0600 stack trace with readable function names, use `npx ng build --configuration development` and add `--stack-trace-limit=50` to the `node` command.

## Expected

Both responses contain the `div.deferred` with `<app-child>` (`<p>child</p>`) inside it.

## Actual

- The first response is correct.
- The second and later responses are missing the `<div class="deferred">` block, but `ng-state` still has `"__nghDeferData__":{"d0":{"r":1,"s":2}}`.
- The server logs `NG0600` with this stack: `insertView → dirtyQueriesWithMatches → setDirty → QueryList._onDirty`.

## Required ingredients

All three are needed. If any one is removed, the HTML is correct and there's no NG0600.

1. `@defer (hydrate when <expr>)`. The bug doesn't occur with `hydrate on idle`.
2. A nested template inside the defer content, such as `*ngTemplateOutlet`, `@if`, or `@for`.
3. A signal view query (`viewChild`) on the host component, even if it matches nothing inside the defer block. A decorator `@ViewChild` doesn't trigger the bug.
