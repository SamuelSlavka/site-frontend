# site frontend

Web app for [samsla.org](https://samsla.org): a markdown wiki and a smart-home dashboard. Talks to [site-backend](https://github.com/SamuelSlavka/site-backend) and signs in through Keycloak.

Angular 22 · NGXS · Tailwind · spartan/ui · keycloak-js

## Running locally

The simplest way is `./dev.sh` in the [site](https://github.com/SamuelSlavka/site) repo, which starts Keycloak, the database, the backend and this app together.

To run only the frontend (with the backend on port 8090 and Keycloak on 8080 already running):

    $ npm install
    $ npm start

The app runs at http://localhost:4200. `npm start` uses `proxy.conf.json` to forward `/api` to the backend, so local requests are same-origin and CORS does not apply. With the `site` dev realm, sign in as `dev` / `dev`.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Dev server with API proxy |
| `npm run build:prod` | Production build into `dist/site-frontend/browser` |
| `npm test` | Unit tests |
| `npm run lint` | ESLint; `npm run lint:html` for templates |

## Environments

| File | Used by | API | Keycloak |
| --- | --- | --- | --- |
| `src/environments/environment.development.ts` | `npm start` | `/api/v1/` (proxied) | http://localhost:8080 |
| `src/environments/environment.production.ts` | `npm run build:prod` | https://api.samsla.org/api/v1/ | https://keycloak.samsla.org |

## Deployment

Pushing to `main` deploys to production. The GitHub Actions workflow runs the production build, copies it to the server, and restarts the nginx container from the `site` repo, which serves the files.
