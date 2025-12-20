import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { employeeService } from "../services/employeeService";
import axios from "axios";
import api from "../services/api";
import ConfirmationModal from "../components/shared/ConfirmationModal";
import { useNotification } from "../hooks/useNotification";
import "./EmployeeHeldTokensPage.css";
import employeeBg from "../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

export default function EmployeeHeldTokensPage({ counterId = null }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [processingIds, setProcessingIds] = useState(new Set());
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [pendingCancelToken, setPendingCancelToken] = useState(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchHeld();
  }, []);

  async function fetchHeld() {
    try {
      setError(null);
      setLoading(true);
      // Pass employee ID to filter held tokens by employee's assigned counter
      console.log("📍 Fetching held tokens from /employee/held-tokens...");
      const employeeId = user?.id;
      const res = await employeeService.getHeldTokens(employeeId);
      console.log("✅ Held tokens fetched:", res.data);
      // Filter HOLD and WAITING tokens
      setTokens(
        (res.data || []).filter(
          (t) => t.status === "HOLD" || t.status === "WAITING"
        )
      );
    } catch (err) {
      console.error("❌ Failed to fetch:", err);
      setError(
        err?.response?.data?.error ||
          err.message ||
          "Failed to fetch held tokens"
      );
      showNotification("Failed to load held tokens", "error");
    } finally {
      setLoading(false);
    }
  }

  function toggleSelect(id) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function selectAll() {
    setSelected(
      new Set(tokens.map((t) => t.id ?? t.tokenId ?? t.tokenEntryId))
    );
  }
  function clearSelection() {
    setSelected(new Set());
  }

  async function performBulk(action) {
    if (selected.size === 0)
      return showNotification("No tokens selected", "error");
    const ids = Array.from(selected);
    for (const id of ids) {
      try {
        setProcessingIds((prev) => new Set(prev).add(id));
        const token = tokens.find(
          (t) => (t.id ?? t.tokenId ?? t.tokenEntryId) === id
        );
        if (!token) continue;

        if (action === "resume") {
          console.log(`🔄 Resume: token ${id}`);
          await api.post(`/employee/reinstate-customer/${id}`);
          // Update token status in UI from HOLD to WAITING
          setTokens((prevTokens) =>
            prevTokens.map((t) =>
              (t.id ?? t.tokenId ?? t.tokenEntryId) === id
                ? { ...t, status: "WAITING" }
                : t
            )
          );
          if (counterId != null)
            await api.post("/employee/next", null, { params: { counterId } });
          console.log(`✅ Resumed: ${token.tokenNumber}`);
          showNotification(`Token ${token.tokenNumber} resumed`, "success");
        } else if (action === "complete") {
          console.log(`✔️ Complete: token ${id}`);
          try {
            await api.post(`/employee/complete/${id}`);
          } catch (errComplete) {
            console.log(`Fallback: body-based complete`);
            await api.post("/employee/complete", { tokenId: id });
          }
          console.log(`✅ Completed: ${token.tokenNumber}`);
          showNotification(
            `Token ${token.tokenNumber} marked complete`,
            "success"
          );
        } else if (action === "cancel") {
          console.log(`🚫 Cancel: token ${id}`);
          const tokenNumber =
            token.tokenNumber || token.token || token.token_number;
          if (!tokenNumber) throw new Error("Missing token number");
          try {
            const authToken = localStorage.getItem("token");
            console.log(`  Cancel token: ${tokenNumber}, auth: ${!!authToken}`);
            await axios.post(
              `http://localhost:8080/api/customer/cancel/${encodeURIComponent(
                tokenNumber
              )}`,
              null,
              {
                headers: authToken
                  ? { Authorization: `Bearer ${authToken}` }
                  : {},
              }
            );
            console.log(`✅ Cancelled: ${tokenNumber}`);
            showNotification(`Token ${tokenNumber} cancelled`, "success");
          } catch (cancelErr) {
            console.error(
              `❌ Cancel error:`,
              cancelErr?.response?.data || cancelErr?.message
            );
            const errMsg =
              cancelErr?.response?.data?.error || cancelErr?.message || "";
            if (errMsg.includes("Cannot cancel token") && id) {
              console.log(`  Reinstate then cancel...`);
              await api.post(`/employee/reinstate-customer/${id}`);
              const authToken = localStorage.getItem("token");
              await axios.post(
                `http://localhost:8080/api/customer/cancel/${encodeURIComponent(
                  tokenNumber
                )}`,
                null,
                {
                  headers: authToken
                    ? { Authorization: `Bearer ${authToken}` }
                    : {},
                }
              );
              console.log(`✅ Cancelled after reinstate: ${tokenNumber}`);
              showNotification(`Token ${tokenNumber} cancelled`, "success");
            } else {
              throw cancelErr;
            }
          }
        }
      } catch (ex) {
        console.error("Bulk action failed for", id, ex);
        showNotification(
          ex?.response?.data?.error || ex.message || "Bulk action failed",
          "error"
        );
      } finally {
        setProcessingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    }

    await fetchHeld();
    clearSelection();
  }

  async function handleSingleAction(action, token) {
    const id = token.id ?? token.tokenId ?? token.tokenEntryId;
    console.log(`📌 Token structure:`, token);
    console.log(`📌 Extracted ID: ${id}`);
    try {
      setProcessingIds((prev) => new Set(prev).add(id));
      if (action === "resume") {
        console.log(
          `🔄 Single Resume: token ID=${id}, number=${token.tokenNumber}`
        );
        if (!id) {
          console.error(`❌ Resume failed: ID is null/undefined`, {
            id,
            token,
          });
          showNotification("Token ID missing", "error");
          return;
        }
        const url = `/employee/reinstate-customer/${id}`;
        console.log(`  POST ${url}`);
        try {
          const resumeRes = await api.post(url);
          console.log(`  Response status:`, resumeRes.status);
          console.log(`  Response data:`, resumeRes.data);

          // Update token status in UI from HOLD to WAITING
          setTokens((prevTokens) =>
            prevTokens.map((t) =>
              (t.id ?? t.tokenId ?? t.tokenEntryId) === id
                ? { ...t, status: "WAITING" }
                : t
            )
          );
          console.log(`  Updated token status to WAITING`);

          if (counterId != null) {
            console.log(`  Calling next for counter ${counterId}`);
            await api.post("/employee/next", null, { params: { counterId } });
          }
          console.log(`✅ Resumed: ${token.tokenNumber}`);
          showNotification(`Token ${token.tokenNumber} resumed`, "success");
        } catch (resumeErr) {
          console.error(`❌ Resume HTTP error:`, resumeErr);
          console.error(`  Status:`, resumeErr?.response?.status);
          console.error(`  Status Text:`, resumeErr?.response?.statusText);
          console.error(`  Data:`, resumeErr?.response?.data);
          console.error(`  Message:`, resumeErr?.message);
          throw resumeErr;
        }
      } else if (action === "complete") {
        console.log(`✔️ Single Complete: token ${id}`);
        try {
          await api.post(`/employee/complete/${id}`);
        } catch (errComplete) {
          console.log(`Fallback: body-based`);
          await api.post("/employee/complete", { tokenId: id });
        }
        // Update token status to COMPLETED
        setTokens((prevTokens) =>
          prevTokens.map((t) =>
            (t.id ?? t.tokenId ?? t.tokenEntryId) === id
              ? { ...t, status: "COMPLETED" }
              : t
          )
        );
        console.log(`✅ Completed: ${token.tokenNumber}`);
        showNotification(`Token ${token.tokenNumber} completed`, "success");
      } else if (action === "cancel") {
        // open confirm modal
        setPendingCancelToken(token);
        setConfirmCancelOpen(true);
        return;
      }
      // Don't refetch - we've already updated the UI
    } catch (ex) {
      console.error("❌ Action failed:", ex);
      console.error("  Status:", ex?.response?.status);
      console.error("  Data:", ex?.response?.data);
      console.error("  Message:", ex?.message);
      const errorMsg =
        ex?.response?.data?.error ||
        ex?.response?.data?.message ||
        ex?.message ||
        "Action failed";
      showNotification(errorMsg, "error");
      // Refetch only on error to refresh state
      await fetchHeld();
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  async function confirmCancel() {
    if (!pendingCancelToken) return setConfirmCancelOpen(false);
    const tokenNumber =
      pendingCancelToken.tokenNumber ||
      pendingCancelToken.token ||
      pendingCancelToken.token_number;
    const id =
      pendingCancelToken.id ??
      pendingCancelToken.tokenId ??
      pendingCancelToken.tokenEntryId;
    if (!tokenNumber) {
      showNotification("Missing token number", "error");
      setConfirmCancelOpen(false);
      return;
    }
    try {
      console.log(`🚫 Confirmed Cancel: token ID=${id}, number=${tokenNumber}`);
      try {
        const authToken = localStorage.getItem("token");
        console.log(`  Auth token present: ${!!authToken}`);
        const cancelUrl = `http://localhost:8080/api/customer/cancel/${encodeURIComponent(
          tokenNumber
        )}`;
        console.log(`  POST ${cancelUrl}`);
        const cancelRes = await axios.post(cancelUrl, null, {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        });
        console.log(`  Response:`, cancelRes);
        console.log(`✅ Cancelled: ${tokenNumber}`);
        // Update token status to CANCELLED
        setTokens((prevTokens) =>
          prevTokens.map((t) =>
            (t.id ?? t.tokenId ?? t.tokenEntryId) === id
              ? { ...t, status: "CANCELLED" }
              : t
          )
        );
        showNotification(`Token ${tokenNumber} cancelled`, "success");
      } catch (cancelErr) {
        console.error(
          `❌ Cancel error:`,
          cancelErr?.response?.data || cancelErr?.message
        );
        const errMsg =
          cancelErr?.response?.data?.error || cancelErr?.message || "";
        if (errMsg.includes("Cannot cancel token") && id) {
          console.log(`  Reinstate then cancel...`);
          await api.post(`/employee/reinstate-customer/${id}`);
          const authToken = localStorage.getItem("token");
          await axios.post(
            `http://localhost:8080/api/customer/cancel/${encodeURIComponent(
              tokenNumber
            )}`,
            null,
            {
              headers: authToken
                ? { Authorization: `Bearer ${authToken}` }
                : {},
            }
          );
          console.log(`✅ Cancelled: ${tokenNumber}`);
          // Update token status to CANCELLED
          setTokens((prevTokens) =>
            prevTokens.map((t) =>
              (t.id ?? t.tokenId ?? t.tokenEntryId) === id
                ? { ...t, status: "CANCELLED" }
                : t
            )
          );
          showNotification(`Token ${tokenNumber} cancelled`, "success");
        } else {
          throw cancelErr;
        }
      }
    } catch (ex) {
      console.error("❌ Cancel failed", ex);
      showNotification(
        ex?.response?.data?.error || ex.message || "Cancel failed",
        "error"
      );
      // Refetch on error to refresh state
      await fetchHeld();
    } finally {
      setConfirmCancelOpen(false);
      setPendingCancelToken(null);
    }
  }

  return (
    <div style={bgStyle}>
      <div className="ehp-page">
        <div className="ehp-header">
          <h2 className="ehp-title">Employee — Held Tokens</h2>
          <button
            className="btn btn-ghost"
            onClick={() => navigate("/employee/counter")}
          >
            ← Back to Dashboard
          </button>
        </div>

        <div className="ehp-toolbar">
          <div className="ehp-controls">
            <button
              className="btn btn-ghost"
              onClick={fetchHeld}
              disabled={loading}
            >
              🔄 Refresh
            </button>
            <button className="btn btn-ghost" onClick={selectAll}>
              Select All
            </button>
            <button className="btn btn-ghost" onClick={clearSelection}>
              Clear Selection
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => navigate("/employee/completed")}
            >
              View Completed Tokens →
            </button>
          </div>

          <div className="ehp-bulk-actions">
            <button
              className="btn btn-primary"
              onClick={() => performBulk("resume")}
            >
              ✓ Resume & Serve
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => performBulk("complete")}
            >
              ✔ Mark Complete
            </button>
            <button
              className="btn btn-danger"
              onClick={() => performBulk("cancel")}
            >
              ✕ Cancel Selected
            </button>
          </div>
        </div>

        {loading ? (
          <div className="ehp-loading">Loading…</div>
        ) : (
          <div className="ehp-table-card">
            <div className="ehp-table-scroll">
              <table className="ehp-table">
                <thead>
                  <tr>
                    <th>Sel</th>
                    <th>Token</th>
                    <th>Service</th>
                    <th>Customer</th>
                    <th>Counter</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.length === 0 && (
                    <tr>
                      <td colSpan={7} className="ehp-empty">
                        No held tokens
                      </td>
                    </tr>
                  )}
                  {tokens.map((t) => {
                    const id = t.id ?? t.tokenId ?? t.tokenEntryId;
                    const isSel = selected.has(id);
                    const isProcessing = processingIds.has(id);

                    return (
                      <tr key={id} className="ehp-row">
                        <td>
                          <input
                            className="ehp-checkbox"
                            type="checkbox"
                            checked={isSel}
                            onChange={() => toggleSelect(id)}
                          />
                        </td>
                        <td className="ehp-token">{t.tokenNumber || "T?"}</td>
                        <td>{t.serviceCode || t.serviceType || "—"}</td>
                        <td>{t.customerId ?? t.userId ?? "—"}</td>
                        <td>{t.counter ?? "—"}</td>
                        <td>
                          <span
                            className={`ehp-status ehp-status-${(
                              t.status || "HOLD"
                            ).toLowerCase()}`}
                          >
                            {t.status ?? "HOLD"}
                          </span>
                        </td>
                        <td className="ehp-actions-cell">
                          <button
                            className="btn btn-sm btn-outline"
                            disabled={isProcessing}
                            onClick={() => handleSingleAction("resume", t)}
                          >
                            {isProcessing ? "…" : "↻ Resume"}
                          </button>
                          <button
                            className="btn btn-sm btn-success"
                            disabled={isProcessing}
                            onClick={() => handleSingleAction("complete", t)}
                          >
                            {isProcessing ? "…" : "✓ Complete"}
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            disabled={isProcessing}
                            onClick={() => handleSingleAction("cancel", t)}
                          >
                            {isProcessing ? "…" : "✕ Cancel"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <ConfirmationModal
          open={confirmCancelOpen}
          title="Confirm Cancellation"
          message={`Cancel token ${
            pendingCancelToken?.tokenNumber || ""
          }? This cannot be undone.`}
          onConfirm={confirmCancel}
          onCancel={() => {
            setConfirmCancelOpen(false);
            setPendingCancelToken(null);
          }}
        />
      </div>
    </div>
  );
}
