Secure Campus — Codebase Review

I did a full walk-through: every route, controller, middleware, Prisma model, and client page. The pending diff (the big feat: modernize branch) is included — most of my notes below apply to that branch, which is clearly the intended main.

---
What's genuinely good

┌───────────────┬──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│     Area      │                                                                                    Why it stands out                                                                                     │
├───────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Project       │ controllers / routes / middlewares / lib / config / prisma / client — conventional, easy to navigate. The new client/src/components/ui/* layout follows shadcn conventions correctly.    │
│ structure     │                                                                                                                                                                                          │
├───────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Auth choices  │ RS256 JWT in httpOnly + sameSite: strict cookie is the right call (avoids storing tokens in localStorage). argon2 over bcrypt is a defensible modern choice. Config validates required   │
│               │ env vars at startup (config/index.ts:required()).                                                                                                                                        │
├───────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Approval flow │ Self-registration creates a pending STUDENT (approved: false) that an admin must approve from the Dashboard. Admin-onboarded accounts via /api/auth/register + attachUser are            │
│               │ auto-approved and can set any role — clean separation.                                                                                                                                   │
├───────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Frontend      │ The redesign is strong: Tailwind v4 + shadcn/Radix, warm stone/emerald theme, PageHeader, PublicShell/Layout split, canAccess nav filtering, collapsible desktop rail + slide-over       │
│ execution     │ mobile drawer, country-state-city lazy-loaded. Consistent patterns (Skeleton, Badge variants, sonner toasts, phone/map detail rows) read like a real product.                            │
├───────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Prisma +      │ Replica-set handling is documented (Atlas vs. local rs0), seed is idempotent (upsert by email), prisma generate on postinstall. The errorHandler correctly maps P2002 → 409 and P2031 →  │
│ Mongo         │ 503 with a helpful message.                                                                                                                                                              │
├───────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Docs          │ The new README.md is excellent for a showcase project — env setup, keysteps, credential table, full API table, project tree.                                │
└───────────────┴──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

---                                                                                                                                                                                                          Security & correctness issues (fix before any real deployment)

1. No input validation anywhere                                                                                                                                                                              
Every write endpoint hand-rolls if (!field) and nothing else. No length limits, format checks, or sanitization. register will happily accept a 1-char password, an invalid email, or a 10 MB streetAddress1. There is no zod/joi/express-validator layer despite zod being transitively available. Adhis is the single highest-ROI fix.

Concretely:
- Password strength not enforced (also no confirmPassword check client-side).
- LostItem.imageUrl can be any string (type="url" on the client does not protect the API).
- Visitor dates accepted as raw new Date(string) with no isNaN guard; invalid dates beco
- Visitor checkIn/checkOut ordering is validated on the client only (visitor-form.tsx:20), not on the server (visitor-controller.ts:11).

2. Missing hardening middleware

- No helmet (security headers), no cors config, no express-rate-limit (login is brute-forceable), no request-size limit (express.json() defaults to 100 kb but is never tuned), no morgan/pino.
- index.ts is 43 lines with zero hardening — no trust proxy, no graceful shutdown, no health endpoint (besides GET /api → {message:'Bruh!'} which should not ship).

3. Token revocation gap

POST /api/auth/logout just clearCookie('jwt'). The JWT itself stays valid for 7 days. An attacker who exfiltrated the cookie before logout can keep using it. For a showcase this is acceptable to document; for anything real, add a denylist or shorten expiry + refresh tokens.

4. Auth state is duplicative and spoofable

AuthContext keeps isAuthenticated + authenticatedUser in localStorage (@uidotdev/usehooks). ProtectedRoute trusts that boolean synchronously without ever calling GET /api/auth/me to verify the cookie. A user can flip isAuthenticated = true in DevTools and render protected pages (server will still 401 the data fetches, but the UI leaks layout/skeletons). The canonical check should hit the server on mount.

5. Alert model is half-wired

schema.prisma:49-60 — Alert has userIds String[] + users User @relation(fields:[userIds], references:[id]). alert-controller.ts:12 creates alerts with only {name, message, role} — userIds is never populated. The relation is dead. And there is no inbox: alerts are broadcast but no page ever fetches them, so the feature has no consumer. Fix is either: actually populate userIds (query User where role == group) inside alertUsers, or drop the relation and document alerts as fire-and-forget role broadcasts. Either way, building a /api/alert/inbox + UI is needed.

6. Authorization gaps on a few routes

- POST /api/alert/new-alert and POST /api/guard/assign-post are protect only — any authenticated user (student) can broadcast alerts or assign patrols. They should be requireAdmin (match the nav.ts which correctly gates them). The client hides the nav item, but the API doesn't enforce it.
- GET /api/guard similarly leaks the guard directory to every role — likely admin-only.

7. Minor auth edge

config.get() does split('.') + traversal with any — config.get('jwt.privateKey') is a stonfig.get('jwt.privatKey') returns undefined and atob(undefined) throws at import timewith a confusing stack. Prefer a typed config object.

---
Half-done / missing features

FoundItem is dead code

FoundItem exists in the schema + User.FoundItem[] relation + Include: FoundItem in auth-controller:userDetails, but has no route, no controller, no client page. The LostItem page copy even says "so it can be
matched against found items" — but there's nothing to match against. Either ship FoundIte copy.

Beyond that, the inventory of "fetch but never display / create but never read":

┌──────────────────────────────────────────────────┬──────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   What exists                    │                                                                             │
├──────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ POST /api/lost-item/report                       │ No GET /api/lost-item listing or admin browse page                                                       │
├──────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ POST /api/alert/new-alert                        │ No GET + no inbox UI                                                                                     │
├──────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ GET /api/incident/open-incidents + POST /report  │ No status transitions (OPEN → INVESTIGATING → RESOLVED), no admin incident board, no comments/assignment │
├──────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ POST /api/guard/assign-post                      │ No GET /patrol roster view, no conflict check (same guard double-booked), no calendar view               │
├──────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ POST /api/visitor/new-visitor + GET /api/visitor │ No check-out marking, no date filtering, no pagination                                                   │
├──────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Email exists on User                             │ No verification, no password reset / forgot flow                                                         │
└──────────────────────────────────────────────────┴──────────────────────────────────────────────────────────────────────────────────────────────────────────┘

Picking the highest-value additions for a "secure campus" story: FoundItem browse + Lost and incident status workflow. Those three turn isolated forms into a usable operationsloop.

No pagination / filtering on any list

prisma.user.findMany(), visitor.findMany(), incident.findMany() — all unbounded. Add take/skip + at least ?q= search; the Dashboard directory will visibly degrade past a few hundred users.

---
Code-quality notes

- Frontend api.ts — catch { return {ok:false, status:0}} swallows the real network error. res.json().catch(()=> ({})) hides malformed responses. credentials is not set explicitly (relies on same-origin default). Consider credentials: 'include' for clarity.
- lib/utils/jwt.ts:4-5 — atob(config.get(...)) runs at import time. Use Buffer.from(v, 'base64').toString('utf8') in Node (more explicit than the browser atob polyfill). Guard against empty/malformed keys with a clearer throw.
- types.d.ts:2 — user?: any. Type it as Omit<User, 'password'> and import the Prisma type so req.user.role is checked.
- tsconfig.json:14 — "noImplicitAny": false undermines "strict": true. Turn it on and fix the ~5 resulting errors (mostly req.user and config.get).
- index.ts:32 — app.get('*', ...) after errorHandler will never run as written; express.static + wildcard should be registered before the error handler. Also Express 5 already handles async rejections — express-async-handler is unnecessary now (not harmful, just noise).
- vite.config.ts:18 — proxy target http://localhost:3000 is hard-coded; read it from PORT/VITE_API_URL so the client works when the server port changes.
- .gitignore — dist/ and client/dist/ aren't listed consistently; tsbuildinfo files are committed (client/tsconfig.tsbuildinfo). Ignore *.tsbuildinfo, dist/, .vite/.
- No tests, no lint in CI — zero test files in the repo. The client has eslint configured but root has none; there is no prettier, no husky, no GitHub Actions. For a showcase aimed at employers, adding even a narrow slice — route-level integration tests for auth + protect — pays disproportionately.

---
What I'd do next, in priority order

1. Validation layer — add zod schemas + a validate(schema) middleware; enforce email, password length/complexity, date sanity, and string length caps. Mirror the key rules on the client with zod +
react-hook-form.
2. Close the authz gaps — add requireAdmin to alert and guard/assign-post routes; reconcile AuthContext with a server check on mount.
3. Finish or cut FoundItem — ship GET/POST /api/found-item + a browse page, or delete the model and update the Lost copy.
4. Give alerts and incidents a consumer — GET /api/alert/inbox filtered by role + inbox tatus + admin incident board.
5. Harden index.ts — helmet, cors (allowlist), rateLimit on /api/auth/*, request size caps, proper 404 + health check, move static/wildcard before the error handler, remove express-async-handler.
6. Pagination + search on every list endpoint; add minimal indexes for User.role, Incident.status, Visitor.createdAt.
7. Types & DX — noImplicitAny: true, typed config + req.user, ignore build artifacts, add a test script + one integration test file, add a one-line CI workflow.
8. Nice-to-haves — password reset via email, real file upload for lost items (S3 or local multer), WebSocket/polling for alerts, patrol roster view with overlap detection.

---
Bad feature?

Nothing is bad in the sense of harming the product — the closest is Visitor accepting ar with no check-out action, which makes the "log" more of a booking form. If you keep it,add a real check-out endpoint so the table reflects actual presence.

Bottom line

The modernization branch is a strong showcase: coherent architecture, tasteful UI, and a clear role model. Its weaknesses are the usual showcase ones — under-validated inputs, missing hardening, and a few features that create data but never read it back. A single focused pass on validation + authz + finishing one of the orphaned features (FoundItem or alert inbox) would make this portfolio-ready without changing its scope.

Want me to sketch the zod validation middleware + the route patches, or draft the FoundItem endpoints?