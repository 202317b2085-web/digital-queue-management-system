import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { employeeService } from "../services/employeeService";
import { useNotification } from "../hooks/useNotification";
import "./EmployeeCancelledTokensPage.css";
import employeeBg from "../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

export default function EmployeeCancelledTokensPage({ counterId = null }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchCancelled();
  }, []);

  async function fetchCancelled() {
    try {
      setError(null);
      setLoading(true);
      const employeeId = user?.id;
      const res = await employeeService.getCancelledTokens(employeeId);
      setTokens(res.data || []);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err.message ||
          "Failed to fetch cancelled tokens"
      );
      showNotification("Failed to load cancelled tokens", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={bgStyle}>
      <div className="page-container employee-cancelled">
        <div className="content-card">
          <header className="page-header">
            <div className="title-group">
              <h2>Employee — Cancelled Tokens</h2>
              <button
                className="btn btn-ghost"
                onClick={() => navigate("/employee/counter")}
              >
                ← Back to Dashboard
              </button>
            </div>
            <div className="toolbar">
              <div className="left-actions">
                <button
                  className="btn"
                  onClick={fetchCancelled}
                  disabled={loading}
                >
                  🔄 Refresh
                </button>
              </div>
              <div className="right-actions">
                <button
                  className="btn btn-danger"
                  onClick={() => navigate("/employee/held")}
                >
                  ← Held Tokens
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate("/employee/completed")}
                >
                  Completed Tokens →
                </button>
              </div>
            </div>
          </header>

          <main className="ec-card">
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
                      <th>Cancelled At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tokens.length === 0 && (
                      <tr className="empty-row">
                        <td colSpan={6}>No cancelled tokens</td>
                      </tr>
                    )}
                    {tokens.map((t) => {
                      const id = t.id ?? t.tokenId ?? t.tokenEntryId;
                      return (
                        <tr key={id}>
                          <td className="mono">{t.tokenNumber || "T?"}</td>
                          <td>{t.serviceCode || t.serviceType || "—"}</td>
                          <td>{t.customerId ?? t.userId ?? "—"}</td>
                          <td>{t.counter ?? "—"}</td>
                          <td>
                            <span className="badge badge-danger">
                              {t.status || "CANCELLED"}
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
          </main>
        </div>
      </div>
    </div>
  );
}
