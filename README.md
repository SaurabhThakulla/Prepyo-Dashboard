# Prepyo web app

Prepyo helps people get ready for the exams that stand between them and a
place abroad: IELTS, PTE Academic, JLPT, EPS-TOPIK, TCF and TEF Canada, and a
few more. It started with students in Nepal in mind and still does.

This repository is the web app, built with React and Vite. The API lives in
its own repository, [Prepyo-Backend](https://github.com/SaurabhThakulla/Prepyo-Backend).
You will want both running to do anything useful.

## How the pieces fit

The web app is just a static build. It has no database and no server of its
own. Every request to `/api/v1/*` goes to the Go API, and the API is the only
thing that marks an answer.

The one rule worth knowing: the app and the API have to share an origin.
Sign-in uses an `HttpOnly` session cookie, and the browser only sends it back
when both live at the same address. That happens differently in each place:

- **On your machine**, `npm run dev` serves the app on port 3000 and passes
  `/api/v1/*` through to the API on port 8080 (see `vite.config.ts`).
- **In production**, the Go server serves this build and the API together.
  The root `Dockerfile` builds both into one image and points the backend at
  the build with `WEB_DIST_DIR`. Nothing in between needs configuring.

## Getting started

You need Node 22 and the backend running on `http://localhost:8080`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000.

Two settings in `.env.local` matter:

- `BACKEND_URL` tells the dev server where the API is. It defaults to
  `http://localhost:8080`, so you can usually leave it alone.
- `VITE_GOOGLE_CLIENT_ID` turns on Google sign-in. Use the same client ID the
  backend has as `GOOGLE_CLIENT_ID`, and make sure `http://localhost:3000` is
  listed as an allowed origin for it in Google Cloud Console.

## Checking your work

```bash
npm run typecheck   # TypeScript, no output files
npm test            # the Vitest suite
npm run build       # type-checks, then writes dist/
npm run preview     # serves dist/ so you can try the real build
```

Please run the first two before you open a pull request.

## Where things are

```text
prepyo/
├── index.html          the page shell: title, fonts, #root
├── vite.config.ts      dev server and the /api/v1 proxy
├── public/             files served as they are
└── src/
    ├── main.tsx        starts the app: router and providers
    ├── App.tsx         every route the app knows about
    ├── pages/          one component per route
    ├── components/     shared UI and the design system
    ├── institution/    screens for consultancies and their students
    ├── cds/            CDS and NCC exam prep
    ├── context/        session, notifications and theme
    ├── data/           syllabus topics and learning content
    ├── lib/api.ts      the only file that talks to the backend
    └── globals.css     Tailwind layers and design tokens
```

If you are looking for how something works, `src/App.tsx` is a good place to
start: find the route, then follow it into `pages/`.

For the longer story of how the app is put together, see `ARCHITECTURE.md`.
