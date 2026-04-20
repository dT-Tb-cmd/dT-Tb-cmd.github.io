# Research — Portfolio Site (`dT-Tb-cmd.github.io`)

Two parallel surveys compressed to decisions.
**Audience:** recruiters hiring data-analyst → AI-engineer → AI-architect
in 2026, typically scanning under 90 seconds.
**Signature piece constraint:** this is the one artifact everything else
points to. Over-invest in content and narrative, under-invest in novel
engineering.

---

## 1. What to feature (5–6 projects, not 22)

Picked from the 22-entry `portfolio[]` array in the dashboard. Ranked by
readiness to ship a civilian-legible case study today:

| # | Project | Hook (civilian-legible — no military jargon) |
|---|---|---|
| 1 | **NJ Real Estate Market Analyzer** | End-to-end housing analytics: sourced 4 APIs, unified in SQLite, Tableau dashboard to drive a real life decision |
| 2 | **Boomerang + CROW sensor→effector integration** (Army) | Vendor-level systems integration: intercepted a sensor data stream upstream of its downstream consumer, rewired it to a different system's input — cut response time dramatically |
| 3 | **Multinational training + UXO clearance** (Army, linked pair) | Designed a cross-doctrine training curriculum, commanded live execution of the trained team on a hazardous mission, recovered 200+ UXO — end-to-end capability pipeline |
| 4 | **Training Scheduling Automation** (Army) | Rules-engine scheduling system with doctrine modeling, resource-forecasting across 3 booking systems, auto-generated approval docs — freed 100+ staff-hours per cycle |
| 5 | **Second Brain — AI-integrated vault** (active) | Personal knowledge system: Obsidian + Claude-Code agents + voice + automation; demonstrates systems thinking applied to AI-augmented productivity |
| 6 *(optional)* | **The Grind** (active) | Multi-agent product architecture: designed quest-chain generation loop, coordinated 4 specialized build agents |

**Cut from the hero:** BCI (in-flight, nothing to show), all `proposed-*`
(pipeline only), Panther/Motorpool (redundant with the 3 Army picks),
WGU Acceleration (private, can't show).

## 2. Narrative through-line

**"From constraint-solver to systems architect."**
The same pattern across all 6 projects: *see a broken process → understand
the real constraints → design the fix → ship to real users (or real
combat).* That's the civilian-legible translation of the wizard story.

## 3. Case-study format — **S·S·M·R·T**

Drop the generic "Problem / Approach / Outcome / Lessons" — too academic.

| | What goes here |
|---|---|
| **Situation** | 2 sentences, civilian-legible |
| **Stakes** | What broke if this failed (dollars / hours / lives) |
| **Move** | The technical/systems decision, 3–5 bullets |
| **Result** | One headline metric + one qualitative outcome |
| **Transfer** | "This is the same pattern as X in AI systems" — explicit bridge |

The **Transfer line is the unlock** — it's what converts military experience
into AI-architect legibility.

## 4. Stack pick (one line per layer)

| Dimension | Pick | Why |
|---|---|---|
| Framework | **Astro** | Zero-JS by default, MDX for case studies, clean static build, fast Lighthouse |
| Layout | **Long-scroll + sticky anchor nav** | Converts better than grids for narrative portfolios |
| Case studies | **S·S·M·R·T** format | Translates military experience to civilian-legible |
| Dashboard embeds | **Screenshot + "Open live" button** | Iframes break CSP, mobile, Streamlit WS handshake |
| Styling | **Dark warm-bg** (`#0f1419`) + Inter/JetBrains Mono | 2026 convention, matches existing dashboard aesthetic |
| Hosting v1 | **GitHub Pages** (`dT-Tb-cmd.github.io`) | Repo already exists, zero-click deploy, free HTTPS |
| Hosting upgrade path | Cloudflare Pages | Preview deploys + faster CDN if needed later |
| SEO | **OG tags + JSON-LD Person schema + sitemap** | What LinkedIn / Google / recruiter tools actually parse |

## 5. Alias constraints (per `feedback_no_personal_info_in_public`)

Public site → strict alias mode. Do NOT include:
- Real name
- Location (Kansas, NJ, Lawrenceville)
- Family / spouse / pet details
- Specific unit designations, deployment dates, or geographic specifics on
  Army work (describe by capability demonstrated)

DO include: `dT-Tb-cmd` GitHub handle · veteran-status signal is fine
(it's part of the story) · WGU BS Data Analytics · Tableau Public alias
link (if/when he creates a new account under the alias).

## 6. References (patterns to model, not copy)

- `brittanychiang.com` — the template everyone copies for a reason
- `leerob.io` — minimal, content-forward
- `rauno.me` — dark design-forward

## 7. Explicit non-goals (v1 cuts)

- Blog engine (start with 0 posts, add later)
- Analytics tracking (Plausible / GA — not needed v1)
- Comment system
- Dark/light mode toggle (ship dark-only)
- Multi-page — everything single-scroll
- Custom domain (start with `dT-Tb-cmd.github.io`, domain later)

## Sources
- Portfolio survey: read-only pass over `5-polished.html` `portfolio[]` array
- Stack research: 2026 dev portfolio patterns + Astro/Cloudflare/GH Pages comparison
