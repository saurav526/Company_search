# FileSure Corporate Registry — Intelligent Company & CIN Search

> Typo-tolerant corporate lookup, homonym disambiguation, and prompt-adaptive AI due diligence across 600 Indian RoC entity records.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-0e1b33?style=for-the-badge&logo=vercel)](https://filesure-company-search-green.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Company__search-1d4ed8?style=for-the-badge&logo=github)](https://github.com/saurav526/Company_search)
[![Tests](https://img.shields.io/badge/Vitest-16%2F16%20Passing-059669?style=for-the-badge)](src/lib/search/__tests__/engine.test.ts)
[![Model](https://img.shields.io/badge/AI-Gemini%202.5%20Flash-0284c7?style=for-the-badge)](api/ai-chat.ts)

**Live Deployment:** [https://filesure-company-search-green.vercel.app](https://filesure-company-search-green.vercel.app)

---

## Why This Exists

Chartered Accountants, corporate lawyers, and founders rarely receive clean MCA inputs—company names arrive with missing `Pvt Ltd` / `(India)` suffixes, phonetic spelling errors, former registered names (`old_name`), OCR-corrupted 21-character CINs, or long pasted compliance notices. Meanwhile, identical corporate names often refer to distinct entities separated only by state, RoC sequence, status, incorporation age, or paid-up capital.

**FileSure Corporate Registry** solves this end-to-end in the browser with sub-millisecond deterministic ranking, stateful faceted filtering, side-by-side comparison, and a grounded **Gemini 2.5 Flash** registry assistant.

---

## Dataset Profile (`public/companies.csv`)

| Dimension | Coverage |
| --- | --- |
| **Total Records** | `600` synthetic MCA corporate entities |
| **States Covered (`10`)** | `Delhi`, `Gujarat`, `Karnataka`, `Kerala`, `Maharashtra`, `Rajasthan`, `Tamil Nadu`, `Telangana`, `Uttar Pradesh`, `West Bengal` |
| **Former Names (`old_name`)** | `90` entities with tracked pre-rename corporate names |
| **Status Distribution** | `Active` (`339`) · `Amalgamated` (`91`) · `Under Liquidation` (`85`) · `Strike Off` (`85`) |
| **Homonym Clusters** | Multiple identical current names (e.g., `Manthan Logistics Private Limited` across `5` entities) requiring CIN/state/capital disambiguation |
| **CSV Schema** | `company_number,name,old_name,state,incorporated,status,paid_up_capital_inr` |

---

## Core Engineering Capabilities

### 1. Multi-Signal Fuzzy & Phonetic Search Engine (`src/lib/search/`)
- **Legal Suffix & Punctuation Normalization ([normalize.ts](src/lib/search/normalize.ts))**: Canonicalizes `&` → `and`, strips noise words and punctuation, and expands Indian corporate abbreviations (`pvt`/`pvte` → `private`, `ltd`/`lmtd` → `limited`, `ind` → `india`, `co`/`comp` → `company`) so `"Chandika Textiles Pvt Ltd"` or `"Girnar Infra"` rank accurately.
- **Indian Transliteration Phonetic Key (`indianPhoneticKey`)**: Unifies phonetic and UK/US spelling variants without collapsing distinct brands:
  - `Vasundhara` ↔ `Vasundhra` · `Westbrooke` ↔ `Westbrook` · `Harbourly` ↔ `Harborly` · `Aarohan` ↔ `Arohan` · `Sahyadriya` ↔ `Sahyadri` · `Zephyrus` ↔ `Zefirus`
- **Restricted Damerau-Levenshtein & Bigram Dice ([distance.ts](src/lib/search/distance.ts))**: Treats adjacent transpositions (`Chnadika` → `Chandika`, CIN digit swaps) as edit cost `1` and combines Sørensen-Dice bigram similarity with length-bounded edit thresholds.
- **Adaptive Compound Token Merging (`buildAdaptiveQueryTokens`)**: Automatically joins split brand words (`"Blue Peak Infra"` → `"Bluepeak"`) and matches compact queries (`"chandikatextiles"`).
- **CIN Parsing & OCR Recovery (`ocrNormalizeCin`, `decodeCin`)**: Normalizes lookalike OCR errors inside CINs (`O`/`Q` → `0`, `I`/`L` → `1`, `S` → `5`, `B` → `8`, `Z` → `2` on numeric positions) and decomposes valid 21-character CINs into listing status (`L`/`U`), 5-digit NIC code, RoC office ([formatters.ts](src/lib/formatters.ts)), incorporation year, company class (`PTC`/`PLC`), and 6-digit registration sequence.
- **Dual-Field Highlighting ([engine.ts](src/lib/search/engine.ts), [HighlightedText.tsx](src/components/HighlightedText.tsx))**: Scores current `name`, historical `old_name`, and `company_number` together, surfacing exact character highlight spans and typo correction hints.

### 2. Resilient Edge-Case Handling
- **Empty State**: Immediately displays the browsable `600`-entity index (`24` records per page) with live status tabs, state multi-select, and sort controls (`relevance`, `name_asc`, `incorporated_desc`, `incorporated_asc`, `capital_desc`).
- **Very Long Pasted Queries (`> 120` chars)**: Extracts an embedded 21-character CIN automatically (`extractCinFromLongText`) or condenses long pasted text to up to `10` high-signal tokens (`condenseLongQuery`) with transparent feedback in [QueryFeedbackBar.tsx](src/components/QueryFeedbackBar.tsx).
- **Zero Matches & Filter Conflicts**: Computes exact `FilterRelaxationCounts` (`clearStateCount`, `clearStatusCount`, `clearOldOnlyCount`, `clearAllCount`) and nearest fuzzy query suggestions ([EmptyResultsState.tsx](src/components/EmptyResultsState.tsx)) so users know *why* nothing matched and what single click recovers results.

### 3. Homonym Disambiguation & Workflow Tools
- Every result row, card, drawer, and comparison view highlights the fields needed to tell similar companies apart: 21-char CIN with one-click copy, RoC state, compliance status pill + CA/legal due-diligence note ([statusTheme.ts](src/lib/statusTheme.ts)), incorporation date & age, former name badge, and `en-IN` paid-up capital (`₹4.29 Cr` / `₹4,29,00,000`).
- **Side-by-Side Compare ([CompareDock.tsx](src/components/CompareDock.tsx))**: Pin companies to inspect entity differences column-by-column.
- **Shareable URL State & CSV Export ([App.tsx](src/App.tsx), [Header.tsx](src/components/Header.tsx))**: Synchronizes `?q=`, `?state=`, `?status=`, `?old=1`, and `?sort=` to URL search params, and exports filtered subsets via client-side RFC-4180 CSV generation (`companiesToCsv`) or downloads the full `companies.csv`.

### 4. Prompt-Adaptive FileSure AI Chat ([api/ai-chat.ts](api/ai-chat.ts), [registryAssistant.ts](src/lib/ai/registryAssistant.ts))
- **Grounded Retrieval (`retrieveGroundedContext` + `buildGeminiContextString`)**: Extracts structured constraints (states & 2-letter codes, statuses, INR `Cr`/`L` capital bounds, incorporation years, CIN anatomy requests, homonym comparison intent, and multi-turn pronouns like *"Which of these..."*) over all `600` records.
- **Gemini 2.5 Flash + Deterministic Analytics Fallback**:
  - Sends grounded context + conversation history to `gemini-2.5-flash` via the Vercel serverless route `POST /api/ai-chat` when configured via `GEMINI_API_KEY` (or a browser-session key added in-app under **Add Key**, stored only in `sessionStorage`).
  - When unconfigured or offline, `runDynamicLocalCopilot` answers greetings, state/status breakdowns, top-`N` paid-up capital rankings, oldest/newest lookups, CIN decoding, and multi-turn follow-ups directly from the indexed dataset without generic error templates.
- **Server Telemetry**: `api/ai-chat.ts` instruments request outcomes (`ai_chat.requests`) and handler latency (`ai_chat.duration_ms`) using `@vercel/functions` (`metric()`).

### 5. Spatial UI Craft ([index.css](src/index.css), [SpatialDossierCard.tsx](src/components/SpatialDossierCard.tsx))
- Built with perceptual `oklch()` / `in oklch` studio gradients, micro-grain stage texture, aligned 3-font typography (`Bricolage Grotesque` display, `Plus Jakarta Sans` UI, `JetBrains Mono` with `tabular-nums`), and a spring-driven 3D dossier preview (`perspective: 1200px`) guarded for `(pointer: coarse)` and `prefers-reduced-motion`.

---

## System Architecture

```mermaid
flowchart LR
  CSV["public/companies.csv (600 entities)"] --> Loader["src/data/loadCompanies.ts (Precomputed Tokens, Phonetics & Homonym Map)"]
  Loader --> Engine["src/lib/search/engine.ts (Normalize + Phonetic + Damerau-Levenshtein + Dice)"]
  Loader --> Assistant["src/lib/ai/registryAssistant.ts (Grounded Context + Local Analytics)"]
  Engine --> UI["src/App.tsx (Cards / Table / CompareDock / URL Sync)"]
  Assistant --> ChatUI["src/components/AiChatDrawer.tsx"]
  ChatUI -->|"POST /api/ai-chat (optional x-gemini-api-key)"| Fn["api/ai-chat.ts (Vercel Function + @vercel/functions metrics)"]
  Fn -->|"GEMINI_API_KEY present"| Gemini["Google Gemini 2.5 Flash API"]
  ChatUI -->|"Key unconfigured / offline fallback"| Assistant
```

---

## Project Structure

```text
├── api/
│   └── ai-chat.ts                  # Vercel Node Function (GET status, POST Gemini 2.5 Flash + custom metrics)
├── public/
│   └── companies.csv               # Canonical 600-company dataset served at /companies.csv
├── src/
│   ├── components/
│   │   ├── AiChatDrawer.tsx        # Slide-over FileSure AI chat + sessionStorage Gemini key control
│   │   ├── CompanyCard.tsx         # Responsive entity dossier card
│   │   ├── CompanyDetailDrawer.tsx # Deep entity inspector with decoded CIN & compliance note
│   │   ├── CompanyTable.tsx        # Dense tabular audit view for desktop workflows
│   │   ├── CompareDock.tsx         # Side-by-side comparison tray & modal
│   │   ├── EmptyResultsState.tsx   # Zero-match explanation, filter relaxations & suggestions
│   │   ├── FilterBar.tsx           # Status tabs, multi-state filter, Old Name toggle & sort
│   │   ├── Footer.tsx              # Product attribution & quick CSV download footer
│   │   ├── Header.tsx              # Responsive sticky navbar (AI Chat, Compare, Export CSV)
│   │   ├── HeroStage.tsx           # Dark OKLCH search stage + sample query chips
│   │   ├── HighlightedText.tsx     # Character span highlighter for name/old_name/CIN matches
│   │   ├── QueryFeedbackBar.tsx    # Long-query condensation, correction & relaxation banner
│   │   └── SpatialDossierCard.tsx  # Cursor-tracked 3D hero spotlight dossier
│   ├── data/
│   │   ├── companies.csv           # Synced automatically from public/companies.csv via prebuild
│   │   └── loadCompanies.ts        # RFC-4180 CSV parser & precomputed search index
│   ├── lib/
│   │   ├── ai/registryAssistant.ts # Grounded retrieval, context serializer & local analytics
│   │   ├── search/
│   │   │   ├── __tests__/engine.test.ts # 16 Vitest unit & integration specs
│   │   │   ├── distance.ts         # Restricted Damerau-Levenshtein & bigram Sørensen-Dice
│   │   │   ├── engine.ts           # Multi-stage search scorer, CIN recovery & filter relaxation
│   │   │   ├── normalize.ts        # Legal modifier expansion, Indian phonetic key & OCR normalization
│   │   │   └── types.ts            # Shared TypeScript domain & search contracts
│   │   ├── formatters.ts           # 6-part CIN decoder, RoC lookup, en-IN currency & CSV serializer
│   │   └── statusTheme.ts          # Status-mapped OKLCH styles & legal due-diligence guidance
│   ├── App.tsx                     # Root application state, pagination (24/page) & URL sync
│   ├── index.css                   # Tailwind base, OKLCH custom properties & 3D utilities
│   └── main.tsx                    # React entry point
├── index.html                      # Fonts (Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono)
├── package.json                    # Scripts, Vite 7, React 18, Tailwind 3, Framer Motion, Vitest
├── tsconfig.json                   # Strict TypeScript compiler configuration
└── vercel.json                     # Vite framework preset & CSV Content-Type/Cache-Control headers
```

---

## Getting Started

### Prerequisites
- **Node.js** `20+` (or `22+` / `24+`) and **npm**

### Install & Run Locally

```bash
git clone https://github.com/saurav526/Company_search.git
cd Company_search
npm install
npm run dev
```

*(On Windows PowerShell where script execution policies restrict `npm.ps1`, invoke `npm.cmd` and `npx.cmd` instead.)*

### Run Verification Suite & Production Build

```bash
# Run all 16 Vitest tests (dataset, CIN decoder, fuzzy/phonetic search, AI retrieval)
npm test

# Sync public/companies.csv -> src/data/companies.csv, typecheck (tsc -b), and bundle with Vite
npm run build
```

---

## Environment Variables & Deployment (Vercel)

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` *(or `GOOGLE_GENERATIVE_AI_API_KEY`)* | Optional | Server-side key used by [`api/ai-chat.ts`](api/ai-chat.ts) to call `gemini-2.5-flash`. If omitted, the app runs its local grounded analytics engine automatically and lets users optionally supply a session key via **AI Chat → Add Key** (`sessionStorage`). |

Static assets and serverless routes deploy cleanly on Vercel with [`vercel.json`](vercel.json), serving `/companies.csv` with `Content-Type: text/csv; charset=utf-8` and `Cache-Control: public, max-age=3600`.

<!-- Product documentation explaining the project purpose, dataset layout, search & AI design, local commands, and deployment setup. -->
