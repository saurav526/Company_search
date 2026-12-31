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
