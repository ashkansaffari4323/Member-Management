# ACC Member Manager v33, Vercel Type Fix, Modern Filters, Port 4040

Fixes the Vercel TypeScript build error in `app/api/project-members/action/route.ts` by making selected project/user arrays explicitly `string[]`.

Also keeps the v32 UI changes:

- modern UI
- visible-field-only member search
- visible-field-only project search
- Show archived projects checkbox
- Only members with no company checkbox
- no Project API Status or diagnostics routes
- exportable action report
- sign out button
- port 4040 for local dev

Run locally:

```bat
rmdir /s /q .next
rmdir /s /q node_modules
del package-lock.json
npm install
npm run build
npm run dev
```
