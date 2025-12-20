import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { employeeService } from "../services/employeeService";
import { useNotification } from "../hooks/useNotification";
import "./EmployeeCompletedTokensPage.css";
import employeeBg from "../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

export default function EmployeeCompletedTokensPage({ counterId = null }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchCompleted();
  }, []);

  async function fetchCompleted() {
    try {
      setError(null);
      setLoading(true);
      console.log(
        "📍 Fetching completed tokens from /employee/completed-tokens..."
      );
      // Pass employee ID to filter completed tokens by employee's assigned counter
      const employeeId = user?.id;
      const res = await employeeService.getCompletedTokens(employeeId);
      console.log("✅ Completed tokens fetched:", res.data);
      // Filter only COMPLETED tokens
      setTokens((res.data || []).filter((t) => t.status === "COMPLETED"));
    } catch (err) {
      console.error("❌ Failed to fetch:", err);
      setError(
        err?.response?.data?.error ||
          err.message ||
          "Failed to fetch completed tokens"
      );
      showNotification("Failed to load completed tokens", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={bgStyle}>
      <div className="ec-page">
        <div className="ec-container">
          <div className="ec-header">
            <h2 className="ec-title">Employee — Completed Tokens</h2>
            <button
              className="btn btn-ghost"
              onClick={() => navigate("/employee/counter")}
            >
              ← Back to Dashboard
            </button>
          </div>

          <div className="ec-actions">
            <button
              className="btn btn-refresh"
              onClick={fetchCompleted}
              disabled={loading}
            >
              🔄 Refresh
            </button>
            <div style={{ flex: 1 }} />
            <button
              className="btn btn-danger"
              onClick={() => navigate("/employee/held")}
            >
              ← Held Tokens
            </button>
            <button
              className="btn btn-purple"
              onClick={() => navigate("/employee/cancelled")}
            >
              Cancelled Tokens →
            </button>
          </div>

          <div className="ec-card">
            {loading ? (
              <div className="ec-empty">Loading…</div>
            ) : (
              <div className="ec-table-wrap">
                <table className="ec-table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Service</th>
                      <th>Customer</th>
                      <th>Counter</th>
                      <th>Status</th>
                      <th>Completed At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tokens.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          style={{ padding: 18 }}
                          className="ec-empty"
                        >
                          No completed tokens
                        </td>
                      </tr>
                    )}
                    {tokens.map((t) => {
                      const id = t.id ?? t.tokenId ?? t.tokenEntryId;
                      return (
                        <tr key={id}>
                          <td>{t.tokenNumber || "T?"}</td>
                          <td>{t.serviceCode || t.serviceType || "—"}</td>
                          <td>{t.customerId ?? t.userId ?? "—"}</td>
                          <td>{t.counter ?? "—"}</td>
                          <td>
                            <span className={`status-chip status-completed`}>
                              {t.status || "COMPLETED"}
                            </span>
                          </td>
                          <td>
                            {t.updatedAt
                              ? new Date(t.updatedAt).toLocaleString()
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
