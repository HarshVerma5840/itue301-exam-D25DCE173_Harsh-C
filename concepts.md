# Task 1 Concepts: React Component Architecture, Routing, and State

This document covers all core concepts tested in **Task 1 (4 Marks)** for the **SwiftParcel** frontend (`ITUE301 - AWDF`, Unit 1, Practicals 1 & 2).

---

## 1. Vite + React Project Structure
- **Vite** is a fast modern frontend build tool and dev server that uses native ES modules in development and Rollup for production bundling.
- **Folder Organization** (separation of concerns):
  - `src/pages/`: Top-level route views (`LoginPage`, `BookParcelPage`, `MyParcelsPage`, `AgentPanel`).
  - `src/components/`: Reusable UI building blocks (`ParcelCard`, `NavBar`, `ProtectedRoute`).
  - `src/context/`: Global state providers (`AuthContext`).

---

## 2. Component Architecture & Props
- **Functional Components**: JavaScript functions that accept a `props` object and return JSX.
- **Presentational vs. Container Components**:
  - **Presentational components** (like `ParcelCard`) focus purely on how things look. They receive data and event callbacks via `props` and do **not** make API calls directly.
  - **Container / Page components** (like `MyParcelsPage`) manage state, fetch data, and pass props down to presentational components.
- **Props & Callback Props**:
  - `ParcelCard` accepts `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, and `onCancel`.
  - **Callback prop (`onCancel`)**: Lets a child component notify its parent when an action occurs (e.g., clicking "Cancel" calls `onCancel(trackingId)`).

---

## 3. Conditional Rendering & Lookup Maps
- **Colour-Map Object**: Instead of long `if/else` or `switch` chains, a plain JS object maps status strings to styles/colors:
  - `booked` → blue
  - `in-transit` → orange
  - `out-for-delivery` → purple
  - `delivered` → green
  - `cancelled` → grey
- **Short-Circuit (`&&`) / Ternary Rendering**:
  - Render `"EXPRESS"` badge only when `serviceType === 'express'`.
  - Render `"Cancel"` button only when `status === 'booked'`.

---

## 4. Client-Side Routing (`react-router-dom`)
- **Single Page Application (SPA) Routing**: Changes the URL and swaps rendered components in the browser without a full-page HTTP reload.
- **Core Primitives**:
  - `BrowserRouter`: Connects the React app to the browser's History API.
  - `Routes` & `Route`: Maps URL paths (`/`, `/book`, `/my-parcels`, `/agent`) to page components.
  - `Link`: Used in `NavBar` instead of `<a>` tags to navigate without reloading the page.
  - `Navigate`: Programmatically redirects users (e.g., redirecting unauthenticated users to `/`).

---

## 5. Global Auth State (`React Context API`)
- **Problem**: Prop-drilling authentication data (`customer`, `token`, `role`) through every intermediate component is tedious and brittle.
- **Solution (`createContext` + `useContext`)**:
  - `AuthContext` stores `{ customer, token, role }` in `useState` inside an `AuthProvider` wrapping the app.
  - Exposes `login(customerData, token)` and `logout()` functions globally.
  - Any component can read auth state via `useContext(AuthContext)`.
- **Route Protection (`ProtectedRoute`)**:
  - A wrapper component around protected routes (`/book`, `/my-parcels`, `/agent`).
  - Checks if `token` exists in `AuthContext`. If missing, redirects to `/` via `<Navigate to="/" replace />`.
  - Can also check `role` (e.g., `/agent` requires `role === 'agent'`).

---

## 6. Controlled Form Inputs (`useState`)
- **Controlled Component**: Form inputs (`<input>`, `<select>`) whose value is driven by React state (`value={field}`) and updated via `onChange={(e) => setField(e.target.value)}`.
- **Single Source of Truth**: React state always reflects the exact current input values, making live validation and calculations straightforward.
- `BookParcelPage` controls:
  - Origin hub
  - Destination city
  - Weight (kg)
  - Service type (`standard` | `express`)

---

## 7. Derived State During Render
- **Rule**: Never duplicate values in `useState` if they can be calculated directly from existing state or props.
- **Why**: Avoids out-of-sync state and unnecessary re-renders / `useEffect` bugs.
- **SwiftParcel Charge Formula**:
  - Base rule: `charge = 50 + 20 * weightKg`
  - Express multiplier: multiply by `1.5` if `serviceType === 'express'`
  - Round to nearest rupee: `Math.round(...)`
  - Computed directly inside `BookParcelPage` during render:
    `const estimatedCharge = ...` and displayed live as `"Estimated charge: ₹__"`.
