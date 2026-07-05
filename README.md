# Thea — Agentic Newsletter Generator (Public Demo)

A safe, public-facing demo of the newsletter automation pipeline: given a topic, it
researches it live (Tavily), drafts a branded newsletter (Claude), and renders a
preview in the browser — **no real email is ever sent** from this app. This keeps it
safe to make public, unlike the full local pipeline which sends from your personal
Gmail account.

## What's different from the full local project
| | Full local project | This public demo |
|---|---|---|
| Research | Tavily | Tavily (same) |
| Draft + charts | Claude Code, local files | Claude API call inside a server function |
| Rendering | HTML file on disk | Rendered directly in the browser |
| Sending | Real Gmail send via OAuth2 | **Removed entirely** — preview only |
| Secrets | credentials.json, token.json | None — just two API keys, server-side only |

## Local development

```bash
npm install
cp .env.example .env.local
# edit .env.local and paste in your real keys
npm run dev
```

Visit http://localhost:3000

## Deploying to Vercel

1. Push this folder to a new GitHub repository (public or private, your choice).
2. Go to https://vercel.com, sign in, click **Add New → Project**, and import that repo.
3. Vercel will auto-detect it as a Next.js app — no build settings need changing.
4. Before deploying, add your environment variables:
   - Go to **Project Settings → Environment Variables**
   - Add `TAVILY_API_KEY` with your Tavily key
   - Add `ANTHROPIC_API_KEY` with your Anthropic API key
   - Apply to all environments (Production, Preview, Development)
5. Click **Deploy**.
6. Once deployed, Vercel gives you a live URL (e.g. `thea-newsletter-demo.vercel.app`) —
   this is safe to link from your CV/portfolio, since visitors can only generate
   previews, never send real email.

## Cost note

Every "Generate newsletter" click uses:
- 1 Tavily search credit (you get 1,000 free/month)
- 1 Claude API call (billed per Anthropic's API pricing — a few cents at most per generation)

If you're linking this publicly, keep an eye on usage if it gets shared widely, since
anyone with the link can trigger a generation.
