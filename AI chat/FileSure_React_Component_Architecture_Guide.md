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
