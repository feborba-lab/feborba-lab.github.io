# Fernando Borba · AI Solutions Engineer

Portfolio where every section is a working system: an AI agent operating a CRM through MCP, skills that hold the model to rules, integrations with ERPs, retrieval with cited sources, a prompt injection lab and an evaluation panel that measures all of it.

Live at **https://feborba-lab.github.io/** (English; `?lang=pt` for Portuguese).

## How it is built

- **TypeScript (strict) + Vite**, no UI framework. The English page is prerendered at build time, so it works without JavaScript; the client only re-renders on language change.
- **Blueprint drawing as data** (`src/blueprint/model.ts`): boxes and orthogonal routes, with tests that the geometry stays legal (nothing overlaps, no route cuts through a box it does not connect).
- **i18n typed against English** (`src/content/i18n.ts`): a missing Portuguese key fails the type check.
- **Tests**: Vitest for logic, Playwright for the page on desktop and mobile (no console errors, language switch, no-JS render, reduced motion).
- **CI/CD**: GitHub Actions runs type check, tests, build and end-to-end tests on every push and PR, then deploys `main` to GitHub Pages.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build && npm run e2e
```

## Roadmap

1. Foundation: blueprint visual, hero, sheet index, experience, contact, CI/CD ✓
2. CRM and integrations map; agent operating a CRM through MCP with Ploomes, HubSpot, Salesforce and RD Station adapters ✓
3. Skills as guardrails, prompt injection lab, evaluation and cost panel ✓
4. Multi-agent team, retrieval with citations, discovery validator
5. Live mode through a rate-limited Cloudflare Worker
6. How this site was built

All data in the demos is fictional.

## Bora (app de treino e dieta)

Em `bora/` mora o **Bora**, um app pessoal e independente do portfólio: PWA que funciona offline, sem login e sem servidor. Publicado em **https://feborba-lab.github.io/bora/**. Regras e decisões em `CLAUDE.md`.
