# Rendering decisions

Asjad Saleh, FA23-BCS-020. Variant 0: A = lab equipment, B = loan.

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`dynamic = 'force-static'`) | Only fixed text and links, no data and no user. Built once at build time and served from the CDN. |
| `/resources` | **SSR**, dynamic, not cached (`dynamic = 'force-dynamic'`, `cache: 'no-store'`) | Depends on `?q` and `?page`, and the units left change with every loan. A cached list would show stock that is already gone, so it is rendered for each request. |
| `/resources/[id]` | **ISR**, `revalidate = 60` + `generateStaticParams` | One page per item, read much more than it changes. Pre-built at build time and refreshed in the background at most every 60 s, so it is fast and at most a minute old. The loan form checks the live count anyway, so a slightly old number here is safe. Unknown id calls `notFound()` and shows the custom 404. |
| `/dashboard` | **Client Component** (TanStack Query) inside a per-request server shell | Private to the logged-in student and changes while the page is open. TanStack Query gives loading / error states, refetching, and the optimistic update when a loan is created. The server shell only checks the session and passes the equipment list to the form. |
| `/staff` | **SSR**, dynamic | Staff only, private data that must be current. Rendered per request after checking the role on the server again. |
| `/login` | Static page with a Client Component form | The form needs the browser (`signIn` from NextAuth). |
| Shared layout (nav, footer) | Server Component | Same on every page. Only the small login/logout corner (`AuthStatus`) is a Client Component, so the layout does not make every page dynamic. |
