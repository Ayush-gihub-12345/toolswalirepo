# QubitTools

Free PDF, image, text, share and network tools that run in the browser. Served at https://qubittools.bookqubit.com.

This app runs on its **own Cloudflare account**, separate from BookQubit.

| Branch            | Worker            | Address                                          |
|-------------------|-------------------|--------------------------------------------------|
| `main`            | `qubittools-prod` | https://qubittools-prod.toolsqubit.workers.dev   |
| `dev`             | `qubittools-dev`  | https://qubittools-dev.toolsqubit.workers.dev    |

## How qubittools.bookqubit.com reaches it

`bookqubit.com` is a zone on BookQubit's Cloudflare account, so BookQubit's Worker forwards every request for
`qubittools.bookqubit.com` to `qubittools-prod` (BookQubit repo: `src/lib/qubittools-forward.js`). It passes the visitor's IP and
network with a shared key, secret `QT_PROXY_KEY`, which must be the same on `bookqubit-prod` and `qubittools-prod`.

## Automatic deploys

Cloudflare Workers Builds is connected to this repo on the QubitTools account. A push to a branch deploys its Worker:

| Worker            | Branch | Build command                              | Deploy command                  |
|-------------------|--------|--------------------------------------------|---------------------------------|
| `qubittools-prod` | `main` | `npm run build:cf`                         | `npx wrangler deploy`           |
| `qubittools-dev`  | `dev`  | `NEXT_PUBLIC_APP_ENV=dev npm run build:cf` | `npx wrangler deploy --env dev` |

Preview builds are off, so a push to `dev` builds only the dev Worker.

Work on `dev`, check it on the dev address, then merge `dev` into `main` to release.

## Run locally

    npm install
    npm run dev        # http://localhost:3100
    npm test

## Deploy

Sign in to the QubitTools Cloudflare account with Wrangler. The prod build also bakes in `NEXT_PUBLIC_APP_ENV`, so dev and
prod are built separately:

    npx opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion
    OPEN_NEXT_DEPLOY=true npx wrangler deploy                 # prod

    NEXT_PUBLIC_APP_ENV=dev npx opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion
    OPEN_NEXT_DEPLOY=true npx wrangler deploy --env dev       # dev

`OPEN_NEXT_DEPLOY=true` makes Wrangler upload directly. `opennextjs-cloudflare deploy` starts a local Workers runtime that does
not run on every Windows machine.

The panchang, horoscope and other Astro tools are a site of their own, AstroQubit (repo `astrowalirepo`). Their old
addresses move there (`src/lib/qubit-tools-astro-moved.js`), so AstroQubit must be live before this is released.

## Layout

- `src/app/[lang]/qubittools/`: the hub, one page per tool, about. `/` shows the hub (`src/middleware.js`).
- `src/components_qubittools/`: the tools themselves (client side), one folder per section of the site:
  `tools/`, `canvas/`, and `shared/` for the machinery more than one section leans on (the kit screens,
  the calculator engine, the loader, the MoreTool framework, the quiz screens). `ToolRunner.jsx` names them all.
- `src/lib/qubit/`: tool logic, tested in `tests/`.
- `src/app/api/qubit/`: the few server routes (IP, DNS, ping, TURN, share rooms in D1).
- `public/vendor/qubit/`: pdf-lib, pdf.js, jsQR and qrcode, loaded on demand.
