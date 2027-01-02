# FileSure AI Engineering Chat Transcript

> Combined architectural, UX, search-implementation, testing, review, and deployment conversations behind **FileSure Corporate Registry**.
>
> **Merged Documents:** 9 unique markdown guides from `AI chat/` (two byte-identical browser download copies — `FileSure_Project_Requirements_and_Roadmap (1).md` [SHA-256 `7BA43D7E4D40`] and `filesure_github_vercel_deployment_guide (1).md` [SHA-256 `FFDD262F01E2`] — were deduplicated to avoid repeating identical content).

## Conversation Index

| Turn | Topic | Source Document |
| --- | --- | --- |
| **Turn 1** | [Project Requirements Analysis & Development Roadmap](#turn-1) | `AI chat/FileSure_Project_Requirements_and_Roadmap.md` |
| **Turn 2** | [Modern SaaS Frontend UI/UX Design Specification](#turn-2) | `AI chat/FileSure_Frontend_UI_UX_Design_Specification.md` |
| **Turn 3** | [React Component Architecture & State Strategy](#turn-3) | `AI chat/FileSure_React_Component_Architecture_Guide.md` |
| **Turn 4** | [Implementing Company Name & CIN Search in React](#turn-4) | `AI chat/filesure_company_search_implementation_guide.md` |
| **Turn 5** | [Frontend-Backend API Communication & Contracts](#turn-5) | `AI chat/filesure_frontend_backend_api_communication_guide.md` |
| **Turn 6** | [Search UX Reliability & State Lifecycle Hardening](#turn-6) | `AI chat/filesure_ux_reliability_guide.md` |
| **Turn 7** | [Testing, Mocking & Debugging Strategy](#turn-7) | `AI chat/filesure_testing_debugging_strategy.md` |
| **Turn 8** | [Senior Frontend Engineering Architecture Review](#turn-8) | `AI chat/filesure_senior_frontend_engineering_review.md` |
| **Turn 9** | [GitHub & Vercel Production Deployment Guide](#turn-9) | `AI chat/filesure_github_vercel_deployment_guide.md` |

---

<a id="turn-1"></a>
## Turn 1 — Project Requirements Analysis & Development Roadmap

**Source:** `AI chat/FileSure_Project_Requirements_and_Roadmap.md`

### User
> We want to build FileSure, a web-based company search platform. Can you analyze the product requirements, user personas, objectives, edge cases, data expectations, and give a step-by-step development roadmap?

### Assistant

# FileSure --- Project Requirements Analysis and Development Roadmap

## 1. Project overview

**FileSure** is a web-based company search platform that helps users
discover businesses and view reliable, structured information about them
from a single interface.

This analysis assumes FileSure is intended to search for companies by
name and other identifiers, show company profiles, and help users assess
whether a company record is relevant and trustworthy. The exact fields
and verification rules should be confirmed against the intended data
provider and business use case.

### Product vision

Make company information easier to find, understand, and verify through
a fast, searchable, and user-friendly platform.

### Main problem to solve

Company information can be spread across different websites, registries,
and data providers. Users may spend time searching several sources,
comparing inconsistent records, and manually collecting details.
FileSure should reduce that effort by offering:

-   One search experience for company discovery.
-   Consistent company profile pages.
-   Clear source attribution and data freshness.
-   Useful filters and sorting.
-   A trustworthy way to distinguish confirmed information from
    unavailable or unverified information.

## 2. Main objectives

1.  **Fast company discovery:** Let users search by company name and,
    where supported, registration number, location, industry, or other
    identifiers.
2.  **Relevant results:** Return useful matches, handle spelling
    variations, and make it easy to narrow results.
3.  **Understandable company profiles:** Present key details in a
    consistent layout rather than forcing users to inspect multiple
    sources.
4.  **Data transparency:** Show where information came from and when it
    was last updated. Do not imply that data is verified unless the
    source or verification process supports that claim.
5.  **Reliable performance:** Keep search responsive, handle API
    failures gracefully, and avoid exposing secrets or sensitive
    provider credentials.
6.  **Room to grow:** Build a modular foundation so additional data
    providers, filters, user features, and markets can be added later.

## 3. Target users

  -----------------------------------------------------------------------
  User group              What they need          FileSure value
  ----------------------- ----------------------- -----------------------
  Founders and            Research potential      Quick company discovery
  entrepreneurs           partners, suppliers, or and profiles
                          competitors             

  Sales and               Find and qualify        Search, filters, and
  business-development    prospective business    structured company
  teams                   accounts                details

  Analysts and            Compare companies and   Standardised results
  researchers             collect consistent      and source references
                          information             

  Procurement teams       Conduct an initial      Company identity and
                          review of suppliers     available status
                                                  information

  Job seekers and         Learn about an employer Accessible company
  professionals           before applying or      overview and links
                          interviewing            

  General users           Find basic information  Simple search and
                          about a business        readable profiles
  -----------------------------------------------------------------------

**MVP priority:** Focus first on general users, analysts, and
sales/business-development users. Their common needs can be met with
search, filters, company profiles, and source transparency.

## 4. Core functionalities

### 4.1 Company search

**Requirements**

-   Search by company name.
-   Support partial-name matching and sensible handling of spelling
    variations.
-   Search by registration or identification number if the selected data
    source supports it.
-   Display loading, empty, error, and successful states.
-   Prevent blank or excessively long search submissions.

**Why it matters:** Search is the main entry point to the product. If
users cannot find the right company quickly, the rest of the platform
has little value.

### 4.2 Search results

Each result should show a concise summary, such as:

-   Company name.
-   Location or registered address, when available.
-   Industry or business category, when available.
-   Registration identifier, when available.
-   Company status, only where supported by the source.
-   A link or action to open the full profile.

Include pagination or "Load more" for large result sets. Add sorting
only where the data supports meaningful ordering.

**Why it matters:** Users need to compare possible matches before
opening a profile. Concise cards or rows make scanning faster.

### 4.3 Company profile

A profile page can contain:

-   Legal or registered company name.
-   Trading name, if provided.
-   Registration number and jurisdiction.
-   Registered address and location.
-   Incorporation or registration date, if available.
-   Current status, if supplied by an authoritative source.
-   Industry classification and business description, if available.
-   Website and public contact links, if legitimately available.
-   Source name, source link, and last-updated timestamp.

Clearly label unavailable fields as "Not available" rather than guessing
or filling them with fabricated data.

**Why it matters:** A profile turns a search match into useful context.
Consistent presentation also makes the platform easier to compare and
use.

### 4.4 Filters and sorting

Potential filters include:

-   Country, state, or city.
-   Industry or category.
-   Company status.
-   Registration date range.
-   Company size, only if a reliable source provides it.

**Why it matters:** Filters reduce irrelevant results, especially when a
search term matches many businesses. Build only filters supported by the
chosen dataset.

### 4.5 Saved companies and search history (phase 2)

Allow signed-in users to bookmark companies and revisit recent searches.

**Why it matters:** This supports repeat research workflows. It is not
essential for validating the core search experience, so it can follow
the MVP.

### 4.6 Data quality and source transparency

-   Display the source of each profile or important field.
-   Show the last successful refresh time.
-   Distinguish source-provided facts from FileSure-generated summaries.
-   Handle conflicting records by showing source-specific values or a
    clear conflict notice.
-   Provide a way to report incorrect information, if operationally
    supported.

**Why it matters:** Company data can be incomplete or outdated.
Transparency builds trust and prevents users from treating an unverified
result as an official confirmation.

### 4.7 Authentication and user accounts (optional for MVP)

If saved companies, private workspaces, or usage limits are required,
add registration, login, password reset, and session management.

**Why it matters:** Authentication is useful for personalised features,
but it adds complexity. Do not require accounts for basic public search
unless there is a clear business reason.

## 5. Functional and non-functional requirements

### Functional requirements

-   Users can submit a company search.
-   The system validates and normalises search input.
-   The backend queries the selected data provider or internal index.
-   Results are transformed into a consistent FileSure response format.
-   Users can open a company profile.
-   Users can filter and paginate results where supported.
-   The application communicates loading, empty, partial-data, and error
    states.
-   Administrative users can inspect provider health and data refresh
    status if an admin console is included.

### Non-functional requirements

  -----------------------------------------------------------------------
  Area                                Requirement
  ----------------------------------- -----------------------------------
  Performance                         Aim for common search responses
                                      within about 2 seconds, subject to
                                      provider latency and network
                                      conditions.

  Availability                        Gracefully handle provider downtime
                                      and transient errors.

  Security                            Keep API keys on the server,
                                      validate input, apply rate limits,
                                      and use HTTPS.

  Privacy                             Collect only necessary user data
                                      and define retention rules for logs
                                      and accounts.

  Accessibility                       Support keyboard navigation,
                                      readable contrast, labels, and
                                      semantic page structure.

  Scalability                         Keep provider integrations and
                                      business logic modular; cache
                                      suitable responses.

  Maintainability                     Use typed interfaces, reusable
                                      components, tests, and clear
                                      environment configuration.

  Data quality                        Track source, timestamps, missing
                                      values, and provider errors.
  -----------------------------------------------------------------------

These are initial targets, not guarantees. Confirm service-level targets
after measuring the chosen provider and expected traffic.

## 6. Suggested technology stack

A practical stack for a modern MVP is:

  -----------------------------------------------------------------------
  Layer                   Suggested technology    Reason
  ----------------------- ----------------------- -----------------------
  Frontend                React + TypeScript      Component reuse, strong
                                                  ecosystem, and safer
                                                  handling of API
                                                  response types

  Build tooling           Vite                    Fast local development
                                                  and a straightforward
                                                  production build

  Styling                 Tailwind CSS            Consistent responsive
                                                  styling with low CSS
                                                  overhead

  UI icons                Lucide                  Consistent icon set
                                                  with simple React
                                                  integration

  Backend                 Python + FastAPI        Typed request/response
                                                  models, validation, and
                                                  convenient API
                                                  development

  Validation              Pydantic                Defines and validates
                                                  API data contracts

  Database                PostgreSQL              Reliable relational
                                                  storage for users,
                                                  saved companies, search
                                                  history, and cached
                                                  records

  Cache                   Redis (optional         Useful for frequent
                          initially)              searches, rate
                                                  limiting, and
                                                  short-lived provider
                                                  responses

  HTTP client             httpx                   Async-friendly calls to
                                                  external company-data
                                                  APIs

  Authentication          Managed auth or secure  Avoid building complex
                          session/JWT             identity infrastructure
                          implementation          prematurely

  Testing                 Pytest + Vitest/React   Backend and frontend
                          Testing Library         confidence

  Deployment              Vercel for frontend;    Separates frontend
                          Render, Railway, or a   hosting from backend
                          cloud container service runtime
                          for API                 

  Monitoring              Provider logs plus an   Helps identify API
                          error-monitoring        failures and production
                          service                 issues
  -----------------------------------------------------------------------

**Alternative:** A TypeScript backend using Node.js and Fastify or
NestJS is also reasonable if the team is more experienced with
TypeScript. Choose one backend language for the MVP rather than
maintaining two server stacks.

## 7. High-level architecture

``` text
                    ┌─────────────────────────┐
                    │      User / Browser     │
                    └────────────┬────────────┘
                                 │ HTTPS
                    ┌────────────▼────────────┐
                    │ React + TypeScript UI   │
                    │ Search / Results /      │
                    │ Company Profile         │
                    └────────────┬────────────┘
                                 │ REST API
                    ┌────────────▼────────────┐
                    │ FastAPI Backend         │
                    │ Validation / Business   │
                    │ Logic / Error Handling  │
                    └───────┬─────────┬───────┘
                            │         │
                 ┌──────────▼───┐  ┌──▼────────────────┐
                 │ PostgreSQL   │  │ Company Data API  │
                 │ Users /      │  │ Registry / Data   │
                 │ Saved Items  │  │ Provider          │
                 └──────────────┘  └───────────────────┘
                            │
                    ┌───────▼────────┐
                    │ Redis (optional)│
                    │ Search cache    │
                    └────────────────┘
```

The frontend should call FileSure's backend, not the external provider
directly. The backend protects credentials, normalises provider-specific
responses, enforces rate limits, and gives the frontend a stable API
even if the data provider changes.

## 8. API integration strategy

### Step 1: Choose the data source

Before coding the integration, define the intended country or countries
and the exact company fields required. Evaluate providers against:

-   Coverage and jurisdiction.
-   Data freshness and update frequency.
-   Search and profile endpoints.
-   Authentication method.
-   Pricing, quotas, and rate limits.
-   Permitted use, storage, display, and redistribution.
-   Reliability and support.

Possible source categories include official company registries, licensed
business-information providers, and public datasets. Do not assume a
public website permits automated scraping or commercial reuse. Prefer an
official API or a provider whose terms explicitly allow the intended
use.

### Step 2: Create a provider adapter

Keep provider-specific code in a separate module, for example:

``` text
backend/
  app/
    main.py
    routes/
      companies.py
    schemas/
      company.py
    services/
      company_service.py
    providers/
      base.py
      selected_provider.py
    core/
      config.py
```

The adapter should convert provider-specific responses into a common
internal schema. This makes it easier to replace or add providers later.

### Step 3: Define FileSure API endpoints

Example REST endpoints:

  ----------------------------------------------------------------------------------------
  Method                  Endpoint                                 Purpose
  ----------------------- ---------------------------------------- -----------------------
  GET                     `/api/v1/companies/search?q=...`         Search companies

  GET                     `/api/v1/companies/{company_id}`         Retrieve a company
                                                                   profile

  GET                     `/api/v1/filters`                        Retrieve supported
                                                                   filter options

  POST                    `/api/v1/saved-companies`                Save a company for an
                                                                   authenticated user

  GET                     `/api/v1/saved-companies`                List the user's saved
                                                                   companies

  DELETE                  `/api/v1/saved-companies/{company_id}`   Remove a saved company
  ----------------------------------------------------------------------------------------

The saved-company endpoints are phase-2 features and should require
authentication.

### Step 4: Standardise responses

Example response shape:

``` json
{
  "query": "Example Technologies",
  "results": [
    {
      "id": "provider-or-internal-id",
      "name": "Example Technologies Ltd",
      "registration_number": "SOURCE_VALUE",
      "jurisdiction": "SOURCE_VALUE",
      "status": "SOURCE_VALUE",
      "address": "SOURCE_VALUE",
      "source": "Selected company data provider",
      "last_updated": "2026-12-31T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total": 1
  }
}
```

The values above are illustrative placeholders, not real company data.
Use nullable fields when a provider does not return a value.

### Step 5: Make integration resilient

-   Set connection and read timeouts.
-   Retry only transient failures, with a small bounded retry policy and
    backoff.
-   Respect provider rate limits and `Retry-After` headers.
-   Cache responses only where provider terms permit it.
-   Log request IDs, latency, and error categories without logging API
    secrets or unnecessary personal data.
-   Return clear status codes and user-friendly error messages.
-   Add a circuit breaker or temporary provider-disable mechanism if
    outages become frequent.

## 9. Practical development roadmap

The following roadmap is a suggested sequence. Actual duration depends
on team size, provider complexity, and whether authentication or admin
tools are included.

### Phase 1 --- Discovery and specification

**Tasks**

-   Confirm FileSure's target geography and user problem.
-   Select the company-data source.
-   Verify licensing, terms, cost, coverage, and rate limits.
-   Define the minimum company fields.
-   Create user stories and acceptance criteria.
-   Sketch search, results, and profile wireframes.

**Deliverables**

-   Product requirements document.
-   API/provider decision.
-   Data schema.
-   Wireframes and MVP backlog.

**Why first:** Provider coverage and usage rights determine what
FileSure can actually display. Settling these early prevents building a
UI around unavailable data.

### Phase 2 --- Frontend foundation

**Tasks**

-   Create the React + TypeScript + Vite project.
-   Configure Tailwind and a consistent design system.
-   Build the app shell, navigation, and responsive layout.
-   Implement the search input and search submission.
-   Build result cards/table, pagination, and profile page layouts.
-   Add loading, empty, error, and partial-data states.
-   Use mock data until the backend contract is stable.

**Deliverables**

-   Responsive frontend prototype.
-   Reusable components.
-   Typed frontend data models.

**Why now:** A working UI makes the user journey tangible and lets the
team validate the search experience before connecting external services.

### Phase 3 --- Backend foundation

**Tasks**

-   Create the FastAPI application.
-   Configure Pydantic schemas and environment settings.
-   Add health-check and version endpoints.
-   Implement search and profile routes.
-   Add input validation and consistent error responses.
-   Write unit tests for schemas, services, and routes.

**Deliverables**

-   Running backend.
-   Documented API contract.
-   Initial automated tests.

**Why this stack:** FastAPI and Pydantic provide request validation and
generated API documentation, while a service layer keeps route handlers
small and testable.

### Phase 4 --- Company-data API integration

**Tasks**

-   Implement the provider adapter.
-   Connect search and profile endpoints.
-   Map provider responses to FileSure's common schema.
-   Handle missing fields, ambiguous matches, timeouts, and rate limits.
-   Add permitted caching and source timestamps.
-   Test against provider sandbox data or approved sample records.

**Deliverables**

-   Live company search.
-   Company profile retrieval.
-   Provider error and fallback handling.

**Why separate integration:** A provider adapter prevents
vendor-specific fields and logic from spreading across the application.
It also reduces the cost of changing providers.

### Phase 5 --- Database and user features

**Tasks**

-   Add PostgreSQL when persistence is required.
-   Design tables for users, saved companies, search history, and any
    permitted cached company records.
-   Add authentication if accounts are part of the product.
-   Implement saved companies and recent searches.
-   Add database migrations and backup procedures.

**Deliverables**

-   Persistent user features.
-   Database schema and migrations.
-   Authentication and access-control tests, if applicable.

**Why not start with a large database design:** If FileSure initially
displays live provider results without accounts, a database may not be
needed for the first prototype. Add persistence when a real requirement
exists.

### Phase 6 --- Quality, security, and performance

**Tasks**

-   Unit-test backend services and frontend components.
-   Add integration tests for provider responses.
-   Add end-to-end tests for search-to-profile journeys.
-   Validate inputs and escape displayed content.
-   Configure CORS narrowly.
-   Store secrets in deployment environment variables.
-   Add rate limiting and abuse protection.
-   Check keyboard accessibility and responsive layouts.
-   Measure latency and tune caching/pagination.

**Deliverables**

-   Test suite.
-   Security checklist.
-   Performance baseline.
-   Release candidate.

**Why this phase matters:** Search platforms depend on external services
and user input. Testing failure cases is as important as testing the
successful search path.

### Phase 7 --- Deployment and monitoring

**Tasks**

-   Deploy the frontend to Vercel or an equivalent static frontend host.
-   Deploy the FastAPI service to Render, Railway, or a suitable cloud
    platform.
-   Provision managed PostgreSQL if needed.
-   Configure production environment variables and allowed origins.
-   Add a custom domain and HTTPS.
-   Configure structured logs, uptime checks, and error alerts.
-   Test production API connectivity and rollback procedures.

**Deliverables**

-   Public production application.
-   Production API and database.
-   Monitoring and operational documentation.

**Why separate hosting:** The frontend and API have different runtime
needs. Independent deployment makes releases and scaling easier.

## 10. Suggested MVP scope

Build the smallest version that proves users can find and understand
company records.

### Include in MVP

-   Responsive landing/search page.
-   Search by company name.
-   Search results with useful summary fields.
-   Company profile page.
-   One reliable company-data provider.
-   Loading, empty, partial-data, and error states.
-   Source attribution and last-updated information.
-   Basic rate limiting, input validation, and monitoring.

### Defer until later

-   User accounts and saved companies.
-   Advanced filters and complex ranking.
-   Multiple data providers and automatic record reconciliation.
-   CSV/PDF export.
-   Team workspaces and collaboration.
-   AI-generated company summaries or risk scores.

**Reasoning:** These later features can be valuable, but they should not
delay validation of the main search journey. AI-generated summaries or
risk scores should only be introduced with clear source grounding,
evaluation, and disclaimers.

## 11. Initial data model

A minimal company record could contain:

  -----------------------------------------------------------------------
  Field                   Type                    Notes
  ----------------------- ----------------------- -----------------------
  `id`                    String/UUID             FileSure internal
                                                  identifier

  `provider_id`           String, nullable        Identifier from data
                                                  provider

  `name`                  String                  Display name

  `registration_number`   String, nullable        Provider-supplied
                                                  identifier

  `jurisdiction`          String, nullable        Country/region

  `status`                String, nullable        Preserve source meaning

  `address`               String, nullable        Provider-supplied
                                                  address

  `industry`              String, nullable        Only if supported

  `website`               String, nullable        Only if supplied or
                                                  lawfully sourced

  `source_name`           String                  Data source

  `source_url`            String, nullable        Record/source link

  `source_updated_at`     DateTime, nullable      Provider timestamp

  `fetched_at`            DateTime                When FileSure retrieved
                                                  the data
  -----------------------------------------------------------------------

Do not treat `fetched_at` as the same as the source's update date. They
describe different events.

## 12. Key risks and mitigation

  -----------------------------------------------------------------------
  Risk                    Impact                  Mitigation
  ----------------------- ----------------------- -----------------------
  Provider has limited    Search misses companies Validate coverage
  geographic coverage                             before choosing;
                                                  communicate supported
                                                  jurisdictions

  Outdated or conflicting Users make poor         Show source and
  data                    decisions               timestamps; expose
                                                  conflicts rather than
                                                  silently guessing

  API quota or pricing    Service interruption or Monitor usage, cache
  changes                 cost increase           where permitted, and
                                                  define a provider
                                                  fallback strategy

  Provider downtime       Search becomes          Timeouts, bounded
                          unavailable             retries, graceful
                                                  errors, and status
                                                  monitoring

  Unauthorised data reuse Legal and commercial    Review provider terms
                          exposure                and applicable
                                                  privacy/data laws
                                                  before storage or
                                                  redistribution

  API key exposure        Provider account abuse  Keep secrets
                                                  server-side and rotate
                                                  compromised keys

  Poor search relevance   Users cannot find the   Normalise queries, use
                          right record            provider-supported
                                                  fuzzy search, and test
                                                  representative queries

  Overbuilding before     Slow delivery           Keep MVP focused and
  validation                                      prioritise user
                                                  feedback
  -----------------------------------------------------------------------

## 13. Success metrics

Measure whether FileSure is solving the user problem:

-   Search success rate: percentage of searches that return a useful
    match.
-   Time to first useful result.
-   Search-to-profile click-through rate.
-   Zero-result search rate.
-   Search API p50 and p95 latency.
-   Provider error and timeout rate.
-   Percentage of profiles with source and freshness metadata.
-   Repeat usage and saved-company usage after those features launch.
-   User-reported incorrect or outdated records.

Set numerical targets after collecting baseline data from a pilot rather
than choosing arbitrary targets.

## 14. Recommended build order

1.  Confirm target geography, company-data provider, and permitted use.
2.  Define the common company schema and API contract.
3.  Build the search and profile UI using mock data.
4.  Implement FastAPI search/profile endpoints.
5.  Integrate one provider through an adapter.
6.  Add source attribution, freshness, and robust error handling.
7.  Test the full search-to-profile journey.
8.  Deploy frontend and backend.
9.  Monitor real usage and improve relevance.
10. Add accounts, saved searches, exports, or additional providers based
    on feedback.

## 15. Final recommendation

Treat FileSure first as a **trustworthy company discovery and
information platform**, not as a broad business-intelligence system. Its
strongest initial value should come from three things:

1.  **Good search:** users can find the correct company with minimal
    effort.
2.  **Clear profiles:** users can understand the available company
    information quickly.
3.  **Transparent data:** users can see the source, freshness, and
    limitations of the information.

Start with one well-understood data provider, a React/TypeScript
frontend, and a FastAPI backend. Keep the provider integration behind a
stable adapter and add PostgreSQL only when persistence features require
it. This approach keeps the first release practical while leaving a
clear path toward a larger product.

---

<a id="turn-2"></a>
## Turn 2 — Modern SaaS Frontend UI/UX Design Specification

**Source:** `AI chat/FileSure_Frontend_UI_UX_Design_Specification.md`

### User
> Great roadmap. Now design the complete frontend UI/UX specification for FileSure—layout regions, visual hierarchy, typography, spacing, colors, cards/tables, and responsive design guidelines.

### Assistant

# FileSure – Modern SaaS Frontend UI/UX Design Specification

**Project:** FileSure – Company Search Application  
**Document:** Frontend UI/UX Design and React Component Architecture  
**Design direction:** Modern, minimal, professional SaaS  
**Version:** 1.0

## 1. UI/UX design vision

FileSure should look and feel like a professional business intelligence platform rather than a traditional company directory.

The interface should communicate:
1. **Trust:** Users should feel confident about the company information displayed.
2. **Simplicity:** Searching for a company should be effortless.
3. **Professionalism:** The application should suit entrepreneurs, analysts, investors and business professionals.

A good visual direction combines:
- Linear-style minimal navigation and visual hierarchy.
- Stripe-style information presentation and polished form controls.
- Business intelligence dashboards' structured tables, filters and data summaries.

Use these as design references, not as templates to copy.

## 2. Overall application layout

Use a consistent application shell across public and authenticated pages.

### Main layout regions
| Section | Purpose |
|---|---|
| Top navigation | Branding, account menu and notifications. |
| Sidebar | Main application navigation. |
| Main content | Search, results and company information. |
| Footer | Legal information, support and product links. |

Recommended desktop dimensions:
- Sidebar: 240–260px.
- Top navigation: 64–72px.
- Main content maximum width: approximately 1440px.
- Card radius: 10–12px.
- Input height: 44–48px.
- Button height: 40–44px.
- Card padding: 20–24px.

### Why this structure?
A persistent sidebar makes navigation predictable, a consistent top bar provides account access, and a flexible content area keeps pages uncluttered. On smaller screens, the sidebar can become a drawer without changing the page's core content structure.

## 3. Colour palette

Use a restrained blue-based palette. Blue is a familiar visual cue for reliability and professionalism, which suits a company information product.

| Token | Hex | Usage |
|---|---|---|
| Primary navy | `#183B73` | Branding, primary actions and important controls. |
| Accent blue | `#3978D5` | Links, active navigation and focus states. |
| Page background | `#F5F7FA` | Application background and secondary areas. |
| Surface | `#FFFFFF` | Cards, forms and content panels. |
| Primary text | `#253247` | Headings and important information. |
| Secondary text | `#64748B` | Metadata, descriptions and helper text. |
| Border | `#E2E8F0` | Dividers and input borders. |
| Success | `#16845B` | Active or successful states. |
| Error | `#D14343` | Errors and destructive actions. |
| Warning | `#B7791F` | Pending or attention states. |

Do not use colour alone to communicate company status. Include readable labels and ensure sufficient contrast.

## 4. Typography

**Recommended font: Inter.** It is readable at small sizes and works well for dashboards, tables and forms. Geist and Manrope are reasonable alternatives.

| Element | Size | Weight |
|---|---:|---:|
| Main page heading | 30–32px | 700 |
| Section heading | 22–24px | 600 |
| Card heading | 16–18px | 600 |
| Body text | 14–16px | 400 |
| Metadata | 12–13px | 400 |
| Buttons | 14px | 600 |

Typography principles:
- Use one primary font family.
- Keep headings short and meaningful.
- Use consistent weights and line heights.
- Use tabular numbers for identifiers and financial values where useful.
- Avoid tiny text in company profiles.

**Why it matters:** Users need to scan structured information quickly. A consistent type scale helps distinguish names, labels, values and supporting metadata.

## 5. Spacing and visual hierarchy

Use a spacing scale based on multiples of four.

| Token | Spacing | Usage |
|---|---:|---|
| XS | 4px | Icon gaps |
| SM | 8px | Compact spacing |
| MD | 16px | Standard padding |
| LG | 24px | Card spacing |
| XL | 32px | Section spacing |
| 2XL | 48px | Large content separation |
| 3XL | 64px | Hero section spacing |

Avoid excessive borders, heavy shadows and decorative elements that compete with company data. Use whitespace to group related information and separate sections.

## 6. Main pages and UI/UX design

### 6.1 Landing page — high priority
Recommended sections:
1. Header with logo and navigation.
2. Hero heading and short product description.
3. Prominent company search bar.
4. Popular search categories or examples.
5. Platform benefits.
6. How FileSure works.
7. Footer with legal and support links.

Suggested copy:

**Find the right company. Know the business.**

Search company information, explore business profiles and discover organizations through one simple platform.

Primary CTA: `Search Companies`  
Secondary CTA: `Explore Platform`

**Why:** Visitors should understand the product quickly. The search bar should be the most prominent element because it represents the core task.

### 6.2 Company search page — core feature
Recommended layout:
- Page heading: “Find companies”.
- Large search input.
- Optional search-type selector or automatic query detection.
- Filter panel.
- Result count and sorting controls.
- Company result list or table.
- Pagination or cursor-based loading.

A result should show enough information to distinguish records: company name, registration identifier, location, status and possibly industry.

Search UX should include:
- Debounced suggestions.
- Exact identifier matching.
- Clear filters.
- Loading skeletons.
- Helpful empty states.
- Recoverable error states.
- URL-based filter persistence.
- Keyboard support, including Enter and Escape.

**Why:** Search is the primary interaction. It should be fast, understandable and forgiving of incomplete queries.

### 6.3 Company details page — core feature
Suggested structure:

**Company header**
- Company name.
- Registration identifier.
- Company status.
- Industry.
- Save company action.

**Overview**
- Company type.
- Incorporation date.
- Registered address.
- Jurisdiction.

**Additional information**
- Directors and officers, if available and permitted.
- Financial details, if available and licensed.
- Related information.
- Source details and update date.

Use cards for logically related information instead of placing everything in one long table.

**Why:** Profiles should make key information easy to find and distinguish source-matched information from missing, stale or unverified information.

### 6.4 User dashboard — phase 2
Recommended widgets:
- Recently viewed companies.
- Saved companies.
- Recent searches.
- Account information.
- Usage summary, if limits apply.

**Why:** A dashboard supports recurring research, but it should not delay delivery of the core search experience.

### 6.5 Admin dashboard
Admin features:
- User management.
- Company record management.
- API integration status.
- Synchronization logs.
- Error monitoring.
- Reported data corrections.

Protect admin operations using server-side role authorization, not merely hidden frontend links.

## 7. Navigation design

Suggested navigation:

**Workspace**
- Company Search
- Saved Companies
- Recent Searches

**Account**
- My Profile
- Settings
- Help & Support

Recommendations:
- Keep the number of main items limited.
- Use recognizable Lucide icons.
- Highlight the active navigation item.
- Show tooltips for icon-only navigation.
- Use a collapsible sidebar on smaller screens.
- Put account and logout actions in the profile menu.

**Why:** Predictable navigation reduces cognitive load and helps users move between search, saved records and account features.

## 8. Search functionality UX

A search component should support:
- Search by company name or registration identifier.
- Optional search mode selection (All, Name, Identifier).
- Suggestions after a few characters.
- Debounced requests.
- Exact identifier matching before fuzzy name matches.
- Enter to submit and Escape to close suggestions.
- Clear query action.
- Suggestions showing company name and location.
- Helpful no-result messages.

Example interaction:
1. User types a company name.
2. Suggestions appear.
3. User selects a suggestion or submits the query.
4. Search results appear.
5. User opens a company profile.
6. Returning to results preserves the query and filters.

**Why:** Suggestions reduce typing effort, while identifier-first matching helps avoid confusion between similarly named companies.

## 9. Responsive design

Use a mobile-first approach.

| Device | Suggested width | Layout |
|---|---:|---|
| Mobile | Below 640px | Single column |
| Tablet | 640–1023px | Collapsible sidebar |
| Desktop | 1024–1439px | Full sidebar |
| Large desktop | 1440px+ | Full layout with wider content |

Mobile-specific behaviour:
- Replace the sidebar with a menu drawer.
- Make the search input full width.
- Show filters in a bottom sheet or expandable panel.
- Convert wide tables into company cards.
- Stack profile information vertically.
- Keep primary actions easy to reach.
- Avoid horizontal scrolling where possible.

**Why:** Users may search from a phone while travelling or researching a company. Mobile should be a first-class experience, not simply a squeezed desktop layout.

## 10. Buttons, forms and interaction design

| Component | Design recommendation |
|---|---|
| Primary button | Solid navy or blue |
| Secondary button | White with subtle border |
| Destructive button | Red |
| Search input | Light border and search icon |
| Dropdown | Rounded white surface |
| Card | White background and subtle border |
| Status badge | Soft semantic background plus text |
| Tooltip | Small neutral popup |

Support default, hover, focus, active, disabled, loading, error and success states. Provide visible keyboard focus, meaningful accessible labels and clear validation messages.

## 11. React component architecture

Use reusable, focused components. Keep data fetching and business logic separate from presentational components where practical.

### Suggested folder structure

```text
filesure/
├── public/
│   ├── images/
│   └── icons/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── search/page.tsx
│   │   ├── companies/[id]/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── login/page.tsx
│   │   └── admin/page.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── DashboardLayout.tsx
│   │   ├── search/
│   │   │   ├── SearchBar.tsx
│   │   │   ├── SearchFilters.tsx
│   │   │   ├── SearchResults.tsx
│   │   │   ├── CompanyCard.tsx
│   │   │   └── Pagination.tsx
│   │   ├── company/
│   │   │   ├── CompanyHeader.tsx
│   │   │   ├── CompanyOverview.tsx
│   │   │   ├── CompanyDetails.tsx
│   │   │   └── CompanyStatus.tsx
│   │   ├── dashboard/
│   │   │   ├── RecentSearches.tsx
│   │   │   └── SavedCompanies.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Card.tsx
│   │       ├── Badge.tsx
│   │       └── Modal.tsx
│   ├── hooks/
│   │   ├── useCompanySearch.ts
│   │   └── useDebounce.ts
│   ├── services/
│   │   ├── api.ts
│   │   └── companyService.ts
│   ├── types/
│   │   └── company.ts
│   └── styles/
│       └── globals.css
├── package.json
└── tsconfig.json
```

### Component hierarchy

```mermaid
flowchart TD
    A[FileSure App] --> B[Root Layout]
    B --> C[Header]
    B --> D[Dashboard Layout]
    D --> E[Sidebar]
    D --> F[Main Content]
    F --> G[Company Search Page]
    G --> H[Search Bar]
    G --> I[Search Filters]
    G --> J[Search Results]
    J --> K[Company Card]
    K --> L[Company Profile Page]
    L --> M[Company Header]
    L --> N[Company Overview]
    L --> O[Company Details]
```

### Example reusable React component

```tsx
interface Company {
  id: string;
  name: string;
  registrationNumber: string;
  location: string;
  status: "active" | "inactive";
}

interface CompanyCardProps {
  company: Company;
  onView: (id: string) => void;
}

export function CompanyCard({
  company,
  onView,
}: CompanyCardProps) {
  return (
    <article className="rounded-xl border bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-slate-900">
            {company.name}
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {company.registrationNumber}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {company.location}
          </p>
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-1
          text-xs font-medium text-emerald-700">
          {company.status}
        </span>
      </div>

      <button
        onClick={() => onView(company.id)}
        className="mt-4 text-sm font-semibold text-blue-700"
      >
        View company details
      </button>
    </article>
  );
}
```

This component separates data from presentation and exposes a simple callback. In production, format status labels for users and use Next.js links for navigation when appropriate.

## 12. Recommended frontend libraries

| Need | Recommendation | Reason |
|---|---|---|
| Framework | Next.js + React | Routing, rendering and ecosystem. |
| Language | TypeScript | Safer component and API contracts. |
| Styling | Tailwind CSS | Consistent, rapid UI development. |
| UI primitives | shadcn/ui or Radix UI | Accessible, composable controls. |
| Icons | Lucide React | Consistent lightweight icon set. |
| Forms | React Hook Form + Zod | Form state and schema validation. |
| Server state | TanStack Query | Caching, retries and request lifecycle. |
| Tables | TanStack Table | Sorting, filtering and pagination. |
| Charts | Recharts, only if needed | Dashboard visualizations. |
| Testing | Vitest and Playwright | Component and end-to-end coverage. |

Avoid installing multiple libraries that solve the same problem. Keep the design system small and consistent.

## 13. Frontend implementation roadmap

| Phase | Tasks | Deliverable |
|---|---|---|
| 1. Design foundation | Colour tokens, typography, spacing and wireframes. | Design system. |
| 2. Project setup | Next.js, TypeScript, Tailwind and component primitives. | Working frontend foundation. |
| 3. Shared layout | Header, sidebar, footer and responsive shell. | Application layout. |
| 4. Search interface | Search bar, suggestions, filters and result cards. | Search experience. |
| 5. Company profiles | Header, overview and details sections. | Profile experience. |
| 6. User features | Login, saved companies and recent searches. | User dashboard. |
| 7. API integration | Typed services, loading and error states. | Connected frontend. |
| 8. QA and refinement | Responsive, accessibility and end-to-end testing. | Release-ready UI. |

### Suggested MVP priority
Build in this order:
1. Landing page.
2. Search page.
3. Search result cards or table.
4. Company profile.
5. Responsive navigation.
6. Loading, empty and error states.
7. Authentication and saved companies.
8. Admin interface.

## 14. Accessibility and UX quality checklist

- Use semantic HTML landmarks and heading order.
- Make every action keyboard accessible.
- Provide visible focus indicators.
- Associate form labels and validation messages with inputs.
- Ensure text and controls have sufficient contrast.
- Announce asynchronous search results appropriately.
- Do not communicate status through colour alone.
- Support reduced-motion preferences.
- Make touch targets comfortably sized.
- Test with screen readers and keyboard-only navigation.

## 15. Final design recommendation

Build FileSure as a minimal, blue-and-white SaaS application with:
- A clear top navigation and collapsible sidebar.
- A prominent company search experience.
- Structured search results.
- Readable company profile cards.
- Consistent typography and spacing.
- Responsive layouts.
- Transparent source and freshness indicators.

The guiding principle should be **clarity over decoration**. The interface should help users find the correct company and understand its information with as little friction as possible.

Start with the search-to-profile journey. Once this feels fast, clear and trustworthy, expand into saved companies, dashboards and advanced business research features.

---

<a id="turn-3"></a>
## Turn 3 — React Component Architecture & State Strategy

**Source:** `AI chat/FileSure_React_Component_Architecture_Guide.md`

### User
> How should we structure the React component hierarchy, props/callback communication, and state management strategy for FileSure without overcomplicating it?

### Assistant

# FileSure – React Component Architecture Guide


## 5. How components communicate

React components usually communicate through:
1. **Props:** Parent passes data and callbacks to children.
2. **Callback props:** Child notifies parent about an interaction.
3. **Shared state:** Context or a state library shares information across distant components.
4. **URL state:** Search query, filters and pagination can be encoded in the URL.

For FileSure, use a simple unidirectional data flow:

```text
SearchPage (owns query, results and request state)
   |
   +--> SearchBar (receives query and onSearch)
   |
   +--> SearchFilters (receives filters and onChange)
   |
   +--> LoadingState / ErrorState / EmptyState
   |
   +--> SearchResults (receives companies and onSelect)
             |
             +--> CompanyCard (receives one company and onView)
```

A child should not reach into or directly modify a parent's state. It calls a callback supplied by the parent; the parent updates state and passes the new values down.

### Example: SearchBar to SearchPage

```tsx
<SearchBar
  onSearch={(query) => setQuery(query)}
  loading={loading}
/>
```

The SearchBar reports the submitted query. SearchPage owns the search operation and results. This keeps the input component reusable and independent of the API.

## 6. State management strategy

Not every state needs a global store. Choose the smallest state scope that works.

| State | Recommended location | Reason |
|---|---|---|
| Search input before submit | SearchBar local state | Only the input needs it. |
| Submitted query | SearchPage or URL | Controls the search request and can be shareable. |
| Search results | Search hook / TanStack Query | Server-owned data with caching and refetching. |
| Loading and error | Query state | Derived from the request lifecycle. |
| Selected filters | SearchPage or URL | Shared by filters and results. |
| Selected company | Route parameter | Direct links and browser navigation work. |
| Logged-in user | Auth context or auth library | Needed across protected pages. |
| Saved companies | Server state / query cache | Must persist across devices and sessions. |
| Modal open state | Owning component | Local UI state. |

### Recommended tools
- React `useState` and `useReducer` for local and page-level UI state.
- React Context for relatively stable app-wide state such as authenticated user and theme.
- TanStack Query for API/server state, caching, retries and invalidation.
- React Router or Next.js routing for page navigation and URL state.

Avoid placing every value in Context. Large, frequently changing global state can cause unnecessary rerenders and make dependencies harder to understand.

## 7. Example: SearchPage coordinating the components

This simplified example shows how a page can own the search state and pass data and callbacks to child components. It uses a placeholder service; replace it with the real API service.

```tsx
import { useState } from "react";
import SearchBar from "../components/search/SearchBar";
import SearchResults from "../components/search/SearchResults";
import LoadingState from "../components/feedback/LoadingState";
import ErrorState from "../components/feedback/ErrorState";

interface Company {
  id: string;
  name: string;
  registrationNumber: string;
  location: string;
  status: string;
}

export default function SearchPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(query: string) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/v1/companies?q=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error("Unable to search companies. Please try again.");
      }

      const result = await response.json();
      setCompanies(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">Find companies</h1>
        <p className="mt-1 text-gray-500">
          Search company names or registration identifiers.
        </p>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {loading && <LoadingState />}

      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={() => handleSearch("your previous query")}
        />
      )}

      {!loading && !error && companies.length > 0 && (
        <SearchResults
          companies={companies}
          onSelect={(id) => {
            window.location.href = `/companies/${id}`;
          }}
        />
      )}
    </main>
  );
}
```

**Production improvement:** Keep the last submitted query in state so retry uses the actual query, rather than the illustrative placeholder above. Prefer router navigation instead of assigning `window.location.href`. Also validate API response data at the boundary and handle the initial state separately from a completed search with zero results.

A more robust request lifecycle should distinguish:
- Not searched yet.
- Loading.
- Successful results.
- Successful empty results.
- Failed request.

This prevents the initial page from incorrectly showing “No companies found” before a user searches.

## 8. API service separation

Do not place repeated `fetch()` calls inside every visual component. Create a service module that owns API communication.

### `services/companyService.ts`

```tsx
export interface Company {
  id: string;
  name: string;
  registrationNumber: string;
  location: string;
  status: string;
}

export async function searchCompanies(
  query: string
): Promise<Company[]> {
  const response = await fetch(
    `/api/v1/companies?q=${encodeURIComponent(query)}`
  );

  if (!response.ok) {
    throw new Error("Company search failed");
  }

  const result: { data: Company[] } = await response.json();

  return result.data;
}
```

Then the page or a custom hook calls `searchCompanies(query)`.

**Why?**
- API logic is separate from UI.
- Provider or endpoint changes are easier to manage.
- Services can be unit tested.
- Components can use mock data in Storybook or tests.
- Error handling can be standardized.

For larger applications, add a shared API client for base URLs, authentication headers, timeouts and common error parsing.

## 9. Custom hooks for reusable logic

Custom hooks let you share stateful behaviour without duplicating it across components.

Example `useCompanySearch.ts`:

```tsx
import { useState } from "react";
import {
  searchCompanies,
  type Company,
} from "../services/companyService";

export function useCompanySearch() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function search(query: string) {
    setLoading(true);
    setError(null);

    try {
      const data = await searchCompanies(query);
      setCompanies(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Search failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return {
    companies,
    loading,
    error,
    search,
  };
}
```

The page can then use:

```tsx
const {
  companies,
  loading,
  error,
  search,
} = useCompanySearch();
```

For production search, TanStack Query is often preferable because it provides caching, request deduplication, cancellation patterns and query invalidation. If you use it, avoid duplicating the same server data in separate `useState` variables.

## 10. Component reusability principles

Follow these practices:

### Single responsibility
Each component should have one clear purpose. `SearchBar` should collect and submit a query, not fetch company records and render the results.

### Props instead of hardcoding
Pass company data and event handlers as props. Avoid embedding real company names or API responses inside reusable components.

### Composition
Build larger interfaces from smaller components. For example, `CompanyDetails` can compose `CompanyHeader`, `CompanyOverview` and `CompanyStatus`.

### Keep components focused
Extract a component when it has a clear responsibility, is repeated, or makes a parent difficult to understand. Do not split every small `<div>` into its own file.

### Typed contracts
Use TypeScript interfaces for props and shared data models. Keep API response types separate from display-specific types if they differ.

### Consistent UI primitives
Use shared `Button`, `Input`, `Card` and `Badge` components to maintain consistent styling and behaviour.

## 11. Suggested component testing strategy

| Component | Important tests |
|---|---|
| Navbar | Links render and mobile menu opens/closes. |
| SearchBar | Input updates, submit calls callback, blank query is rejected. |
| SearchResults | Correct cards render and selection callback fires. |
| CompanyCard | Correct company details and status appear. |
| CompanyDetails | Correct profile fields render and missing fields are handled. |
| LoadingState | Loading message or indicator is accessible. |
| ErrorState | Error message appears and retry callback works. |
| EmptyState | No-results guidance appears. |

Use React Testing Library with Vitest for component tests and Playwright for complete search-to-profile user journeys.

## 12. Common mistakes to avoid

1. Writing the whole application in one large `App.tsx`.
2. Repeating the same company card markup in several pages.
3. Making UI components call external APIs directly.
4. Passing too many unrelated props through many layers (prop drilling).
5. Putting every state variable into a global Context.
6. Mixing loading, empty and error states.
7. Using array indexes as keys when company IDs are available.
8. Ignoring request cancellation or out-of-order search responses.
9. Storing server data in several competing state stores.
10. Making components so generic that their props become difficult to understand.

## 13. Recommended implementation order

| Phase | Work | Expected result |
|---|---|---|
| 1 | Create project and folder structure | Organized React foundation |
| 2 | Define TypeScript company and API types | Consistent data contracts |
| 3 | Build Navbar and MainLayout | Shared application shell |
| 4 | Build SearchBar and SearchFilters | Search input experience |
| 5 | Build CompanyCard and SearchResults | Search result presentation |
| 6 | Build LoadingState, ErrorState and EmptyState | Consistent feedback |
| 7 | Build CompanyDetails and profile sections | Company profile experience |
| 8 | Add services and custom hooks | Separated data logic |
| 9 | Add routing and state management | Connected application |
| 10 | Test responsiveness and interactions | Maintainable release |

## 14. Final architecture recommendation

For FileSure, use a **feature-oriented component architecture with page-level orchestration**.

- Pages coordinate user journeys.
- Components render focused pieces of the interface.
- Props and callbacks connect parent and child components.
- Hooks encapsulate reusable stateful behaviour.
- Services communicate with the backend.
- TypeScript defines shared data contracts.
- Context is reserved for genuinely app-wide state.
- TanStack Query manages server data as the application grows.

The most important design rule is:

**Keep components responsible for presentation, keep API communication in services, and keep page-level workflows in pages or custom hooks.**

This structure will make FileSure easier to extend with advanced filters, saved companies, company comparisons, authentication and admin features without turning the frontend into a difficult-to-maintain codebase.

---

<a id="turn-4"></a>
## Turn 4 — Implementing Company Name & CIN Search in React

**Source:** `AI chat/filesure_company_search_implementation_guide.md`

### User
> Walk through implementing the company name and 21-character Indian CIN search workflow in React, including input handling, validation, and state transitions.

### Assistant

# FileSure: Implementing Company Search in React

This guide walks through implementing a robust company search feature for **FileSure** using React. Users can search for companies using either a **Company Name** or a **Corporate Identification Number (CIN)**.

---

## 1. Architecture & State Management

To provide a smooth user experience, the search component needs to track several distinct states. Using React's `useState` hook, we can manage:

*   `query` (`string`): The current value of the search input.
*   `results` (`Array`): The list of matching companies returned by the API.
*   `loading` (`boolean`): Indicates whether a search request is currently in progress.
*   `error` (`string | null`): Stores validation errors or network/API error messages.
*   `hasSearched` (`boolean`): Tracks whether the user has executed at least one valid search (essential for distinguishing the initial screen from a "No results found" state).

```jsx
const [query, setQuery] = useState('');
const [results, setResults] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [hasSearched, setHasSearched] = useState(false);
```

---

## 2. Capturing User Input

Use a **controlled input** inside a `<form>` element. Wrapping the input and button in a form ensures that users can trigger a search either by clicking the **Search** button or by pressing the **Enter** key.

```jsx
const handleInputChange = (e) => {
  setQuery(e.target.value);
  // Clear previous validation errors as soon as the user starts typing again
  if (error) setError(null);
};
```

---

## 3. Input Validation (Company Name vs. CIN)

Before making an API call, validate the input on the client side to prevent unnecessary network requests and guide the user.

### Understanding the Indian CIN Format
A valid Corporate Identification Number (CIN) is a **21-character alphanumeric string** structured as follows:
*   **1st character:** Listing status (`L` for Listed, `U` for Unlisted)
*   **Characters 2–6:** 5-digit industry code
*   **Characters 7–8:** 2-letter state code (e.g., `MH`, `DL`)
*   **Characters 9–12:** 4-digit year of incorporation
*   **Characters 13–15:** 3-letter company type (e.g., `PTC`, `PLC`)
*   **Characters 16–21:** 6-digit registration number

**CIN Regex:**
```js
const CIN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/i;
```

### Validation Helper Function
```js
const validateSearchQuery = (rawInput) => {
  const trimmed = rawInput.trim();

  // 1. Handle empty input
  if (!trimmed) {
    return {
      isValid: false,
      type: null,
      message: 'Please enter a Company Name or a 21-character CIN.',
    };
  }

  // 2. Check if the input looks like a CIN attempt (21 alphanumeric chars, no spaces)
  const isPotentialCin = /^[a-zA-Z0-9]{21}$/.test(trimmed);
  if (isPotentialCin) {
    if (CIN_REGEX.test(trimmed)) {
      return { isValid: true, type: 'CIN', value: trimmed.toUpperCase() };
    }
    return {
      isValid: false,
      type: 'CIN',
      message: 'Invalid CIN format. Example: L17110MH1973PLC019786',
    };
  }

  // 3. Validate as a Company Name (minimum 3 characters, basic allowed characters)
  if (trimmed.length < 3) {
    return {
      isValid: false,
      type: 'NAME',
      message: 'Please enter at least 3 characters to search by company name.',
    };
  }

  const NAME_REGEX = /^[a-zA-Z0-9\s&.,'()-]+$/;
  if (!NAME_REGEX.test(trimmed)) {
    return {
      isValid: false,
      type: 'NAME',
      message: 'Company name contains invalid special characters.',
    };
  }

  return { isValid: true, type: 'NAME', value: trimmed };
};
```

---

## 4. Triggering the Search

When the form is submitted:
1. Prevent the default browser page reload (`e.preventDefault()`).
2. Run `validateSearchQuery(query)`.
3. If invalid, set the `error` state and abort.
4. If valid, set `loading` to `true`, clear old errors, and call your backend API (passing both the query and detected search type if your API supports it).

```jsx
const handleSearch = async (e) => {
  e.preventDefault();

  const validation = validateSearchQuery(query);
  if (!validation.isValid) {
    setError(validation.message);
    setResults([]);
    setHasSearched(false);
    return;
  }

  setLoading(true);
  setError(null);
  setHasSearched(true);

  try {
    // Replace with your actual FileSure API endpoint
    const response = await fetch(
      `/api/companies/search?q=${encodeURIComponent(validation.value)}&type=${validation.type}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch company data. Please try again.');
    }

    const data = await response.json();
    setResults(data.companies || []);
  } catch (err) {
    setError(err.message || 'An unexpected error occurred.');
    setResults([]);
  } finally {
    setLoading(false);
  }
};
```

---

## 5. Handling Edge Cases

| Edge Case | How to Handle It |
| :--- | :--- |
| **Empty Input** | Trim whitespace before checking. If empty, block the API call and display an inline helper message (e.g., *"Please enter a Company Name or CIN."*). |
| **Invalid Search** | Catch malformed CINs (wrong length or pattern), overly short names (< 3 characters), or unsupported special characters. Show a clear, actionable error message with an example format. |
| **No Matching Company Found** | When `!loading && !error && hasSearched && results.length === 0`, display a dedicated empty state (e.g., *"No companies found matching '...'. Check the spelling or try searching by CIN."*). |
| **API / Network Failure** | Wrap `fetch` in a `try/catch` block. Display a user-friendly error banner and allow the user to retry without losing their typed input. |
| **Duplicate Requests** | Disable the search button while `loading` is `true` to prevent rapid double-clicks. |

---

## 6. Complete React Component Example

Below is a self-contained `CompanySearch.jsx` component ready to be integrated into FileSure.

```jsx
import React, { useState } from 'react';

const CIN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/i;
const NAME_REGEX = /^[a-zA-Z0-9\s&.,'()-]+$/;

function validateSearchQuery(rawInput) {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      isValid: false,
      type: null,
      message: 'Please enter a Company Name or a 21-character CIN.',
    };
  }

  if (/^[a-zA-Z0-9]{21}$/.test(trimmed)) {
    if (CIN_REGEX.test(trimmed)) {
      return { isValid: true, type: 'CIN', value: trimmed.toUpperCase() };
    }
    return {
      isValid: false,
      type: 'CIN',
      message: 'Invalid CIN format. Example: L17110MH1973PLC019786',
    };
  }

  if (trimmed.length < 3) {
    return {
      isValid: false,
      type: 'NAME',
      message: 'Please enter at least 3 characters to search by company name.',
    };
  }

  if (!NAME_REGEX.test(trimmed)) {
    return {
      isValid: false,
      type: 'NAME',
      message: 'Company name contains invalid special characters.',
    };
  }

  return { isValid: true, type: 'NAME', value: trimmed };
}

export default function CompanySearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    if (error) setError(null);
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    const validation = validateSearchQuery(query);
    if (!validation.isValid) {
      setError(validation.message);
      setResults([]);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/companies/search?q=${encodeURIComponent(validation.value)}&type=${validation.type}`
      );

      if (!response.ok) {
        throw new Error('Unable to fetch companies right now. Please try again.');
      }

      const data = await response.json();
      setResults(data.companies || []);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h2>FileSure Company Search</h2>
      <p>Search by Company Name or 21-character Corporate Identification Number (CIN).</p>

      {/* Search Form */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', marginBottom: '1rem' }}>
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          placeholder="e.g., Reliance Industries or L17110MH1973PLC019786"
          aria-label="Search by Company Name or CIN"
          style={{ flex: 1, padding: '10px', fontSize: '1rem' }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ padding: '10px 20px', fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Validation or API Error Message */}
      {error && (
        <div role="alert" style={{ color: '#b91c1c', background: '#fee2e2', padding: '10px', borderRadius: '4px', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {/* Loading Indicator */}
      {loading && <p>Searching FileSure database...</p>}

      {/* No Results State */}
      {!loading && !error && hasSearched && results.length === 0 && (
        <div style={{ padding: '16px', background: '#f3f4f6', borderRadius: '4px' }}>
          <strong>No matching company found</strong> for "{query.trim()}".
          <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: '#4b5563' }}>
            Please check the spelling or try searching with the 21-character CIN.
          </p>
        </div>
      )}

      {/* Results List */}
      {!loading && results.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {results.map((company) => (
            <li
              key={company.cin}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                padding: '12px',
                marginBottom: '10px',
              }}
            >
              <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{company.name}</div>
              <div style={{ fontSize: '0.9rem', color: '#4b5563', marginTop: '4px' }}>
                <strong>CIN:</strong> {company.cin} | <strong>Status:</strong> {company.status}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

---

<a id="turn-5"></a>
## Turn 5 — Frontend-Backend API Communication & Contracts

**Source:** `AI chat/filesure_frontend_backend_api_communication_guide.md`

### User
> Explain the full request-response lifecycle between the FileSure React frontend and backend search API—Fetch/Axios patterns, JSON response contracts, and error handling.

### Assistant

# FileSure: Frontend-Backend API Communication Guide

This guide explains how the **FileSure** React frontend communicates with the backend API using HTTP requests. It covers the complete request-response lifecycle, using `Fetch API` and `Axios` with `async/await`, parsing JSON responses, handling errors, and updating the React UI.

---

## 1. The Complete Request-Response Lifecycle

When a user searches for a company (by Name or CIN) in FileSure, the communication follows a predictable lifecycle:

1. **User Action:** The user submits a search query in the React UI (e.g., `L17110MH1973PLC019786`).
2. **Pre-Request State Update:** React sets `loading = true` and clears any previous `error` messages so the user sees immediate visual feedback (like a spinner).
3. **HTTP Request:** The frontend sends an HTTP `GET` request (using Fetch or Axios) to the backend API endpoint (e.g., `GET /api/companies/search?q=L17110MH1973PLC019786`).
4. **Backend Processing:** The backend receives the request, queries the database or external registry (like MCA), and formats the company data as JSON.
5. **HTTP Response:** The backend sends back an HTTP status code (e.g., `200 OK`, `404 Not Found`, `500 Internal Server Error`) along with a JSON body.
6. **Response Parsing & Error Checking:** The frontend checks if the request succeeded, parses the JSON payload, and catches any network or HTTP errors.
7. **UI State Update:** React updates its state (`results` or `error`) and sets `loading = false` in a `finally` block. React then re-renders the component to display the company details or an error message.

---

## 2. Expected JSON Response Format

Having a consistent JSON contract between the FileSure frontend and backend makes parsing and error handling much cleaner.

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "cin": "L17110MH1973PLC019786",
      "name": "RELIANCE INDUSTRIES LIMITED",
      "status": "Active",
      "incorporationDate": "1973-05-08",
      "state": "Maharashtra"
    }
  ]
}
```

**Error Response (`400 Bad Request` or `404 Not Found`):**
```json
{
  "success": false,
  "message": "No company found matching the provided CIN."
}
```

---

## 3. Making HTTP Requests: Fetch API vs. Axios

Both the built-in **Fetch API** and the **Axios** library work seamlessly with `async/await`.

### Option A: Using the Native Fetch API

The Fetch API is built into modern browsers—no extra packages are required. However, note one critical detail: **Fetch only rejects a promise on network failures**, not on HTTP error status codes like `404` or `500`. You must manually check `response.ok`.

```javascript
async function searchCompaniesWithFetch(query) {
  const url = `/api/companies/search?q=${encodeURIComponent(query)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
  });

  // Parse the JSON body (even for error responses, if the backend sends JSON)
  const payload = await response.json();

  // Manually handle non-2xx HTTP status codes
  if (!response.ok) {
    throw new Error(payload.message || `Request failed with status ${response.status}`);
  }

  return payload.data; // Returns the array of companies
}
```

### Option B: Using Axios

Axios is a popular HTTP client that automatically parses JSON responses and automatically throws an error for non-2xx status codes (`4xx` and `5xx`).

```javascript
import axios from 'axios';

// Create a reusable Axios instance with a base URL
const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Accept': 'application/json',
  },
});

async function searchCompaniesWithAxios(query) {
  try {
    const response = await apiClient.get('/companies/search', {
      params: { q: query }, // Automatically URL-encodes query parameters
    });

    // Axios automatically parses JSON into response.data
    return response.data.data;
  } catch (error) {
    // Distinguish between server errors, network errors, and timeouts
    if (error.response) {
      // Backend responded with a status code outside 2xx
      throw new Error(error.response.data?.message || 'Server returned an error.');
    } else if (error.request) {
      // Request was sent, but no response was received (e.g., offline or server down)
      throw new Error('Network error. Please check your internet connection.');
    } else {
      // Something went wrong while setting up the request
      throw new Error(error.message || 'An unexpected error occurred.');
    }
  }
}
```

---

## 4. Putting It Together in React (`async/await`, State, and UI Updates)

Here is how `async/await`, error handling, and React state work together inside a FileSure component to manage the full lifecycle and update the UI cleanly.

```jsx
import React, { useState } from 'react';

export default function CompanySearchAPI() {
  const [query, setQuery] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    // 1. Pre-request state: show loading, clear old errors
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      // 2. Send HTTP GET request
      const response = await fetch(
        `/api/companies/search?q=${encodeURIComponent(trimmedQuery)}`
      );

      // 3. Parse JSON response
      const result = await response.json();

      // 4. Check HTTP status
      if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch company information.');
      }

      // 5. Update state with returned company data
      setCompanies(result.data || []);
    } catch (err) {
      // 6. Handle network or server errors
      setError(err.message || 'Unable to connect to the server.');
      setCompanies([]);
    } finally {
      // 7. Always turn off loading indicator when finished
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter Company Name or CIN"
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Loading State */}
      {loading && <p>Fetching company details from FileSure...</p>}

      {/* Error State */}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {/* Empty State */}
      {!loading && !error && hasSearched && companies.length === 0 && (
        <p>No companies found matching "{query}".</p>
      )}

      {/* Success State: Render Company Information */}
      {!loading && companies.length > 0 && (
        <ul>
          {companies.map((company) => (
            <li key={company.cin}>
              <h3>{company.name}</h3>
              <p>CIN: {company.cin}</p>
              <p>Status: {company.status}</p>
              <p>State: {company.state}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

---

## 5. Best Practices for FileSure API Communication

* **Use `try / catch / finally`:** Always put `setLoading(false)` inside the `finally` block so the UI never gets stuck in a loading state if an error occurs.
* **Cancel Stale Requests (`AbortController`):** If you later implement live search (search-as-you-type), use `AbortController` to cancel previous in-flight requests so an older, slower response doesn't overwrite a newer one.
* **Use Environment Variables for Base URLs:** Store your backend URL in `.env` (e.g., `VITE_API_BASE_URL` or `REACT_APP_API_BASE_URL`) so you can easily switch between local development and production servers.
* **Never Expose Sensitive Data:** Keep API keys for third-party registries (like MCA or corporate data providers) strictly on the backend, never in the React frontend.

---

<a id="turn-6"></a>
## Turn 6 — Search UX Reliability & State Lifecycle Hardening

**Source:** `AI chat/filesure_ux_reliability_guide.md`

### User
> How do we harden the search UI so every edge case—idle, validating, loading, empty, malformed CIN, and network failures—is handled reliably?

### Assistant

# FileSure: Improving Reliability & User Experience in React

Building a reliable search interface in React requires treating the UI as a set of mutually exclusive states rather than only designing for the "happy path" where data arrives instantly. For **FileSure**, every search moves through a clear lifecycle: **Idle → Validating → Loading → Success, Empty, or Error**.

---

## 1. Core State Design & Implementation Patterns

### Managing State with `useState`
Keep input state, validation feedback, network status, and results cleanly separated so one state transition never leaves stale UI behind:

* **`query`**: The controlled input value.
* **`companies`**: The array of matching company records returned by the API.
* **`isLoading`**: Tracks whether an HTTP request is currently in flight.
* **`validationError`**: Client-side input feedback (e.g., malformed CIN or empty input).
* **`apiError`**: Server or network failure messages (e.g., `500` error, offline network).
* **`hasSearched`**: Distinguishes the initial screen (before the user submits anything) from a completed search that returned zero matches.

### Input Validation (Before the API Call)
Validate user input synchronously inside your submit handler before triggering `fetch`. For FileSure, you should handle both **company names** and **21-character Corporate Identification Numbers (CIN)**:

```javascript
const CIN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;

function validateSearchInput(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return "Please enter a company name or 21-character CIN.";
  }

  // If the user enters a 21-character alphanumeric string without spaces, validate as CIN
  if (/^[A-Za-z0-9]{21}$/.test(trimmed)) {
    if (!CIN_REGEX.test(trimmed.toUpperCase())) {
      return "Invalid CIN format. Expected format: e.g., L17110MH1973PLC019786.";
    }
    return null;
  }

  if (trimmed.length < 3) {
    return "Enter at least 3 characters to search by company name.";
  }

  return null;
}
```

### Loading Indicators
When a request begins, set `isLoading` to `true`, clear any previous `apiError`, and disable the search button to prevent duplicate submissions. Use a spinner for quick lookups or skeleton cards for multi-field company results to prevent layout shifts. Adding `role="status"` and `aria-live="polite"` ensures screen readers announce the loading state.

### API Error Messages with `async/await` and `try/catch`
The native `fetch` API only rejects on network failures (such as offline connections or CORS blocks)—it does **not** throw on HTTP `404` or `500` responses. Always check `response.ok` explicitly and map technical failures to clear, actionable messages with a **Retry** option. Use `finally` to guarantee `isLoading` resets to `false` whether the request succeeds or fails.

### Empty States
An empty array (`[]`) from a `200 OK` response is **not** an error—it means the backend worked properly, but no company matched the query. Guard your empty state with `hasSearched && companies.length === 0` so users don't see "No companies found" the moment the page loads. Include helpful next steps, such as checking the CIN spelling or searching by a shorter company name.

### Conditional Rendering Order
Always evaluate UI states in a strict hierarchy: **Loading → Error → Idle → Empty → Success**. Checking `isLoading` first prevents a common bug where a previous error banner or an empty state flashes while a new request is still running. Extracting the results view into a helper function with early `if` returns keeps JSX clean and readable.

---

## 2. Complete React Implementation (`CompanySearch.jsx`)

```jsx
import React, { useState } from "react";

const CIN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;

function validateInput(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return "Please enter a company name or 21-character CIN.";
  }
  if (/^[A-Za-z0-9]{21}$/.test(trimmed) && !CIN_REGEX.test(trimmed.toUpperCase())) {
    return "Invalid CIN format. Example: L17110MH1973PLC019786.";
  }
  if (trimmed.length < 3) {
    return "Please enter at least 3 characters to search.";
  }
  return null;
}

export default function CompanySearch() {
  const [query, setQuery] = useState("");
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const executeSearch = async (searchTerm) => {
    setIsLoading(true);
    setApiError("");
    setValidationError("");

    try {
      const response = await fetch(
        `/api/v1/companies/search?q=${encodeURIComponent(searchTerm.trim())}`
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Too many requests. Please wait a moment and try again.");
        }
        if (response.status >= 500) {
          throw new Error("FileSure servers are temporarily unavailable. Please retry shortly.");
        }
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.message || `Search failed (Error ${response.status}).`);
      }

      const data = await response.json();
      setCompanies(Array.isArray(data.results) ? data.results : []);
      setHasSearched(true);
    } catch (err) {
      // Distinguish offline/network failures from thrown HTTP errors
      if (err.name === "TypeError") {
        setApiError("Unable to reach the server. Check your internet connection and retry.");
      } else {
        setApiError(err.message || "An unexpected error occurred.");
      }
      setCompanies([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errorMsg = validateInput(query);
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }
    executeSearch(query);
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    if (validationError) setValidationError(""); // Clear error as soon as user edits
  };

  // Conditional rendering with strict state priority: Loading -> Error -> Idle -> Empty -> Success
  const renderContent = () => {
    if (isLoading) {
      return (
        <div role="status" aria-live="polite" className="state-box">
          <p>Searching corporate registry for "{query.trim()}"...</p>
        </div>
      );
    }

    if (apiError) {
      return (
        <div role="alert" className="state-box error-box">
          <p>{apiError}</p>
          <button type="button" onClick={() => executeSearch(query)}>
            Retry Search
          </button>
        </div>
      );
    }

    if (!hasSearched) {
      return (
        <div className="state-box idle-box">
          <p>Search by registered company name or 21-character CIN to view filing records.</p>
        </div>
      );
    }

    if (companies.length === 0) {
      return (
        <div className="state-box empty-box">
          <p>No matching company found for "{query.trim()}".</p>
          <p>Double-check the CIN or try searching with a shorter company name.</p>
        </div>
      );
    }

    return (
      <ul className="results-list">
        {companies.map((company) => (
          <li key={company.cin} className="company-card">
            <h3>{company.name}</h3>
            <p>
              <strong>CIN:</strong> {company.cin} &middot; <strong>Status:</strong> {company.status}
            </p>
            <p>{company.registeredAddress}</p>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <section aria-label="FileSure Company Search">
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="company-search-input">Company Name or CIN</label>
        <div>
          <input
            id="company-search-input"
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="e.g., Infosys or L85110KA1981PLC013115"
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? "search-validation-error" : undefined}
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Searching..." : "Search"}
          </button>
        </div>

        {validationError && (
          <p id="search-validation-error" role="alert" className="validation-text">
            {validationError}
          </p>
        )}
      </form>

      <div className="results-container">{renderContent()}</div>
    </section>
  );
}
```

---

## 3. Why Handling These States Matters in Production

Local development hides most frontend failure modes because localhost APIs respond in milliseconds and rarely fail. In production, explicit state handling directly determines reliability and user trust:

| Concern | Without Proper State Handling | With Explicit State Handling |
| :--- | :--- | :--- |
| **Perceived Performance** | Blank screens make slow requests look like a frozen or broken app. | Loading indicators confirm the request is in progress and reduce user frustration. |
| **Request Safety** | Users repeatedly click "Search," triggering duplicate API calls and race conditions. | Disabled buttons and client-side validation block malformed or redundant traffic before it hits your backend. |
| **Data Trust & Clarity** | Users cannot tell if a blank list means "no company exists" or "the server crashed." | Separate error and empty states give clear, honest feedback—critical for compliance and corporate data apps like FileSure. |
| **Error Recovery** | Silent failures force users to refresh the entire page or abandon the workflow. | Actionable error banners with a **Retry** button let users recover in one click without losing their query. |

As FileSure grows, you can scale this pattern further by adding an `AbortController` to cancel stale requests if a user triggers a new search, or adopting a data-fetching library like TanStack Query (React Query) to automate caching, retries, and background refetching.

---

<a id="turn-7"></a>
## Turn 7 — Testing, Mocking & Debugging Strategy

**Source:** `AI chat/filesure_testing_debugging_strategy.md`

### User
> Give us a practical testing and debugging strategy for FileSure covering Vitest/React Testing Library, API mocking, responsive E2E checks, and DevTools debugging.

### Assistant

# FileSure: Testing & Debugging Strategy for React

A solid testing and debugging strategy ensures that **FileSure** remains accurate, resilient, and user-friendly as new features are added. This guide covers how to test every layer of the company search feature, handle responsive layouts, and diagnose common frontend bugs using Browser DevTools and React Developer Tools.

---

## 1. Testing Stack Recommendations

For a modern React application like FileSure, combine three layers of testing:

* **Unit & Integration Testing:** **Vitest** (or **Jest**) + **React Testing Library (RTL)** + **@testing-library/user-event** to test components the way users actually interact with them.
* **API Mocking:** **Mock Service Worker (MSW)** or `vi.fn()` / `jest.spyOn(global, 'fetch')` to simulate backend responses without hitting live corporate registries.
* **End-to-End (E2E) & Responsive Testing:** **Playwright** or **Cypress** to test full user flows and viewport layouts in real browsers.

---

## 2. What to Test & Practical Examples

### A. Input Validation
Verify that invalid inputs are caught on the client side and **never** trigger an unnecessary API call.

* **Empty or whitespace-only input:** Shows a required-field message.
* **Short company name (< 3 chars):** Prompts the user for more characters.
* **Malformed 21-character CIN:** Displays an example of a valid CIN format.
* **Valid input:** Clears any previous validation error and triggers the search.

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CompanySearch from "./CompanySearch";

describe("CompanySearch - Input Validation", () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it("shows an error and blocks API call when input is empty", async () => {
    const user = userEvent.setup();
    render(<CompanySearch />);

    await user.click(screen.getByRole("button", { name: /search/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/please enter a company name or 21-character cin/i);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("rejects an invalid 21-character CIN format", async () => {
    const user = userEvent.setup();
    render(<CompanySearch />);

    await user.type(screen.getByLabelText(/company name or cin/i), "123456789012345678901");
    await user.click(screen.getByRole("button", { name: /search/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/invalid cin format/i);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
```

### B. Company Search Functionality & API Responses
Mock a successful JSON response and verify that the frontend sends the properly encoded query and renders the returned company details.

```jsx
it("fetches and displays matching companies on a valid search", async () => {
  const user = userEvent.setup();
  global.fetch = vi.fn().mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      results: [
        {
          cin: "L17110MH1973PLC019786",
          name: "RELIANCE INDUSTRIES LIMITED",
          status: "Active",
          registeredAddress: "Mumbai, Maharashtra",
        },
      ],
    }),
  });

  render(<CompanySearch />);

  await user.type(screen.getByLabelText(/company name or cin/i), "Reliance");
  await user.click(screen.getByRole("button", { name: /search/i }));

  // Wait for async UI update
  expect(await screen.findByText("RELIANCE INDUSTRIES LIMITED")).toBeInTheDocument();
  expect(screen.getByText(/L17110MH1973PLC019786/)).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith("/api/v1/companies/search?q=Reliance");
});
```

### C. Loading States
To test loading indicators reliably, return a **pending Promise** that you resolve manually so you can assert the UI while the request is in flight.

```jsx
it("displays a loading indicator and disables the button while fetching", async () => {
  const user = userEvent.setup();
  let resolveFetch;
  global.fetch = vi.fn(
    () =>
      new Promise((resolve) => {
        resolveFetch = resolve;
      })
  );

  render(<CompanySearch />);

  await user.type(screen.getByLabelText(/company name or cin/i), "Infosys");
  await user.click(screen.getByRole("button", { name: /search/i }));

  // Assert loading state
  expect(screen.getByRole("status")).toHaveTextContent(/searching corporate registry/i);
  expect(screen.getByRole("button", { name: /searching/i })).toBeDisabled();

  // Resolve the request and verify loading disappears
  resolveFetch({ ok: true, json: async () => ({ results: [] }) });
  expect(await screen.findByText(/no matching company found/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /search/i })).toBeEnabled();
});
```

### D. Error States & Empty States
Test both HTTP failures (`500`, `429`) and network failures (`TypeError`), as well as the **Retry** button.

```jsx
it("shows a friendly error message and allows retrying on server failure", async () => {
  const user = userEvent.setup();
  global.fetch = vi.fn().mockResolvedValueOnce({
    ok: false,
    status: 500,
    json: async () => ({ message: "Internal Server Error" }),
  });

  render(<CompanySearch />);

  await user.type(screen.getByLabelText(/company name or cin/i), "Tata");
  await user.click(screen.getByRole("button", { name: /search/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(/temporarily unavailable/i);
  expect(screen.getByRole("button", { name: /retry search/i })).toBeInTheDocument();
});
```

---

## 3. Testing Responsive Layouts

FileSure users may look up companies on desktops, tablets, or mobile phones. Test across standard breakpoints:

* **Mobile:** `375px × 667px` (iPhone SE) and `390px × 844px`
* **Tablet:** `768px × 1024px`
* **Desktop:** `1280px × 800px` and `1440px × 900px`

### What to Check:
1. **No horizontal overflow:** Long company names or 21-character CINs should wrap cleanly (`overflow-wrap: break-word`) rather than pushing the page wider than the viewport.
2. **Touch targets:** Search inputs and buttons should be at least `44px × 44px` on mobile.
3. **Form layout:** The search input and button should stack vertically on narrow mobile screens if needed.
4. **Automated viewport check (Playwright example):**
   ```js
   test("renders search form cleanly on mobile", async ({ page }) => {
     await page.setViewportSize({ width: 375, height: 667 });
     await page.goto("http://localhost:5173");
     const hasHorizontalScroll = await page.evaluate(
       () => document.documentElement.scrollWidth > document.documentElement.clientWidth
     );
     expect(hasHorizontalScroll).toBe(false);
   });
   ```

---

## 4. Common Frontend Bugs in Search Applications

| Bug | Root Cause | Fix |
| :--- | :--- | :--- |
| **Stuck Loading Spinner** | `setIsLoading(false)` is only called in the `try` block, not when an error is thrown. | Always place `setIsLoading(false)` inside a `finally` block. |
| **Unhandled 404 / 500 Errors** | Assuming `fetch()` automatically rejects on HTTP error codes. | Explicitly check `if (!response.ok) throw new Error(...)`. |
| **Race Conditions (Stale Results)** | User searches "Tata", then quickly searches "Infosys". The slower "Tata" response arrives last and overwrites "Infosys". | Use `AbortController` to cancel previous in-flight requests or disable the input while loading. |
| **CORS Errors in Development** | React (`localhost:5173`) calls Backend (`localhost:5000`) without proper headers. | Configure CORS headers on the backend or set up a dev proxy in `vite.config.js` / `package.json`. |
| **List Rendering Glitches** | Using array index (`key={index}`) instead of a unique identifier. | Always use `key={company.cin}`. |
| **Blank Screen on Unexpected JSON** | Backend returns `null` or `{ data: [] }` instead of `{ results: [] }`, causing `.map()` to crash. | Guard with `Array.isArray(data.results) ? data.results : []`. |

---

## 5. Debugging with Browser DevTools & React Developer Tools

### Browser Developer Tools (`F12` / `Cmd + Option + I`)

* **Network Tab (Most important for API bugs):**
  * Filter by **Fetch/XHR** to inspect `/api/v1/companies/search` calls.
  * Check the **Status Code** (`200`, `400`, `404`, `500`), **Request URL** (verify query parameters are properly encoded), and **Response / Preview** tab (verify the exact JSON keys).
  * Use **Network Throttling** (set to *Slow 3G* or *Offline*) to visually test your loading indicators and offline error messages.
* **Console Tab:**
  * Catch uncaught JavaScript exceptions, CORS blocks, and React warnings (such as missing `key` props or invalid DOM nesting).
* **Sources Tab:**
  * Set **Breakpoints** inside `handleSubmit` or `executeSearch` to step through line-by-line and inspect variable values (`query`, `response.status`, `data`) in real time.
* **Elements Tab & Device Toolbar (`Ctrl/Cmd + Shift + M`):**
  * Inspect CSS box models, test responsive breakpoints, and simulate touch interactions.

### React Developer Tools (Browser Extension)

* **Components Tab:**
  * Select `<CompanySearch />` in the component tree to inspect live **Hooks (`State`)** values (`query`, `isLoading`, `apiError`, `companies`, `hasSearched`).
  * **Live-edit state:** You can manually toggle `isLoading` to `true` or type a fake string into `apiError` right inside React DevTools to preview and style your loading/error states without even triggering a real API failure.
* **Profiler Tab:**
  * Record a search interaction to see which components re-render on every keystroke.
  * If typing in the search bar causes heavy, unrelated sibling components to re-render, isolate the search input state into its own child component or memoize expensive result lists with `React.memo`.

---

<a id="turn-8"></a>
## Turn 8 — Senior Frontend Engineering Architecture Review

**Source:** `AI chat/filesure_senior_frontend_engineering_review.md`

### User
> Review this React search architecture like a senior frontend engineer. What upgrades are needed around custom hooks, TypeScript, AbortController race-condition safety, accessibility, and performance before production?

### Assistant

# FileSure: Senior Frontend Engineering Review

This review evaluates the **FileSure** company search application from a production software engineering perspective. While a single-component React search implementation works well for an MVP, scaling FileSure into a reliable, maintainable, and high-traffic corporate lookup platform requires targeted improvements across architecture, performance, accessibility, and API resilience.

---

## 1. Component Architecture & Code Readability

### Current State
All concerns—input state, CIN/name validation, HTTP fetching, error handling, and result rendering—live inside a single `CompanySearch.jsx` component.

### Recommended Improvements
* **Extract a Custom Hook (`useCompanySearch`):** Move all API state (`companies`, `isLoading`, `apiError`, `hasSearched`) and fetching logic out of the UI component into a dedicated hook.
* **Decompose into Presentational Components:** Split the UI into focused, reusable pieces:
  * `SearchBar.jsx` (controlled input, submit button, inline validation error)
  * `CompanyCard.jsx` (renders a single company's CIN, name, status badge, and address)
  * `SearchStateBanner.jsx` (handles loading skeletons, empty states, and retryable error states)
* **Centralize Validation & Constants:** Move `CIN_REGEX`, `NAME_REGEX`, and `validateSearchQuery()` into `src/utils/validation.js` so they can be unit-tested independently and reused across other forms.
* **Adopt TypeScript (`.tsx`):** Define strict interfaces for `Company`, `SearchResponse`, and `ValidationResult`.

### Why It Matters in Production
Separating **business logic** from **presentation** makes the codebase easier to onboard new engineers onto, dramatically simplifies unit testing, and prevents regressions when redesigning the UI or changing the backend API contract.

---

## 2. API Handling & Data Fetching Resilience

### Current State
Direct `fetch()` calls inside an event handler with manual `useState` flags.

### Recommended Improvements
* **Cancel In-Flight Requests (`AbortController`):** If a user triggers a new search before the previous one finishes, abort the old request to prevent **race conditions** (where a slower, older response overwrites newer results).
  ```javascript
  const controllerRef = useRef(null);

  const executeSearch = async (term) => {
    controllerRef.current?.abort();
    controllerRef.current = new AbortController();

    const response = await fetch(`/api/v1/companies/search?q=${encodeURIComponent(term)}`, {
      signal: controllerRef.current.signal,
    });
    // ...
  };
  ```
* **Adopt TanStack Query (React Query):** Replace manual `fetch` + `useState` boilerplate with `useQuery`. It gives you automatic **caching** (searching the same CIN twice is instant), **request deduplication**, **automatic retries with exponential backoff**, and built-in stale-while-revalidate behavior.
* **Create a Dedicated API Client Layer:** Centralize base URLs, default headers, timeouts, and error normalization in `src/services/companyApi.js` instead of hardcoding `fetch` URLs inside components.

### Why It Matters in Production
Real-world networks are flaky. Caching reduces load and costs on your backend (especially if you pay per call to third-party corporate registries like MCA), while `AbortController` guarantees users never see mismatched company data.

---

## 3. Performance Optimization

### Recommended Improvements
* **Debounced Live Search (Optional UX Upgrade):** If you add search-as-you-type autocomplete, debounce input by `300ms–400ms` so you don't fire an API request on every keystroke.
* **Pagination or Infinite Scroll:** Corporate name searches (e.g., `"India"`, `"Tech"`, `"Solutions"`) can match thousands of companies. Never render hundreds of DOM nodes at once—paginate results (`page=1&limit=20`) or virtualize long lists with `@tanstack/react-virtual`.
* **Isolate Input State:** Keep the `query` state inside `SearchBar` (or memoize the results list with `React.memo`) so typing a single character doesn't force the entire results list to re-render.
* **Code Splitting:** Lazy-load secondary routes (such as a detailed Company Filing Profile page) using `React.lazy()` and `Suspense` to keep the initial bundle small and fast on mobile networks.

### Why It Matters in Production
Fast Time to Interactive (TTI) and smooth typing directly impact user retention, especially for users accessing FileSure on mid-range mobile devices or slower cellular connections.

---

## 4. Accessibility (a11y)

### Recommended Improvements
* **Semantic Landmarks & Roles:** Wrap the search bar in `<form role="search">`, use `<main>` for the primary content, and ensure headings follow a strict hierarchy (`<h1>` → `<h2>` → `<h3>`).
* **Screen Reader Announcements:** Use `aria-live="polite"` on result counts (e.g., *"Showing 12 companies matching Reliance"*) and loading indicators, and `role="alert"` on error messages so assistive technologies announce state changes automatically.
* **Keyboard Navigation:** Ensure all interactive elements (clear button, retry button, company cards) are reachable via `Tab`, have visible `:focus-visible` outlines, and support `Escape` to clear the search input.
* **Color Contrast:** Verify that status badges (e.g., *Active*, *Strike Off*, *Under Liquidation*) and error text meet **WCAG 2.1 AA** contrast ratios (at least `4.5:1` for normal text) and don't rely solely on color to convey meaning.

### Why It Matters in Production
Accessibility is both a legal/compliance standard in many enterprise procurement processes and a usability multiplier—keyboard shortcuts and clear visual hierarchy benefit power users (like CAs, lawyers, and compliance officers) just as much as screen-reader users.

---

## 5. Responsiveness & User Experience (UX)

### Recommended Improvements
* **URL-Synced Search State:** Sync the search query to the URL query string (e.g., `/search?q=L17110MH1973PLC019786`) using `useSearchParams`. This allows users to **bookmark results**, **share links** with colleagues, and use the browser **Back/Forward** buttons naturally.
* **Skeleton Loaders Over Spinners:** Replace plain `"Searching..."` text with skeleton cards that match the dimensions of `CompanyCard` to eliminate Cumulative Layout Shift (CLS).
* **Quick-Copy CIN & Clear Button:** Add a one-click **Copy CIN** button on each result card and an `×` clear button inside the search input.
* **Responsive Typography & Wrapping:** Ensure 21-character CINs use a monospace font (`font-family: monospace`) for easy scanning and wrap cleanly on `320px–375px` viewports without causing horizontal scrolling.

### Why It Matters in Production
URL-synced state and copy-to-clipboard conveniences turn a basic search box into a professional research tool that fits seamlessly into daily compliance workflows.

---

## 6. Potential Technical Limitations

1. **Client-Side Validation Is Not Security:** Regex validation in React improves UX, but the backend **must** independently validate, sanitize, and rate-limit all queries to prevent abuse or injection attacks.
2. **Third-Party Registry Rate Limits & Downtime:** If FileSure relies on upstream government or corporate data APIs (like MCA), sudden rate limits or slow responses can degrade the frontend experience unless the backend implements caching and queuing.
3. **Client-Side Rendering (CSR) & SEO:** A standard Vite/CRA Single Page Application renders content in the browser. If FileSure later wants individual company profile pages to rank on Google Search, CSR alone may limit SEO performance compared to Server-Side Rendering (SSR) or Static Site Generation (SSG).
4. **Fuzzy Matching Limitations:** Exact string matching fails when users type `"Reliance Ind"` instead of `"RELIANCE INDUSTRIES LIMITED"`. Full-text search and typo tolerance must be handled on the backend (e.g., PostgreSQL `pg_trgm`, Elasticsearch, or Meilisearch).

---

## 7. Future Enhancements Roadmap

* **Phase 1 — Core Polish:** Migrate to TypeScript, adopt TanStack Query, sync search queries to the URL, and add recent search history (stored in `localStorage`).
* **Phase 2 — Power-User Filtering:** Add filters for **Company Status** (*Active*, *Strike Off*), **State/ROC**, **Company Class** (*Private*, *Public*, *OPC*), and **Year of Incorporation**.
* **Phase 3 — Company Detail Views & Exports:** Build dedicated `/company/:cin` pages showing directors, charges, and filing history, plus one-click **CSV / PDF export** of search results.
* **Phase 4 — Observability & Scale:** Integrate error monitoring (**Sentry**) and web analytics/Core Web Vitals tracking (**Vercel Analytics** or **PostHog**) to catch production errors and measure real-world search latency.

---

<a id="turn-9"></a>
## Turn 9 — GitHub & Vercel Production Deployment Guide

**Source:** `AI chat/filesure_github_vercel_deployment_guide.md`

### User
> Everything looks ready—walk me through preparing the GitHub repository, .gitignore, SPA routing config, and deploying FileSure cleanly to Vercel.

### Assistant

# FileSure: GitHub & Vercel Deployment Guide

Deploying **FileSure** with GitHub and Vercel connects your source repository directly to Vercel’s global CDN, turning every Git push into a reproducible build and live HTTPS URL.

---

## 1. Preparing the GitHub Repository

Before connecting to Vercel, make sure your local React project is cleanly structured and pushed to GitHub.

1. **Verify `package.json` scripts:** Ensure your build script runs cleanly locally without errors.
   ```json
   {
     "scripts": {
       "dev": "vite",
       "build": "vite build",
       "preview": "vite preview"
     }
   }
   ```
   Run `npm run build` locally first—if it fails on your machine, it will fail on Vercel.

2. **Add a proper `.gitignore`:** Never commit `node_modules/`, build outputs (`dist/` or `build/`), or local environment files (`.env`, `.env.local`).
   ```text
   node_modules/
   dist/
   build/
   .env
   .env.local
   ```

3. **Configure SPA routing (if using React Router):** Add a `vercel.json` file at the root of your frontend directory so direct visits or refreshes on routes like `/company/L85110KA1981PLC013115` don't return a `404 Not Found` error:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

4. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "chore: prepare FileSure frontend for Vercel deployment"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<filesure-repo>.git
   git push -u origin main
   ```

---

## 2. Connecting GitHub to Vercel & Build Configuration

1. Log in to [Vercel](https://vercel.com) using your GitHub account.
2. Click **Add New → Project** and select your FileSure repository from the **Import Git Repository** list. (If it doesn't appear, click **Adjust GitHub App Permissions** to grant Vercel access to that specific repository.)
3. **Configure Project Settings:**
   * **Root Directory:** If FileSure is a monorepo with separate `frontend/` and `backend/` folders, click **Edit** next to Root Directory and select `frontend`. Leave it as `./` if the React app sits at the repository root.
   * **Framework Preset:** Vercel automatically detects **Vite** or **Create React App**.

| Setting | Vite (Recommended) | Create React App (CRA) |
| :--- | :--- | :--- |
| **Build Command** | `npm run build` | `npm run build` |
| **Output Directory** | `dist` | `build` |
| **Install Command** | `npm install` | `npm install` |
| **Env Variable Prefix** | `VITE_` | `REACT_APP_` |

---

## 3. Environment Variables & Production Deployment

Your React frontend needs to know the live URL of your FileSure backend API rather than `http://localhost:5000`.

1. In the Vercel import screen (or later under **Project Settings → Environment Variables**), add your API base URL:
   * **Key:** `VITE_API_BASE_URL` (or `REACT_APP_API_BASE_URL` for CRA)
   * **Value:** `https://your-filesure-api.onrender.com` (replace with your live backend URL, no trailing slash)
   * **Environments:** Select **Production**, **Preview**, and **Development** (or assign a staging API URL to Preview).
2. Reference it in your React fetch logic:
   ```javascript
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
   const response = await fetch(`${API_BASE_URL}/api/v1/companies/search?q=${encodeURIComponent(query)}`);
   ```
3. Click **Deploy**. Vercel clones the repository, installs dependencies, injects the environment variables into the static bundle at build time, runs `npm run build`, and distributes the output to its edge network.
4. Once complete, Vercel provides a live HTTPS URL (e.g., `https://filesure.vercel.app`). Open it and verify in DevTools (**Network** tab) that company searches hit your production backend and return `200 OK`.

> **Important:** Because frontend environment variables are baked into the JavaScript bundle during the build step, updating an environment variable in Vercel does **not** take effect until you trigger a new deployment (**Deployments → ⋯ → Redeploy**). Never put private backend secrets or database credentials in `VITE_*` / `REACT_APP_*` variables, as they are visible in the browser.

---

## 4. How Automatic Deployments Work

When you connect a repository, Vercel installs a **GitHub Webhook** on that repo. Every time GitHub receives a push or pull request event, it notifies Vercel automatically:

* **Production Deployments (`main` branch):** Pushing or merging a pull request into `main` automatically triggers a fresh build. If the build succeeds, Vercel atomically switches your production domain (`filesure.vercel.app`) to the new deployment with zero downtime. If the build fails, the previous working version stays live.
* **Preview Deployments (feature branches & PRs):** Pushing to any non-production branch (e.g., `feat/cin-validation`) creates an isolated **Preview Deployment** with its own unique URL (e.g., `filesure-git-feat-cin-validation.vercel.app`). Vercel posts this link directly as a comment on your GitHub Pull Request so you can test UI changes against live APIs before merging.
* **Instant Rollbacks:** Every deployment is immutable. If a new production push introduces a bug, you can go to **Deployments**, pick the previous working build, and click **Instant Rollback** to restore it immediately without running a new build.

---

## 5. Troubleshooting Common Deployment Errors

| Symptom / Error | Likely Cause | Fix |
| :--- | :--- | :--- |
| **`Module not found` on Vercel (works locally)** | Case-sensitivity mismatch. Windows/macOS filesystems are case-insensitive, while Vercel runs on Linux. Importing `./companySearch` when the file is `CompanySearch.jsx` fails on Linux. | Match import paths to exact file casing and run `git mv` if renaming files. |
| **`undefined/api/v1/...` in Network requests** | Missing environment variable, wrong prefix (`API_URL` instead of `VITE_API_URL`), or not redeployed after adding the variable. | Verify the exact prefix in Vercel **Settings → Environment Variables**, then trigger a **Redeploy**. |
| **`404 NOT_FOUND` on page refresh** | Client-side route (e.g., `/company/123`) requested directly from the server without an SPA fallback. | Add the `vercel.json` rewrite rule to redirect all routes to `/index.html`. |
| **CORS error in browser console** | Your backend API only allows `http://localhost:5173` and blocks requests from `https://filesure.vercel.app`. | Add your Vercel production URL (and preview domain pattern if needed) to your backend's `Access-Control-Allow-Origin` / CORS allowlist. |
| **Build fails on ESLint warnings or Node version** | CI treats warnings as errors (common in CRA with `CI=true`), or a package requires a newer Node version. | Fix the lint warnings, or set the Node.js version in **Project Settings → General → Node.js Version** (or `"engines": { "node": "20.x" }` in `package.json`). |
| **Stale build cache** | Cached dependencies or old build artifacts causing unexplained errors. | In Vercel **Deployments → Redeploy**, uncheck **Use existing Build Cache** to force a clean install and build. |

