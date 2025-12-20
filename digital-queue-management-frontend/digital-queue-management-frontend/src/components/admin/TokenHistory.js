import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminService } from "../../services/adminService";
import "./TokenHistory.css";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";

const pageSizeOptions = [10, 25, 50];

const TokenHistory = () => {
  const navigate = useNavigate();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [servicesMap, setServicesMap] = useState({});
  const cellStyle = { width: "2in", textAlign: "center" };
  const [filters, setFilters] = useState({
    status: "",
    tokenNumber: "",
    from: "",
    to: "",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [hasNext, setHasNext] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTokenHistory = async (pageToRequest = page) => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: Math.max(0, pageToRequest - 1), // backend expects 0-based page
        size: pageSize,
      };
      if (filters.status) params.status = filters.status;
      if (filters.tokenNumber) params.tokenNumber = filters.tokenNumber;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;

      // call backend with filters + pagination
      const resp = await adminService.getTokenHistory(params);
      const data = resp.data || [];

      // Ensure we have services map to resolve service codes to names
      if (!servicesMap || Object.keys(servicesMap).length === 0) {
        try {
          const svcResp = await adminService.getServices();
          const svcArr = svcResp.data || [];
          const map = {};
          svcArr.forEach((s) => {
            if (s.code) map[s.code] = s.name || s.code;
          });
          setServicesMap(map);
        } catch (e) {
          // ignore service fetch errors, we'll fallback to serviceCode
        }
      }

      // backend returns array of TokenEntry (page content). We'll assume paging by response length.
      const rawTokens = Array.isArray(data) ? data : data.items || [];

      // Map tokens to include friendly service name and computed waitTime (minutes)
      const mapped = rawTokens.map((t) => {
        const created = t.createdAt ? new Date(t.createdAt) : null;
        const updated = t.updatedAt
          ? new Date(t.updatedAt)
          : t.releasedAt
          ? new Date(t.releasedAt)
          : null;
        let waitMinutes = null;
        if (created && updated) {
          const diff = (updated.getTime() - created.getTime()) / 60000.0; // minutes
          waitMinutes = diff >= 0 ? Math.round(diff) : null;
        }
        const serviceName =
          t.service ||
          t.serviceName ||
          servicesMap[t.serviceCode] ||
          t.serviceCode ||
          "-";
        return { ...t, service: serviceName, waitTime: waitMinutes };
      });

      setTokens(mapped);

      // update page state (use 1-based for UI)
      setPage(pageToRequest);
      // disable next if returned fewer than pageSize
      const hasMorePages = (Array.isArray(data) ? data.length : 0) >= pageSize;
      setHasNext(hasMorePages);

      // Estimate total pages (will update as user navigates)
      if (!hasMorePages && pageToRequest === 1) {
        setTotalPages(1);
      } else if (hasMorePages) {
        setTotalPages(pageToRequest + 1);
      }
    } catch (err) {
      setError(err.message || "Failed to load token history");
      setTokens([]);
      setHasNext(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load services map first so we can display service names
    (async () => {
      try {
        const svcResp = await adminService.getServices();
        const svcArr = svcResp.data || [];
        const map = {};
        svcArr.forEach((s) => {
          if (s.code) map[s.code] = s.name || s.code;
        });
        setServicesMap(map);
      } catch (e) {
        // ignore
      }
      fetchTokenHistory(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    fetchTokenHistory(1);
  };

  const resetFilters = () => {
    setFilters({ status: "", tokenNumber: "", from: "", to: "" });
    fetchTokenHistory(1);
  };

  const downloadCSV = () => {
    if (!tokens || tokens.length === 0) return;
    const headers = [
      "tokenId",
      "tokenNumber",
      "service",
      "branch",
      "counter",
      "status",
      "waitTime",
      "createdAt",
    ];
    const rows = tokens.map((t) => [
      t.tokenId || "",
      t.tokenNumber || "",
      t.service || "",
      t.branchName || t.branchId || "",
      t.counter || "",
      t.status || "",
      t.waitTime || "",
      t.createdAt || t.releasedAt || "",
    ]);
    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `token-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // client-side pagination
  // When using server-side paging tokens already represent current page content
  const paged = tokens;

  return (
    <div
      className="token-history"
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="token-history__header flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Token History</h2>
        <div className="controls">
          <button onClick={() => navigate("/admin")} className="btn btn-ghost">
            Back to Dashboard
          </button>
          <button
            onClick={downloadCSV}
            className="exportcsv exportcsv-customer"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="token-history__filters">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-sm">STATUS</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="mt-1 w-full border rounded px-2 py-1 transparent-select"
            >
              <option value="">All</option>
              <option value="WAITING">WAITING</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="HOLD">HOLD</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div>
            <label className="block text-sm">TOKEN</label>
            <input
              name="tokenNumber"
              value={filters.tokenNumber}
              onChange={handleFilterChange}
              className="mt-1 w-full border rounded px-2 py-1"
              placeholder="e.g. T1234567890123"
            />
          </div>

          <div>
            <label className="block text-sm">FROM</label>
            <input
              name="from"
              value={filters.from}
              onChange={handleFilterChange}
              className="mt-1 w-full border rounded px-2 py-1"
              type="date"
            />
          </div>

          <div>
            <label className="block text-sm">TO</label>
            <input
              name="to"
              value={filters.to}
              onChange={handleFilterChange}
              className="mt-1 w-full border rounded px-2 py-1"
              type="date"
            />
          </div>
        </div>

        <div className="filter-actions mt-3 flex gap-2">
          <button onClick={applyFilters} className="btn btn-primary">
            Apply
          </button>
          <button onClick={resetFilters} className="btn btn-primary">
            Reset
          </button>
        </div>
      </div>

      <div className="token-history__table">
        <table
          className="w-full text-sm"
          style={{ tableLayout: "fixed", width: "100%" }}
        >
          <thead>
            <tr>
              <th style={cellStyle} className="px-4 py-2">
                Token
              </th>
              <th style={cellStyle} className="px-4 py-2">
                Service
              </th>
              <th style={cellStyle} className="px-4 py-2">
                Branch
              </th>
              <th style={cellStyle} className="px-4 py-2">
                Counter
              </th>
              <th style={cellStyle} className="px-4 py-2">
                Status
              </th>
              <th style={cellStyle} className="px-4 py-2">
                Wait Time
              </th>
              <th style={cellStyle} className="px-4 py-2">
                Created
              </th>
              <th style={cellStyle} className="px-4 py-2">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="p-6 text-center">
                  Loading…
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="8" className="p-6 text-center text-red-600">
                  {error}
                </td>
              </tr>
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-6 text-center">
                  No token history found
                </td>
              </tr>
            ) : (
              paged.map((t, idx) => (
                <tr key={t.tokenId || idx}>
                  <td
                    style={cellStyle}
                    className="px-4 py-2 align-top font-mono token"
                  >
                    {t.tokenNumber || t.tokenId}
                  </td>
                  <td style={cellStyle} className="px-4 py-2 align-top">
                    {t.service || t.serviceName || "-"}
                  </td>
                  <td style={cellStyle} className="px-4 py-2 align-top">
                    {t.branchName || t.branchId || "-"}
                  </td>
                  <td style={cellStyle} className="px-4 py-2 align-top counter">
                    {t.counter || "-"}
                  </td>
                  <td style={cellStyle} className="px-4 py-2 align-top">
                    {t.status || "-"}
                  </td>
                  <td style={cellStyle} className="px-4 py-2 align-top length">
                    {t.waitTime != null ? `${t.waitTime} min` : "-"}
                  </td>
                  <td style={cellStyle} className="px-4 py-2 align-top">
                    {t.createdAt || t.rebalancedAt || t.timestamp || "-"}
                  </td>
                  <td>
                    <button
                      onClick={() => alert(JSON.stringify(t, null, 2))}
                      className="status-badge"
                      style={{ minWidth: "88px" }}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="token-history__pager mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2 flex-nowrap">
          <label className="text-sm whitespace-nowrap">Page size</label>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              fetchTokenHistory(1);
            }}
            className="border rounded px-2 py-1 w-20 page-size-select transparent-select"
          >
            {pageSizeOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (page > 1) fetchTokenHistory(page - 1);
            }}
            className="px-2 py-1 text-lg font-bold"
            disabled={page <= 1}
            title="Previous page"
          >
            ‹‹
          </button>

          {/* Show page numbers 1-4 */}
          {[1, 2, 3, 4].map(
            (p) =>
              p <= totalPages && (
                <button
                  key={p}
                  onClick={() => fetchTokenHistory(p)}
                  className={`px-2 py-1 font-bolds ${
                    page === p ? "border-b-2 border-blue-600" : ""
                  }`}
                >
                  {p}
                </button>
              )
          )}

          {/* Show ellipsis if current page is beyond 4 */}
          {page > 4 && totalPages > 4 && (
            <span className="px-1 text-gray-500">...</span>
          )}

          {/* Show current page if beyond 4 */}
          {page > 4 && (
            <button
              onClick={() => fetchTokenHistory(page)}
              className="px-2 py-1 font-bolds border-b-2 border-blue-600"
            >
              {page}
            </button>
          )}

          {/* Show ellipsis if more pages ahead */}
          {hasNext && page <= 4 && totalPages > 5 && (
            <span className="px-1 text-gray-500">...</span>
          )}

          {/* Next button */}
          <button
            onClick={() => {
              if (hasNext) fetchTokenHistory(page + 1);
            }}
            className="px-2 py-1 text-lg font-bold"
            disabled={!hasNext}
            title="Next page"
          >
            ››
          </button>
        </div>
      </div>
    </div>
  );
};

export default TokenHistory;
