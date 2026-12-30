<div align="center">

# FileSure Corporate Registry

**Typo-tolerant Indian company & CIN search, homonym disambiguation, and prompt-adaptive Gemini AI due diligence across 600 corporate entities.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-0e1b33?style=for-the-badge&logo=vercel)](https://filesure-company-search-green.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Company__search-1d4ed8?style=for-the-badge&logo=github)](https://github.com/saurav526/Company_search)
[![Tests](https://img.shields.io/badge/Vitest-16%2F16%20Passing-059669?style=for-the-badge)](src/lib/search/__tests__/engine.test.ts)
[![AI](https://img.shields.io/badge/Gemini%202.5%20Flash-Hybrid%20RAG-0284c7?style=for-the-badge)](api/ai-chat.ts)

[Live App](https://filesure-company-search-green.vercel.app) · [Features](#what-it-solves) · [Search Engine](#multi-signal-search-architecture) · [AI Assistant](#prompt-adaptive-filesure-ai) · [CIN Anatomy](#indian-cin-anatomy-decoder) · [Architecture](#system-architecture) · [Local Setup](#getting-started)

</div>

---

## Overview

Chartered Accountants, corporate lawyers, and founders rarely receive exact registry strings. Requests arrive with missing legal suffixes (`Pvt Ltd` / `(India)`), Indian/UK spelling variations, former registered names (`old_name`), OCR-damaged 21-character CINs, or long compliance email snippets pasted verbatim—while multiple legally distinct companies share the exact same registered name.

**FileSure Corporate Registry** solves this in an immediately usable, client-first web product built as if shipping on `filesure.in` tomorrow:

- **Instant Typo & Phonetic Retrieval** across current names, former names, and CINs
- **Clear Entity Disambiguation** via CIN anatomy, RoC state, compliance status, incorporation age, and INR paid-up capital
- **Prompt-Adaptive AI Chat** powered by **Gemini 2.5 Flash** (`api/ai-chat.ts`) with a zero-key local analytics fallback
- **Zero-Dead-End UX** across empty, mis-spelled, filter-conflicted, and oversized (`>120`-char) pasted inputs on both desktop (`1280px+`) and mobile (`375px`)

---

## Tech Stack

| Layer | Technology | Role |
| --- | --- | --- |
| **Frontend** | React 18 · TypeScript 5 (`strict`) · Vite 7 | Zero-latency client search UI, URL sync & pagination (`24`/page) |
| **Styling & Motion** | Tailwind CSS 3 · OKLCH tokens · Framer Motion 11 | Perceptual `in oklch` surfaces, 3D dossier card & `prefers-reduced-motion` safety |
| **Search & NLP** | Custom TS Engine ([`src/lib/search/`](src/lib/search/)) | Legal suffix normalization, Indian phonetic keys, Damerau-Levenshtein, Bigram Dice & OCR CIN recovery |
| **AI Backend** | Vercel Functions (`Node`) · Gemini `gemini-2.5-flash` | Grounded RAG prompts + `@vercel/functions` custom metrics (`ai_chat.requests`, `ai_chat.duration_ms`) |
| **Testing** | Vitest 3 ([`engine.test.ts`](src/lib/search/__tests__/engine.test.ts)) | `16/16` specs covering dataset invariants, CIN decoding, typos, homonyms & AI retrieval |

---

## What It Solves

| Real-World Input | Failure Mode Avoided | How FileSure Resolves It |
| --- | --- | --- |
| `Chandika Textiles Pvt Ltd` | Abbreviation mismatch against `Private Limited` | Expands `pvt`→`private`, `ltd`→`limited`, strips modifiers when scoring core brand tokens |
| `Chnadika Textles` | Keyboard transposition + missing letter | **Restricted Damerau-Levenshtein** scores adjacent swaps as cost `1` |
| `Vasundhara Chemikals` | Transliteration variant (`dh`↔`d`, `c`↔`k`) | **`indianPhoneticKey`** unifies consonant skeletons (`Vasundhra`, `Westbrook`, `Harborly`, `Zefirus`) |
| `Blue Peak Infra` / `chandikatextiles` | Split compound words or omitted spaces | Adaptive bigram token joining (`buildAdaptiveQueryTokens`) & compact matching |
| `Everline Foods` | Searches company by prior pre-rename identity | Indexes `old_name` (`90` entities) with `"Matched Old Name"` badge & amber highlighting |
| `U63241UP2O23PTC1OOO0O` | Lookalike OCR errors (`O`↔`0`, `I`/`L`↔`1`, `S`↔`5`) | Positional CIN normalizer (`ocrNormalizeCin`) fixes digit/alpha slots cleanly |
| `Manthan Logistics` | `5` distinct companies share one legal name | Surfaces `homonymCount`, state, status, INR capital & one-click **Compare Side-by-Side** |
| Pasted `> 120`-char notice | Long text breaks naive search boxes | Extracts embedded CIN (`extractCinFromLongText`) or top `10` signal keywords with undo banner |

---

## Dataset Profile (`public/companies.csv`)

| Metric | Value | Source / Verification |
| --- | --- | --- |
| **Total Entities** | `600` Indian corporate records | [`public/companies.csv`](public/companies.csv) |
| **Former Corporate Names (`old_name`)** | `90` entities with historical renames | Tracked via `COMPANIES_WITH_OLD_NAME` |
| **States / RoCs (`10`)** | `Delhi`, `Gujarat`, `Karnataka`, `Kerala`, `Maharashtra`, `Rajasthan`, `Tamil Nadu`, `Telangana`, `Uttar Pradesh`, `West Bengal` | Dynamically indexed via `ALL_STATES` |
| **Status Distribution** | `Active` (`339`) · `Amalgamated` (`91`) · `Under Liquidation` (`85`) · `Strike Off` (`85`) | Verified in live tabs & `engine.test.ts` |
| **CSV Columns** | `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr` | Served directly at `/companies.csv` |

---

## Indian CIN Anatomy Decoder

[`decodeCin`](src/lib/formatters.ts) parses every valid 21-character Corporate Identification Number into structured legal metadata inside the inspector drawer and AI chat:

```text
  U   63241   UP   2023   PTC   100000
  │     │      │     │     │      └──── Sequence No. (6 digits)
  │     │      │     │     └─────────── Class: PTC (Private Limited) / PLC (Public Limited)
  │     │      │     └───────────────── Incorporation Year
  │     │      └─────────────────────── RoC State Code (mapped via getRocOfficeLabel)
  │     └────────────────────────────── NIC 5-digit Industrial Activity Code
  └──────────────────────────────────── Listing: L (Listed) / U (Unlisted)
```

---

## Multi-Signal Search Architecture

1. **Query Analysis (`analyzeQuery`)**: Detects empty queries, oversized (`> 120`-char) pastes, embedded 21-char CINs, CIN-like digit density, and standalone State or Status intents.
2. **Precomputed Index ([`loadCompanies.ts`](src/data/loadCompanies.ts))**: Parses RFC-4180 CSV once into normalized strings, separated core/modifier tokens, `indianPhoneticKey` arrays, compact brand keys, CIN tails, and `homonymCount`.
3. **Token-Level Scoring ([`engine.ts`](src/lib/search/engine.ts))**: Classifies matches across `'exact'`, `'normalized'`, `'prefix'`, `'phonetic'`, `'fuzzy'`, and `'partial'` over `'cin'`, `'name'`, `'old_name'`, and `'name_and_old'`, returning character-accurate highlight spans (`HighlightedText.tsx`) and correction hints.
4. **Filter Relaxation & Recovery (`FilterRelaxationCounts`)**: When filters exclude valid matches, the engine counts how many results reappear if you clear **State**, clear **Status**, turn off **Old Name Only**, or reset all filters—rendering one-click recovery buttons in [`EmptyResultsState.tsx`](src/components/EmptyResultsState.tsx).

---

## Prompt-Adaptive FileSure AI

Opened from the navbar **AI Chat** button or hero **Ask Gemini AI** CTA ([`AiChatDrawer.tsx`](src/components/AiChatDrawer.tsx)):

| Prompt Type | Example Question | Engine Behavior |
| --- | --- | --- |
| **Conversational / Help** | `"hi"` | Explains capabilities and tailored registry query examples cleanly |
| **Aggregations & Rankings** | `"Which state has the most Strike Off companies?"` | Returns ranked state counts (`Gujarat: 11`, `Delhi: 11`, etc.) + interactive chips |
| **Top-N & Capital Bounds** | `"Top 3 companies by paid-up capital in Gujarat"` | Computes exact INR compact & full `en-IN` values (`₹4.86 Cr` / `₹4,86,00,000`) |
| **Incorporation Extremes** | `"What is the oldest company in Karnataka?"` | Ranks earliest incorporation dates with status & RoC CIN |
| **Disambiguation & Follow-ups** | `"Compare Manthan Logistics entities in Telangana"` → `"Which of these has the highest capital?"` | Resolves entities, enables **Compare top 2 side-by-side**, and narrows pronouns onto prior turn context |

- **Live LLM Mode (`POST /api/ai-chat`)**: Uses Google **Gemini 2.5 Flash** (`gemini-2.5-flash`) grounded on [`buildGeminiContextString`](src/lib/ai/registryAssistant.ts) whenever `GEMINI_API_KEY` (server) or an optional browser-session key via **Add Key** (`sessionStorage`) is provided.
- **Always-Available Fallback**: When unconfigured or offline, `runDynamicLocalCopilot` answers dynamically without static error templates.
- **Telemetry**: Emits `@vercel/functions` metrics `ai_chat.requests` and `ai_chat.duration_ms` in [`api/ai-chat.ts`](api/ai-chat.ts).

---

## Edge-Case Matrix & UX Craft

| Condition | Handled Behavior |
| --- | --- |
| **Empty Input** | Shows full `600`-company dataset immediately (`24`/page), spotlighting an entity with `old_name` in the hero 3D card |
| **Typo / Phonetic Input** | Surfacing fuzzy/phonetic matches + `"Showing close match"` pill and typo hints |
| **Very Long Input (`>120` chars)** | Auto-extracts CIN or trims to key tokens with one-click `"Simplify to CIN"` / `"Use shortened terms"` action in [`QueryFeedbackBar.tsx`](src/components/QueryFeedbackBar.tsx) |
| **Zero Results / Filter Conflict** | Shows exact filter relaxation counts (`+N` if state/status cleared) and nearest fuzzy entity suggestions |
| **Keyboard & Shareable URLs** | Press `/` to focus search, `Esc` to close drawers; syncs `?q=`, `?state=`, `?status=`, `?old=1`, and `?sort=` to browser URL |
| **CSV Downloads** | Full `600`-company CSV via navbar/footer (`companies.csv`), plus **Export (`N`)** for active filtered results |

---

## System Architecture

```mermaid
flowchart LR
  CSV["public/companies.csv (600 rows)"] --> Loader["loadCompanies.ts (Normalized & Phonetic Index)"]
  Loader --> Search["search/engine.ts (Score, Highlight & Relax Filters)"]
  Loader --> Grounding["ai/registryAssistant.ts (Intent Retrieval & Local Analytics)"]
  Search --> App["App.tsx (Cards / Table / Compare / URL Sync)"]
  Grounding --> Drawer["AiChatDrawer.tsx"]
  Drawer -->|"POST /api/ai-chat (optional x-gemini-api-key)"| API["api/ai-chat.ts (Vercel Node Function + Metrics)"]
  API -->|"GEMINI_API_KEY configured"| Gemini["Google Gemini 2.5 Flash"]
  Drawer -->|"Unconfigured / Offline"| Grounding
```

---

<details>
<summary><strong>Project Structure (Click to expand)</strong></summary>

```text
├── api/
│   └── ai-chat.ts                     # Vercel Node Function (GET config check, POST Gemini 2.5 Flash + custom metrics)
├── public/
│   └── companies.csv                  # Canonical 600-company dataset served at /companies.csv
├── src/
│   ├── components/
│   │   ├── AiChatDrawer.tsx           # Slide-over FileSure AI chat + sessionStorage Gemini key bar
│   │   ├── CompanyCard.tsx            # Entity dossier card with CIN copy, status pill & compare toggle
│   │   ├── CompanyDetailDrawer.tsx    # Full CIN breakdown, compliance guidance & same-name siblings
│   │   ├── CompanyTable.tsx           # Compact desktop comparison table view
│   │   ├── CompareDock.tsx            # Bottom tray + modal comparing up to 3 companies side by side
│   │   ├── EmptyResultsState.tsx      # Zero-match recovery suggestions & filter relaxation controls
│   │   ├── FilterBar.tsx              # Status tabs, multi-state filter, Old Name toggle & sort
│   │   ├── Footer.tsx                 # Keyboard shortcuts & full dataset download footer
│   │   ├── Header.tsx                 # Responsive navbar (AI Chat, Compare, Export CSV, Download CSV)
│   │   ├── HeroStage.tsx              # OKLCH studio hero search stage & example query chips
│   │   ├── HighlightedText.tsx        # Safe overlapping span character highlighter
│   │   ├── QueryFeedbackBar.tsx       # Long-query condensation & state/status intent nudges
│   │   └── SpatialDossierCard.tsx     # Spring-physics 3D spotlight card (prefers-reduced-motion aware)
│   ├── data/
│   │   ├── companies.csv              # Auto-synced from public/companies.csv during prebuild
│   │   └── loadCompanies.ts           # RFC-4180 CSV parser & precomputed search index
│   ├── lib/
│   │   ├── ai/registryAssistant.ts    # Grounded context builder & prompt-adaptive local analytics
│   │   ├── search/
│   │   │   ├── __tests__/engine.test.ts # 16 Vitest unit & integration tests
│   │   │   ├── distance.ts            # Restricted Damerau-Levenshtein & bigram Sørensen-Dice
│   │   │   ├── engine.ts              # Multi-stage scorer, OCR CIN recovery & filter relaxations
│   │   │   ├── normalize.ts           # Modifier normalization, indianPhoneticKey & noise condensation
│   │   │   └── types.ts               # Shared TypeScript interfaces and search contracts
│   │   ├── formatters.ts              # 6-part CIN decoder, RoC labels, en-IN rupees & CSV serializer
│   │   └── statusTheme.ts             # OKLCH status styling & CA due-diligence notes
│   ├── App.tsx                        # Root application state, pagination & URL query sync
│   ├── index.css                      # Tailwind directives, OKLCH custom properties & 3D helpers
│   ├── main.tsx                       # React entry point
│   └── vite-env.d.ts                  # Vite raw asset TypeScript declarations
├── index.html                         # Fonts (Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono)
├── package.json                       # Vite 7, React 18, Tailwind 3, Framer Motion, Vitest 3
├── postcss.config.js                  # Tailwind + Autoprefixer config
├── tailwind.config.js                 # Custom font families & OKLCH tokens
├── tsconfig.json                      # Strict TypeScript compiler config
├── vercel.json                        # Vite framework preset & /companies.csv HTTP headers
└── vite.config.ts                     # Vite React plugin & local dev port configuration
```

</details>

---

## Getting Started

### Prerequisites
- **Node.js** `20+` and **npm**

### Local Development

```bash
git clone https://github.com/saurav526/Company_search.git
cd Company_search
npm install
npm run dev
```

> **Windows PowerShell tip:** If PowerShell restricts `npm.ps1` execution policy, run `npm.cmd install`, `npm.cmd test`, and `npm.cmd run build`.

### Tests & Production Build

```bash
# Run all 16 Vitest specs (dataset invariants, CIN decoder, typo/phonetic search, AI analytics)
npm test

# Sync public/companies.csv -> src/data/companies.csv, run strict TypeScript check, and build dist/
npm run build
```

---

## Environment Variables & Vercel Deployment

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` *(or `GOOGLE_GENERATIVE_AI_API_KEY`)* | Optional | Enables server-side **Gemini 2.5 Flash** replies in [`api/ai-chat.ts`](api/ai-chat.ts). When omitted, users still get full prompt-adaptive local analytics and can paste a session key via **AI Chat → Add Key** (`sessionStorage`). |

[`vercel.json`](vercel.json) configures Vercel's `vite` preset and serves `/companies.csv` with `Content-Type: text/csv; charset=utf-8` and `Cache-Control: public, max-age=3600`.

<!-- Product documentation explaining the project purpose, dataset layout, search & AI design, local commands, and deployment setup. -->
