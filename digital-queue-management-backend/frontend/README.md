Employee Held Tokens component

What this provides
- A small React component (`EmployeeHeldTokens.jsx`) that fetches held tokens and offers a "Resume & Serve" action.
- An `api.js` axios helper that targets `/api/employee` and attaches an Authorization header if `localStorage.authToken` is present.

How to integrate into your front-end
1. Copy `frontend/src/components/EmployeeHeldTokens.js` and `frontend/src/api.js` into your React app (adjust paths if necessary).
2. Install `axios` (and `react` if not present):

   ```powershell
   cd path\to\your-frontend
   npm install axios
   ```

3. Use the component in your dashboard page, e.g.:

   ```jsx
   import EmployeeHeldTokens from './components/EmployeeHeldTokens';

   function EmployeeDashboard() {
     const counterId = 1; // pass current counter id
     return <EmployeeHeldTokens counterId={counterId} />;
   }
   ```

4. Ensure your frontend proxies API calls to the backend (or set `api.js` baseURL to backend host). For CRA, add to `package.json`:

   ```json
   "proxy": "http://localhost:8080"
   ```

Notes
- The component calls `POST /reinstate-customer/{tokenId}` to resume held tokens and then optionally calls `/next?counterId=` to serve immediately.
- If your backend requires JWT auth, store the token in `localStorage.authToken` or update `api.js` to use your auth flow.

New: Complete & Cancel actions
- The `EmployeeHeldTokens` component now also provides buttons to directly mark a held token as complete or cancel it.
   - Mark Complete: calls `POST /api/employee/complete/{tokenId}` and removes the token from the held list.
   - Cancel: calls `POST /api/customer/cancel/{tokenNumber}` (this endpoint requires the token number string). The component sends the auth header from `localStorage.authToken` when present.

How to surface this page in the Employee Dashboard
- Import and render `EmployeeHeldTokens` inside your `EmployeeDashboard` (or wherever you show current serving operations). Example:

```jsx
import EmployeeHeldTokens from './components/EmployeeHeldTokens';

function EmployeeDashboard({ counterId }) {
   return (
      <div>
         {/* existing dashboard widgets */}
         <section>
            <h2>Held / On-hold Tokens</h2>
            <EmployeeHeldTokens counterId={counterId} />
         </section>
      </div>
   );
}
```

UX notes
- When you Confirm Hold on the main employee flow the token becomes `HOLD` and appears on this page.
- Use `Resume & Serve` to quickly reinstate the token and optionally serve immediately to your counter.
- Use `Mark Complete` when you want to finish a held token without serving it again.
- Use `Cancel` to remove the token (the backend will only allow cancellation when token status permits; the component shows a confirmation dialog).

If you'd like, I can also add a dedicated route/page (e.g. `/employee/held`) and a navigation link in the dashboard. Tell me if you want that wired up now.
