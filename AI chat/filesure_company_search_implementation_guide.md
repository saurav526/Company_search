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