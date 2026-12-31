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