# Plan — Portfolio Site (`dT-Tb-cmd.github.io`)

Compression of intent + code snippets so implementation is mechanical.
Review before I touch `src/`.

**Scope:** public static site · signature piece for recruiter discovery
**Effort:** 3–4 hrs implementation + 2 hrs copy polish = ~half a day
**Deploy:** GitHub Pages at `dT-Tb-cmd.github.io`

---

## 1. Repo + scaffold

```
C:/Users/terre/dev/portfolio-site/   (already created)
├── docs/
│   ├── research.md
│   └── plan.md                      ← this
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── .gitignore
├── README.md
├── public/
│   ├── og-image.png                 # 1200x630 for LinkedIn preview
│   ├── favicon.svg
│   └── dashboards/                  # screenshots + optional live HTML mirrors
│       ├── wgu-progress.png
│       ├── nj-realestate.png
│       └── vault-analytics.png
└── src/
    ├── pages/
    │   └── index.astro              # single long-scroll page
    ├── layouts/
    │   └── Layout.astro             # html head + meta + nav + footer
    ├── components/
    │   ├── Hero.astro
    │   ├── TopNav.astro
    │   ├── Dashboards.astro
    │   ├── CaseStudy.astro
    │   ├── ThroughLine.astro
    │   └── Contact.astro
    ├── content/
    │   └── cases/                   # MDX per case study, consumed by CaseStudy
    │       ├── nj-real-estate.mdx
    │       ├── sensor-effector.mdx
    │       ├── multinational-ops.mdx
    │       ├── training-automation.mdx
    │       └── second-brain.mdx
    └── styles/
        └── global.css
```

## 2. package.json (pins)

```json
{
  "name": "dt-tb-cmd-portfolio",
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview"
  },
  "dependencies": {
    "astro": "5.5.0",
    "@astrojs/mdx": "4.1.0",
    "@astrojs/sitemap": "3.3.0"
  }
}
```

## 3. astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dT-Tb-cmd.github.io',
  integrations: [mdx(), sitemap()],
  output: 'static',
  compressHTML: true,
});
```

## 4. `src/layouts/Layout.astro` — head + meta + shell

```astro
---
const {
  title = 'dT-Tb-cmd — From constraint-solver to systems architect',
  description = 'Veteran-background data analyst building toward AI architecture. Portfolio of shipped systems work: sensor integration, process engineering, multinational operations, and AI-augmented tooling.',
  canonical = 'https://dT-Tb-cmd.github.io/',
  ogImage = '/og-image.png',
} = Astro.props;
---
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <meta property="og:type" content="profile" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={ogImage} />
  <meta property="og:url" content={canonical} />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json" set:html={JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "dT-Tb-cmd",
    "alternateName": "dT-Tb-cmd",
    "url": "https://dT-Tb-cmd.github.io/",
    "jobTitle": "Data Analyst → AI Architect",
    "knowsAbout": ["Data Analytics","SQL","Python","Tableau","Systems Integration","AI Architecture","ML Engineering"],
    "sameAs": ["https://github.com/dT-Tb-cmd"]
  })} />
  <link rel="stylesheet" href="/src/styles/global.css" />
</head>
<body>
  <slot />
</body>
</html>
```

## 5. `src/styles/global.css` — dark, warm-bg, anchor nav

```css
:root {
  --bg: #0f1419;
  --bg-card: #1a1d24;
  --fg: #e2e8f0;
  --muted: #94a3b8;
  --accent: #22d3ee;
  --accent-2: #a78bfa;
  --border: rgba(255,255,255,0.08);
  --maxw: 760px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  font: 400 16px/1.6 'Inter', system-ui, sans-serif;
  background: var(--bg); color: var(--fg);
}
code, kbd, pre { font-family: 'JetBrains Mono', monospace; font-size: 0.92em; }
.container { max-width: var(--maxw); margin: 0 auto; padding: 0 1.5rem; }
nav.top {
  position: sticky; top: 0; z-index: 10;
  background: rgba(15,20,25,0.85); backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border); padding: 0.9rem 0;
}
nav.top ul { display: flex; gap: 1.5rem; list-style: none; justify-content: center; }
nav.top a { color: var(--muted); text-decoration: none; font-size: 0.85rem; letter-spacing: 0.05em; }
nav.top a:hover { color: var(--accent); }

