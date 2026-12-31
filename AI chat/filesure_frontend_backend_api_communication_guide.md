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