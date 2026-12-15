# michel-golfier

Michel Golfier's personal website, available at [michelgolfier.fr](https://www.michelgolfier.fr).

## 📋 Description

This site features Michel Golfier's biography, works, and provides a way to contact him.

## 🚀 Installation

```bash
pnpm install
```

## 💻 Getting Started

```bash
pnpm dev
```

The site will be available at [http://localhost:3000](http://localhost:3000).

## 🛡️ Contact Form Verification

The contact form is protected by [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/). Without these two variables, no message can be sent.

| Variable | Read by |
| --- | --- |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | The browser. Inlined at build time: set it before building, and rebuild after changing it. |
| `TURNSTILE_SECRET_KEY` | The `/api/contact` route, at runtime. Keep it secret. |

For local development, put Cloudflare's always-passing test keys in `.env.local`:

```bash
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
```

## 📦 Production Build

```bash
pnpm build
pnpm start
```
