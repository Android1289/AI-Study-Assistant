# Study Desk — frontend

A single static page (`index.html`, no build step, no dependencies) that talks to the
`ai-study-assistant` NestJS API: study plans, concept teaching, quizzes, chat, email, and
reminders.

## Run it

Any static file server works. From this `frontend/` folder:

```bash
npx serve .
# or
python3 -m http.server 5500
```

Then open the printed URL (e.g. `http://localhost:5500`). You can also just double-click
`index.html` to open it directly in a browser.

## Point it at your backend

At the top right of the page there's an **API base URL** field, defaulting to
`http://localhost:3000` (the backend's default port). Change it if your backend runs
elsewhere. The dot next to it turns green when `GET /health` succeeds.

The backend already calls `app.enableCors()`, so it accepts requests from a page served on a
different port without extra configuration.