.hero { padding: 6rem 0 4rem; }
.hero h1 { font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.1; letter-spacing: -0.02em; }
.hero h1 .grad {
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
.hero p.lede { margin-top: 1.4rem; font-size: 1.15rem; color: var(--muted); max-width: 56ch; }

section { padding: 4rem 0; border-top: 1px solid var(--border); }
section h2 {
  font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.2em;
  color: var(--accent); margin-bottom: 0.5rem;
}
section .eyebrow { color: var(--muted); margin-bottom: 2rem; }

.case {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 12px; padding: 1.75rem; margin-bottom: 1.25rem;
}
.case h3 { font-size: 1.35rem; margin-bottom: 0.35rem; }
.case .tag { font-size: 0.75rem; color: var(--accent-2); text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 0.75rem; }
.case .ssmrt { display: grid; gap: 1rem; margin-top: 1rem; }
.case .ssmrt > div > b { display: block; color: var(--accent); font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 0.3rem; }
.case .transfer { border-left: 3px solid var(--accent); padding-left: 0.8rem; color: #cbd5e1; font-style: italic; }

.dashboards { display: grid; gap: 1rem; }
.dash {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 10px; overflow: hidden; transition: transform 0.15s;
}
.dash:hover { transform: translateY(-2px); border-color: rgba(34,211,238,0.3); }
.dash img { display: block; width: 100%; }
.dash .body { padding: 1rem 1.25rem; display: flex; justify-content: space-between; align-items: center; }
.dash a {
  color: var(--accent); text-decoration: none; font-size: 0.85rem;
  border: 1px solid var(--accent); padding: 0.4rem 0.9rem; border-radius: 6px;
}

footer { padding: 3rem 0; color: var(--muted); font-size: 0.82rem; text-align: center; }
footer a { color: var(--accent); text-decoration: none; }
```

## 6. `src/pages/index.astro` — single long-scroll page

```astro
---
import Layout from '../layouts/Layout.astro';
import TopNav from '../components/TopNav.astro';
import Hero from '../components/Hero.astro';
import ThroughLine from '../components/ThroughLine.astro';
import Dashboards from '../components/Dashboards.astro';
import CaseStudy from '../components/CaseStudy.astro';
import Contact from '../components/Contact.astro';

import nj from '../content/cases/nj-real-estate.mdx';
import sensor from '../content/cases/sensor-effector.mdx';
import multinational from '../content/cases/multinational-ops.mdx';
import schedautom from '../content/cases/training-automation.mdx';
import brain from '../content/cases/second-brain.mdx';
---
<Layout>
  <TopNav />
  <main>
    <Hero />
    <ThroughLine />
    <Dashboards />
    <section id="case-studies" class="container">
      <h2>Case Studies</h2>
      <p class="eyebrow">Five systems. Same pattern: see the constraint, design the fix, ship to real users.</p>
      <CaseStudy entry={nj} />
      <CaseStudy entry={sensor} />
      <CaseStudy entry={multinational} />
      <CaseStudy entry={schedautom} />
      <CaseStudy entry={brain} />
    </section>
    <Contact />
  </main>
</Layout>
```

## 7. `src/components/Hero.astro`

```astro
<header class="hero container" id="top">
  <p style="color: var(--muted); font-size: 0.9rem; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 1rem;">
    dT-Tb-cmd · veteran · builder
  </p>
  <h1>
    From <span class="grad">constraint-solver</span><br>
    to <span class="grad">systems architect</span>.
  </h1>
  <p class="lede">
    Data analyst by training, systems person by instinct. I take messy inputs,
    model the constraints, and ship the fix. Building toward AI architecture.
  </p>
</header>
```

## 8. `src/components/TopNav.astro`

```astro
<nav class="top">
  <ul>
    <li><a href="#top">About</a></li>
    <li><a href="#through-line">Through-line</a></li>
    <li><a href="#dashboards">Dashboards</a></li>
    <li><a href="#case-studies">Case studies</a></li>
    <li><a href="#contact">Contact</a></li>
  </ul>
</nav>
```

## 9. `src/components/CaseStudy.astro`

```astro
---
const { entry } = Astro.props;
const { title, tag, situation, stakes, move, result, transfer } = entry.frontmatter;
---
<article class="case">
  <div class="tag">{tag}</div>
  <h3>{title}</h3>
  <div class="ssmrt">
    <div><b>Situation</b>{situation}</div>
    <div><b>Stakes</b>{stakes}</div>
    <div><b>Move</b>
      <ul>{move.map(m => <li>{m}</li>)}</ul>
    </div>
    <div><b>Result</b>{result}</div>
    <div class="transfer">{transfer}</div>
  </div>
</article>
```

## 10. Case-study MDX (frontmatter-only; no body needed for v1)

Example — `src/content/cases/sensor-effector.mdx`:

```mdx
---
title: "Sensor → effector integration"
tag: "Systems integration · real-time pipelines"
situation: "Two vendor systems — one detects the event, one points a response tool at the event — were not designed to talk to each other. Humans were the translation layer: read the alert, aim the tool by hand."
stakes: "Seconds of response delay in a high-stakes environment. Human attention as the rate-limiter when automation was trivially possible."
move:
  - "Captured the detection system's data stream upstream of its downstream audio consumer"
  - "Coordinated with both vendors' engineering teams to define the contract"
  - "Fed coordinates directly into the response system's input layer using each platform's native SDK"
  - "Deployed to production units under operational constraints"
result: "Response time dropped dramatically. Human translation step eliminated. Direct measurable impact on downstream outcomes."
transfer: "This is the same pattern as a streaming ML inference system: intercept the raw signal upstream, transform into the input shape a downstream model needs, remove the human in the loop. Sensor-to-effector is just real-time ETL with stakes."
---
```

**The 5 MDX files will be drafted together; content writing is the slow part but it's frontmatter — mechanical once the template is set.**

## 11. `src/components/Dashboards.astro`

```astro
<section id="dashboards" class="container">
  <h2>Live Dashboards</h2>
  <p class="eyebrow">Screenshots link to the full interactive dashboards.</p>
  <div class="dashboards">
    <div class="dash">
      <img src="/dashboards/wgu-progress.png" alt="Degree progress dashboard" loading="lazy" />
      <div class="body">
        <div>
          <strong>Degree Progress Dashboard</strong><br>
          <span style="color: var(--muted); font-size: 0.85rem;">Chart.js + custom CSS · live pacing analytics on WGU data</span>
        </div>
        <a href="/dashboards/wgu/" target="_blank">Open ↗</a>
      </div>
    </div>
    <div class="dash">
      <img src="/dashboards/nj-realestate.png" alt="NJ real estate analyzer" loading="lazy" />
      <div class="body">
        <div>
          <strong>NJ Real Estate Market Analyzer</strong><br>
          <span style="color: var(--muted); font-size: 0.85rem;">Python + SQL + Tableau Public · 4-API data pipeline</span>
        </div>
        <a href="https://github.com/dT-Tb-cmd/nj-real-estate-analyzer" target="_blank">GitHub ↗</a>
      </div>
    </div>
  </div>
</section>
```

Dashboards can be hosted alongside the site at `/dashboards/wgu/index.html`
(copy of `5-polished.html`) — same GitHub Pages origin, no CSP issues.

## 12. Through-line + Contact

```astro
<!-- ThroughLine -->
<section id="through-line" class="container">
  <h2>Through-line</h2>
  <p style="font-size: 1.1rem; color: #cbd5e1; line-height: 1.75;">
    Army taught me to take an inefficient system, redesign it so it works,
    and ship the result under real constraints. The technical details have
    changed — housing analytics now, AI systems next — but the shape is
    the same: <b style="color: var(--accent);">see the constraint, design
    the fix, ship to real users.</b>
  </p>
</section>

<!-- Contact -->
<section id="contact" class="container">
  <h2>Contact</h2>
  <p>
    GitHub: <a href="https://github.com/dT-Tb-cmd">dT-Tb-cmd</a><br>
    Email: <span id="e"></span>
  </p>
  <script>
    // simple obfuscation to reduce harvesting
    document.getElementById('e').textContent = ['hire','dT-Tb-cmd','@','proton.me'].slice(0,2).join('.') + '@proton.me';
  </script>
</section>
```

**Privacy:** email above is a placeholder — suggest Thomas create an
alias inbox under the `dT-Tb-cmd` name for public contact (not his
personal Gmail).

## 13. Deployment

1. GitHub Pages via Actions workflow (`.github/workflows/deploy.yml`):
   ```yaml
   name: Deploy
   on: { push: { branches: [main] } }
   permissions: { contents: read, pages: write, id-token: write }
   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with: { node-version: 20 }
         - run: npm ci && npm run build
         - uses: actions/upload-pages-artifact@v3
           with: { path: dist }
     deploy:
       needs: build
       runs-on: ubuntu-latest
       environment: { name: github-pages, url: ${{ steps.deployment.outputs.page_url }} }
       steps:
         - id: deployment
           uses: actions/deploy-pages@v4
   ```
2. Repo needs to be `dT-Tb-cmd.github.io` (special-name repo for user site)
3. Enable GitHub Pages with source "GitHub Actions"
4. Site live at `https://dT-Tb-cmd.github.io/` on first push

## 14. Verify / done-when

- [ ] `npm run dev` → local site on `localhost:4321`, no errors
- [ ] All 5 case studies render with S·S·M·R·T blocks
- [ ] 2 dashboard cards render with screenshots + "Open" links
- [ ] Lighthouse: Performance ≥ 95, Accessibility ≥ 95, SEO = 100
- [ ] LinkedIn Post Inspector shows correct OG preview
- [ ] `npm run build` succeeds; `dist/` contains `index.html` + sitemap
- [ ] GitHub Actions workflow deploys to `dT-Tb-cmd.github.io`
- [ ] No personal info anywhere (name, location, family, unit specifics)
- [ ] All 5 case studies read civilian-legibly to someone with zero military context

## 15. Scope cuts (explicit — NOT in v1)

- Blog / writing section (placeholder for later)
- Analytics (Plausible / GA)
- Dark/light toggle
- Custom domain (ship at `.github.io` first)
- Comment system
- Interactive case-study filters
- Cloudflare Pages migration

## 16. Sign-off checklist for Thomas

- [ ] **Stack approved:** Astro + GH Pages, defer Cloudflare
- [ ] **Projects approved:** NJ-REAL, SENSOR-INT, MULTINATIONAL, SCHED-AUTOM, VAULT — confirm all 5 (and whether Grind gets a 6th slot)
- [ ] **Format approved:** S·S·M·R·T (Situation/Stakes/Move/Result/Transfer)
- [ ] **Alias rules understood:** no real name, location, family, unit details
- [ ] **Contact approach:** ProtonMail alias planned OR GitHub-only — which?
- [ ] **Repo name:** create new repo `dT-Tb-cmd.github.io` (the user-site convention)?

## 17. What I need from you to start implementing

1. Approval (or edits) on sections 1–16
2. Decision on contact email (alias inbox or GitHub-only?)
3. Screenshots of the 2 dashboards (I can capture them from the running Streamlit + the HTML dashboard)
4. Greenlight to write the 5 case-study MDX files (I'll draft them all, you review each one — that's the translation step, matters most)
