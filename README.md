# StoryTeller

A React story reader and editor with an Express API and MongoDB. Post a story, browse by category, bookmark favorites and copy public links. This repository runs both halves on one origin.

## Run the app

Use Node.js 24 and a separate MongoDB development database. Copy `.env.example` to `.env` in the root, set `MONGO_DB_URI` and generate a private `JWT_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep it local. Use `NODE_ENV=development` on localhost.

```sh
npm ci
npm --prefix client ci
npm run lint
npm test
npm run build
npm start
```

Open `http://localhost:8000` after the database connects. Express serves Vite's `client/dist` directory. The home page, `/bookmark` and `/story/:id` support direct navigation and reload. Unknown API paths return JSON errors. Check server startup at `/check`.

For development, run `npm run dev` and `npm --prefix client run dev` in separate terminals. Open the address printed by Vite. Its proxy forwards API calls to port 8000 by default. See [client setup](client/README.md) for the manual checks.

Tests run the API and UI suites in sequence. The API suite uses loopback HTTP and simulated database methods. The UI suite simulates network calls and clipboard access. Use a dedicated development database to check persistence across restarts.

## Hosting

Run the built app as a Node.js service with HTTPS, `NODE_ENV=production`, a private signing secret and the database URL set on the host. Serve the client and API at the same origin. The existing Vercel configuration describes an older deployment and does not route these API requests to a running Node.js service. Use the Node.js setup above until the hosting configuration is replaced and verified.

## Working with stories

- Use a single browser origin. Forward `/api` to the server and preserve cookies. Cross-site clients cannot use the strict session cookie.
- Register or sign in at `POST /api/auth/register` or `POST /api/auth/login` with a JSON body containing `username` and `password`. Read the current profile at `GET /api/auth/load`. Use `POST /api/auth/logout` to clear the cookie.
- Read `GET /api/story/getAll?category=food&page=1`. Each page increases the visible count by four up to 100. The default category groups the results by topic.
- Send a `slides` array to `POST /api/story/create` or `PUT /api/story/update/:id`. Each story needs three to six slides with a heading, description, imageUrl and category. Choose `food`, `health and fitness`, `travel`, `movie` or `education`. Only the author can edit.
- Use `PUT /api/story/like/:id`, `PUT /api/story/bookmark/:id` and `GET /api/story/mybookmark` with the session cookie. Repeating a like or bookmark keeps a single entry. If a write stops midway, repeat the request to finish both records.
- Public stories show the number of likes and omit account lists. Clients should read reaction flags from their own profile. Old `userId` and `addedBy` inputs cannot select a different account for writes.
