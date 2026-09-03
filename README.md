# ACC Member Manager v35

## New workflow
- Projects can be sorted by creation date, newest or oldest.
- Select exactly one existing member.
- Switch project scope to **Projects member is not in**.
- Select multiple projects.
- Click **Add selected member to selected projects**.
- The existing member email, company, and selected role values are sent to the APS project-user import endpoint.
- Existing members are excluded from the target list to prevent duplicate project membership.

The original management actions and exportable report remain available.

## Run
```bat
rmdir /s /q .next
npm install
npm run build
npm run dev
```
Open http://localhost:4040.
