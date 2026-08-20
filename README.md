# ACC Member Manager v34, Fast Progressive Loading

## Performance changes
- Projects, companies, and member directory start loading together.
- Projects appear as soon as the project request finishes.
- The browser restores the last successful member directory immediately from local storage.
- Server member scan uses concurrency 2 instead of sequential scanning.
- Removed the fixed per-project delay.
- 429 responses use exponential backoff and preserve partial results.
- Server directory result is cached for 30 minutes.
- Hub selection uses cached directory by default. Use **Refresh directory** only when fresh APS data is required.
- Loading states are shown separately for projects, companies, and members.

## Local run
```bat
rmdir /s /q .next
npm install
npm run dev
```
Open `http://localhost:4040`.

## Vercel
Set `APS_CALLBACK_URL` to the stable production domain, for example:
`https://member-management-fhbf.vercel.app/api/auth/callback`
