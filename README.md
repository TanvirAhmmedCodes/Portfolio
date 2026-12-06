# MD Tanvir Ahmmed — Personal Engineering Portfolio

Personal portfolio website of **MD Tanvir Ahmmed** (`TANVIR`), Computer Science & Engineering student at Bangladesh University of Business & Technology (BUBT).

## Architecture & Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS v4 with Dark / Light theme tokens
- **Motion & Graphics:** `motion` (`motion/react`), interactive HTML5 particle canvas, 3D tilt spotlight cards, and interactive architecture comparison slider
- **Live Telemetry:** Server-proxied GitHub REST v3 integration (`/api/github`)
- **Owner CMS:** Authenticated Owner Control Center (`/owner-access`) with signed `HttpOnly` session cookies
- **Ambient Audio:** Web Audio API soundtrack engine (`/api/audio-stream`)

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set at least `OWNER_PASSWORD`, `OWNER_SESSION_SECRET`, and optionally `GITHUB_TOKEN` (recommended to avoid GitHub's 60 req/hr anonymous rate limit) and `RESEND_API_KEY`.

3. Start the development server:

```bash
npm run dev
```

4. Run quality checks and production build:

```bash
npm run typecheck
npm run lint
npm run build
```

## License

© 2026 MD Tanvir Ahmmed. All rights reserved.
