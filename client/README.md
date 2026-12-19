# SwipTroy story client

Browse short slide stories by topic, post three to six slides, like and bookmark stories, or send a link to a particular story. Bookmarks belong to your signed-in account. Anyone with the link can read a public story.

## Run locally

Use Node.js 24. From the [repository root](../README.md), configure the database and start the API on port 8000 with development cookies. Then run the following commands here.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, normally `http://localhost:3000`. Both development and preview forward `/api` to `http://127.0.0.1:8000`. Set `API_TARGET` in the shell before starting Vite if your local server uses a different port. Keep database and signing credentials on the server.

## Verify and host

```sh
npm run lint
npm test
npm run build
npm run preview
```

Component tests simulate the API and clipboard. To check the full flow, register a test account, post a story with three complete slides, bookmark it and open the copied link in a new tab. Reload and check the bookmark. Sign out and confirm that bookmarks are no longer visible.

When hosting `dist/`, forward `/api/*` to the API on the same origin before falling back to `index.html` for client routes such as `/story/:id` and `/bookmark`. Use HTTPS for session cookies and clipboard access. External fonts, profile images and user-provided image URLs may contact third-party hosts.
