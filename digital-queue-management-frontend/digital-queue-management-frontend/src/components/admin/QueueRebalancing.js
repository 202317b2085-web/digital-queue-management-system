import React, { useState, useEffect, useCallback } from "react";
import { useNotification } from "../../hooks/useNotification";
import { adminService } from "../../services/adminService";
import { useRefresh } from "../../contexts/RefreshContext";
import "./QueueRebalancing.css";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";

export const QueueRebalancing = () => {
  const [activeSection, setActiveSection] = useState("status");

  const scrollToSection = (id) => {
    try {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      // ignore
    }
  };
  const [rebalancingStatus, setRebalancingStatus] = useState({
    currentMode: "AUTO",
    autoInterval: 10,
    lastRebalance: new Date(Date.now() - 2 * 60000), // 2 minutes ago
    tokensMoved: 0,
    systemEfficiency: 0,
    isAutoEnabled: false,
  });

  const [rebalancingHistory, setRebalancingHistory] = useState([]);
  const [allTokens, setAllTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFrequency, setSelectedFrequency] = useState("10");
  const [showManualRebalanceForm, setShowManualRebalanceForm] = useState(false);
  const [selectedRebalancing, setSelectedRebalancing] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [manualRebalanceForm, setManualRebalanceForm] = useState({
    tokenId: "",
    fromCounter: "",
    toCounter: "",
    reason: "",
  });
  const { showNotification } = useNotification();

  // Fetch rebalancing status and history (manual refresh only)
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [statusResponse, historyResponse, tokensResponse] =
        await Promise.all([
          adminService.getRebalancingStatus(),
          adminService.getRebalancingHistory(),
          adminService.getAllTokens(),
        ]);

      if (statusResponse?.data) {
        setRebalancingStatus(statusResponse.data);
        setSelectedFrequency(String(statusResponse.data.autoInterval || "10"));
      }

      if (historyResponse?.data) {
        setRebalancingHistory(historyResponse.data);
      }

      if (tokensResponse?.data) {
        setAllTokens(tokensResponse.data);
      }
    } catch (error) {
      showNotification("Failed to load rebalancing data", "error");
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // register refresh handler
  const { register } = useRefresh();
  useEffect(() => {
    const unregister = register(fetchData);
    return () => unregister();
  }, [register, fetchData]);

  const handleManualRebalance = async () => {
    try {
      setLoading(true);
      await adminService.triggerRebalance();
      showNotification("Rebalancing triggered successfully!", "success");

      // Refresh the data
      const statusResponse = await adminService.getRebalancingStatus();
      if (statusResponse?.data) {
        setRebalancingStatus(statusResponse.data);
      }

      const historyResponse = await adminService.getRebalancingHistory();
      if (historyResponse?.data) {
        setRebalancingHistory(historyResponse.data);
      }
    } catch (error) {
      showNotification("Failed to trigger rebalance", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerManualRebalance = async () => {
    try {
      setLoading(true);
      await adminService.triggerManualRebalance();
      showNotification("Manual rebalance triggered successfully!", "success");

      // Refresh the data
      const statusResponse = await adminService.getRebalancingStatus();
      if (statusResponse?.data) {
        setRebalancingStatus(statusResponse.data);
      }

      const historyResponse = await adminService.getRebalancingHistory();
      if (historyResponse?.data) {
        setRebalancingHistory(historyResponse.data);
      }
    } catch (error) {
      showNotification("Failed to trigger manual rebalance", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutoRebalance = async () => {
    try {
      setLoading(true);
      const newState = !rebalancingStatus.isAutoEnabled;

      await adminService.setAutoRebalance(newState);

      // Update UI state
      setRebalancingStatus((prevState) => ({
        ...prevState,
        isAutoEnabled: newState,
        currentMode: newState ? "AUTO" : "MANUAL",
      }));

      showNotification(
        newState
          ? "Auto rebalance enabled successfully"
          : "Auto rebalance disabled successfully",
        "success"
      );
    } catch (error) {
      console.error("Toggle auto rebalance error:", error);
      showNotification(
        `Failed to update auto rebalance: ${error.message}`,
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFrequencyChange = async (newFrequency) => {
    try {
      const freq = parseInt(newFrequency);
      await adminService.setRebalanceFrequency(freq);
      setSelectedFrequency(newFrequency);
      setRebalancingStatus({
        ...rebalancingStatus,
        autoInterval: freq,
      });
      showNotification(`Rebalance frequency set to ${freq} seconds`, "success");
    } catch (error) {
      showNotification("Failed to update frequency", "error");
    }
  };

  const handleManualRebalanceSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (
      !manualRebalanceForm.tokenId ||
      !manualRebalanceForm.fromCounter ||
      !manualRebalanceForm.toCounter
    ) {
      showNotification("Please fill in all required fields", "error");
      return;
    }

    try {
      setLoading(true);

      // Parse tokenId allowing pasted values like tokenNumber or values from the datalist
      const rawTokenValue = (manualRebalanceForm.tokenId || "")
        .toString()
        .trim();
      let parsedTokenId = null;

      if (/^\d+$/.test(rawTokenValue)) {
        parsedTokenId = parseInt(rawTokenValue, 10);
      } else {
        // Try to extract ID from patterns like "T12345 (ID:123)" or "ID:123"
        const idMatch = rawTokenValue.match(/ID[:\s]*([0-9]+)/i);
        if (idMatch) {
          parsedTokenId = parseInt(idMatch[1], 10);
        } else {
          // Try to find by tokenNumber in loaded tokens
          const found = allTokens.find(
            (t) =>
              t.tokenNumber === rawTokenValue ||
              `${t.tokenNumber} (ID:${t.id})` === rawTokenValue ||
              `${t.tokenNumber} (ID: ${t.id})` === rawTokenValue
          );
          if (found) parsedTokenId = found.id;
        }
      }

      if (!parsedTokenId) {
        showNotification(
          "Please select or paste a valid token (token number or ID).",
          "error"
        );
        return;
      }

      await adminService.createManualRebalance({
        tokenId: parsedTokenId,
        fromCounter: parseInt(manualRebalanceForm.fromCounter),
        toCounter: parseInt(manualRebalanceForm.toCounter),
        reason: manualRebalanceForm.reason || "Manual rebalance by admin",
      });

      showNotification("Manual rebalance created successfully!", "success");
      setShowManualRebalanceForm(false);
      setManualRebalanceForm({
        tokenId: "",
        fromCounter: "",
        toCounter: "",
        reason: "",
      });

      // Refresh history
      const historyResponse = await adminService.getRebalancingHistory();
      if (historyResponse?.data) {
        setRebalancingHistory(historyResponse.data);
      }
    } catch (error) {
      showNotification(`Error: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleViewRebalancing = async (rebalancingId) => {
    try {
      setLoading(true);
      const response = await adminService.getRebalancingById(rebalancingId);
      if (response?.data) {
        setSelectedRebalancing(response.data);
        setShowDetailModal(true);
      }
    } catch (error) {
      showNotification(`Error: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRebalancing = async (rebalancingId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this rebalancing record?"
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      await adminService.deleteRebalancing(rebalancingId);
      showNotification("Rebalancing record deleted successfully!", "success");

      // Refresh history
      const historyResponse = await adminService.getRebalancingHistory();
      if (historyResponse?.data) {
        setRebalancingHistory(historyResponse.data);
      }
    } catch (error) {
      showNotification(`Error: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const parseToDate = (date) => {
    if (!date) return null;
    // Numbers: could be epoch seconds or milliseconds
    if (typeof date === "number") {
      // Treat values < 1e12 as seconds, else milliseconds
      const ms = date < 1e12 ? date * 1000 : date;
      return new Date(ms);
    }

    // Strings: try numeric parse first
    if (typeof date === "string") {
      const num = Number(date);
      if (!Number.isNaN(num)) {
        const ms = num < 1e12 ? num * 1000 : num;
        return new Date(ms);
      }

      // ISO string or other date string
      const d = new Date(date);
      if (!isNaN(d.getTime())) return d;

      // unable to parse
      return null;
    }

    // Date object
    if (date instanceof Date) return date;

    // Fallback: try to construct
    try {
      const d = new Date(date);
      return isNaN(d.getTime()) ? null : d;
    } catch (e) {
      return null;
    }
  };

  const formatDateTime = (date) => {
    const d = parseToDate(date);
    if (!d) return "N/A";
    return d.toLocaleString();
  };

  const formatTimeAgo = (date) => {
    const d = parseToDate(date);
    if (!d) return "N/A";
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60)
      return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  return (
    <div
      className="dqms-page"
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Header */}
      <div className="dqms-header border-b border-gray-200 px-8 py-3">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            QUEUE REBALANCING
          </h1>
          <div className="w-32"></div>
          <button
            onClick={() => window.history.back()}
            className="btn btn-ghost"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>

      {/* Navigation bar for sections */}
      <div className="px-8 pt-4">
        <nav className="dqms-nav" aria-label="Queue Rebalancing Sections">
          <button
            onClick={() => {
              setActiveSection("status");
              scrollToSection("rebalancing-status");
            }}
            aria-current={activeSection === "status" ? "true" : "false"}
          >
            REBALANCING STATUS
          </button>
          <button
            onClick={() => {
              setActiveSection("controls");
              scrollToSection("controls");
            }}
            aria-current={activeSection === "controls" ? "true" : "false"}
          >
            CONTROLS
          </button>
          <button
            onClick={() => {
              setActiveSection("algorithm");
              scrollToSection("rebalancing-algorithm");
            }}
            aria-current={activeSection === "algorithm" ? "true" : "false"}
          >
            REBALANCING ALGORITHM
          </button>
          <button
            onClick={() => {
              setActiveSection("manual");
              scrollToSection("create-manual-rebalance");
            }}
            aria-current={activeSection === "manual" ? "true" : "false"}
          >
            CREATE MANUAL REBALANCE
          </button>
          <button
            onClick={() => {
              setActiveSection("history");
              scrollToSection("rebalancing-history");
            }}
            aria-current={activeSection === "history" ? "true" : "false"}
          >
            REBALANCING HISTORY
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="dqms-container">
        <div className="p-8 rebalancing">
          {/* Rebalancing Status Section */}
          <div id="rebalancing-status" className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              REBALANCING STATUS
            </h2>
            <div className="rounded border border-gray-300 p-6 dqms-card">
              <div className="space-y-4">
                <div className="flex items-center text-lg">
                  <span className="font-semibold">Current Mode :&nbsp;</span>
                  <span className="font-bold text-blue-600">
                    {" "}
                    {rebalancingStatus.currentMode} (every{" "}
                    {rebalancingStatus.autoInterval} seconds)
                  </span>
                </div>
                <div className="flex items-center text-lg">
                  <span className="font-semibold">Last Rebalance :&nbsp;</span>
                  <span className="font-bold">
                    {" "}
                    {formatTimeAgo(rebalancingStatus.lastRebalance)}
                  </span>
                </div>
                <div className="flex items-center text-lg">
                  <span className="font-semibold">Tokens Moved :&nbsp;</span>
                  <span className="font-bold">
                    {" "}
                    {rebalancingStatus.tokensMoved || 0}
                  </span>
                </div>
                <div className="flex items-center text-lg">
                  <span className="font-semibold">
                    System Efficiency :&nbsp;
                  </span>
                  <span className="font-bold text-green-600">
                    {" "}
                    {rebalancingStatus.systemEfficiency || 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls Section */}
          <div id="controls" className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">CONTROLS</h2>
            <div className="rounded border border-gray-300 p-6 dqms-card">
              <div className="space-y-6">
                {/* Auto Rebalance Toggle */}
                <div className="flex items-center">
                  <span className="font-semibold text-lg">
                    Auto Rebalance :&nbsp;
                  </span>
                  <button
                    onClick={handleToggleAutoRebalance}
                    disabled={loading}
                    className={`px-8 py-2 font-bold rounded border-2 transition-all dqms-btn dqms-btn-toggle ${
                      rebalancingStatus.isAutoEnabled
                        ? "bg-green-600 hover:bg-green-700 text-white border-green-700"
                        : "bg-red-600 hover:bg-red-700 text-white border-red-700"
                    } ${
                      loading
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    aria-pressed={rebalancingStatus.isAutoEnabled}
                    aria-label="Toggle Auto Rebalance"
                  >
                    {rebalancingStatus.isAutoEnabled ? "ON" : "OFF"}
                  </button>
                </div>

                {/* Frequency Selection */}
                <div className="flex items-center">
                  <span className="font-semibold text-lg">
                    Frequency :&nbsp;
                  </span>
                  <select
                    value={selectedFrequency}
                    onChange={(e) => handleFrequencyChange(e.target.value)}
                    disabled={loading || !rebalancingStatus.isAutoEnabled}
                    className="px-4 py-2 border border-gray-300 rounded font-semibold transparent-select"
                  >
                    <option value="5">5 seconds</option>
                    <option value="10">10 seconds</option>
                    <option value="15">15 seconds</option>
                    <option value="30">30 seconds</option>
                    <option value="60">1 minute</option>
                    <option value="300">5 minutes</option>
                  </select>
                </div>

                {/* Manual Trigger Buttons */}
                <div className="flex items-center">
                  <span className="font-semibold text-lg">
                    Trigger Actions :&nbsp;
                  </span>
                  <div className="flex gap-4">
                    <button
                      onClick={handleManualRebalance}
                      disabled={loading}
                      className={`px-6 py-2 font-bold bg-red-600 hover:bg-red-700 text-white rounded border border-red-600 transition-colors dqms-btn dqms-btn-danger qr-wide-btn ${
                        loading ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      title="POST /api/admin/rebalance - Auto Rebalance"
                    >
                      REBALANCE NOW
                    </button>
                    <button
                      onClick={handleTriggerManualRebalance}
                      disabled={loading}
                      className={`px-6 py-2 font-bold bg-orange-600 hover:bg-orange-700 text-white rounded border border-orange-600 transition-colors dqms-btn dqms-btn-warning qr-wide-btn ${
                        loading ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      title="POST /api/admin/rebalancing/trigger - Manual Trigger"
                    >
                      TRIGGER REBALANCE
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rebalancing Algorithm Section */}
          <div id="rebalancing-algorithm" className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              REBALANCING ALGORITHM
            </h2>
            <div className="rounded border border-gray-300 p-6 dqms-card">
              <ol className="space-y-3 list-decimal list-inside text-gray-700">
                <li className="text-lg font-medium">Find empty counters</li>
                <li className="text-lg font-medium">
                  Find overloaded counters (&gt;1 waiting)
                </li>
                <li className="text-lg font-medium">
                  Move second token to empty counter
                </li>
                <li className="text-lg font-medium">Notify affected users</li>
                <li className="text-lg font-medium">Log operation</li>
              </ol>
            </div>
          </div>

          {/* Manual Rebalance Form Section */}
          <div id="create-manual-rebalance" className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">
                CREATE MANUAL REBALANCE
              </h2>
              <button
                onClick={() =>
                  setShowManualRebalanceForm(!showManualRebalanceForm)
                }
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded border border-blue-600 dqms-btn dqms-btn-default"
                aria-expanded={showManualRebalanceForm}
              >
                {showManualRebalanceForm ? "Collapse" : "Expand"}
              </button>
            </div>

            {showManualRebalanceForm && (
              <div className="rounded border border-gray-300 p-6 dqms-card">
                <form
                  onSubmit={handleManualRebalanceSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className="block font-semibold text-white mb-2">
                      Token ID *
                    </label>
                    <input
                      list="tokens-list"
                      value={manualRebalanceForm.tokenId}
                      onChange={(e) =>
                        setManualRebalanceForm({
                          ...manualRebalanceForm,
                          tokenId: e.target.value,
                        })
                      }
                      disabled={loading}
                      placeholder="Type or paste token number or select from list"
                      className="w-full px-4 py-2 border border-gray-300 rounded font-semibold text-gray-700 bg-white"
                    />
                    <datalist id="tokens-list">
                      <option value="" />
                      {allTokens.map((token) => (
                        <option
                          key={token.id}
                          value={`${token.tokenNumber} (ID:${token.id})`}
                        >
                          {`${token.tokenNumber} - Counter ${token.counter}`}
                        </option>
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block font-semibold text-white mb-2">
                      From Counter *
                    </label>
                    <input
                      type="number"
                      value={manualRebalanceForm.fromCounter}
                      onChange={(e) =>
                        setManualRebalanceForm({
                          ...manualRebalanceForm,
                          fromCounter: e.target.value,
                        })
                      }
                      placeholder="Enter current counter number"
                      disabled={loading}
                      className="w-full px-4 py-2 border border-gray-300 rounded font-semibold text-gray-700"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-white mb-2">
                      To Counter *
                    </label>
                    <input
                      type="number"
                      value={manualRebalanceForm.toCounter}
                      onChange={(e) =>
                        setManualRebalanceForm({
                          ...manualRebalanceForm,
                          toCounter: e.target.value,
                        })
                      }
                      placeholder="Enter target counter number"
                      disabled={loading}
                      className="w-full px-4 py-2 border border-gray-300 rounded font-semibold text-gray-700"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-white mb-2">
                      Reason (Optional)
                    </label>
                    <textarea
                      value={manualRebalanceForm.reason}
                      onChange={(e) =>
                        setManualRebalanceForm({
                          ...manualRebalanceForm,
                          reason: e.target.value,
                        })
                      }
                      placeholder="Enter reason for rebalancing"
                      disabled={loading}
                      rows="3"
                      className="w-full px-4 py-2 border border-gray-300 rounded font-semibold text-gray-700"
                    />
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-gray-200">
                    <button
                      type="submit"
                      disabled={loading}
                      className={`px-6 py-2 font-bold bg-green-600 hover:bg-green-700 text-white rounded border border-green-600 transition-colors dqms-btn dqms-btn-primary ${
                        loading ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      SUBMIT REBALANCE
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowManualRebalanceForm(false);
                        setManualRebalanceForm({
                          tokenId: "",
                          fromCounter: "",
                          toCounter: "",
                          reason: "",
                        });
                      }}
                      disabled={loading}
                      className="px-6 py-2 font-bold bg-gray-500 hover:bg-gray-600 text-white rounded border border-gray-500 transition-colors dqms-btn dqms-btn-default"
                    >
                      CANCEL
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Rebalancing History Section */}
          <div id="rebalancing-history" className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              REBALANCING HISTORY
            </h2>
            <div className="rounded border border-gray-300 overflow-hidden dqms-card">
              <table
                className="w-full dqms-table"
                style={{ borderCollapse: "separate", borderSpacing: 0 }}
              >
                <thead>
                  <tr>
                    <th
                      className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                      style={{ minWidth: 200 }}
                    >
                      Token
                    </th>
                    <th
                      className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                      style={{ minWidth: 150 }}
                    >
                      From
                    </th>
                    <th
                      className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                      style={{ minWidth: 150 }}
                    >
                      To
                    </th>
                    <th
                      className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                      style={{ minWidth: 150 }}
                    >
                      Timestamp
                    </th>
                    <th
                      className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                      style={{ minWidth: 200 }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rebalancingHistory && rebalancingHistory.length > 0 ? (
                    rebalancingHistory.slice(0, 10).map((entry, index) => (
                      <tr
                        key={index}
                        className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="px-6 py-4 text-sm text-gray-700 font-mono text-center align-middle dqms-mono">
                          {entry.tokenNumber || entry.token || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 font-semibold text-center align-middle">
                          {entry.fromCounter || entry.from || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 font-semibold text-center align-middle">
                          {entry.toCounter || entry.to || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 text-center align-middle">
                          {formatDateTime(
                            entry.rebalancedAt || entry.timestamp
                          )}
                        </td>
                        <td className="px-5 py-4 text-sm text-center align-middle">
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => handleViewRebalancing(entry.id)}
                              disabled={loading}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded transition-colors disabled:opacity-50 dqms-btn dqms-btn-secondary qr-action-btn"
                              title="GET /api/admin/rebalancing/{id}"
                              aria-label={`View rebalancing ${entry.id}`}
                            >
                              VIEW
                            </button>
                            <button
                              onClick={() => handleDeleteRebalancing(entry.id)}
                              disabled={loading}
                              className="px-3 py-1 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded transition-colors disabled:opacity-50 dqms-btn dqms-btn-danger qr-action-btn"
                              title="DELETE /api/admin/rebalancing/{id}"
                              aria-label={`Delete rebalancing ${entry.id}`}
                            >
                              DELETE
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-6 py-8 text-center text-gray-500"
                      >
                        {loading
                          ? "Loading history..."
                          : "No rebalancing history available"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detail Modal */}
          {showDetailModal && selectedRebalancing && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 dqms-modal">
              <div className="bg-white rounded border border-gray-300 p-8 max-w-2xl w-full mx-4 dqms-modal-content">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-800">
                    REBALANCING DETAILS
                  </h2>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      setSelectedRebalancing(null);
                    }}
                    className="text-gray-600 hover:text-gray-800 font-bold text-xl"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      ID:
                    </span>
                    <span className="text-gray-600 qr-value">
                      {selectedRebalancing.id}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      Token Number:
                    </span>
                    <span className="text-gray-600 font-mono qr-value">
                      {selectedRebalancing.tokenNumber}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      Token ID:
                    </span>
                    <span className="text-gray-600 qr-value">
                      {selectedRebalancing.tokenId}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      From Counter:
                    </span>
                    <span className="text-gray-600 qr-value">
                      Counter {selectedRebalancing.fromCounter}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      To Counter:
                    </span>
                    <span className="text-gray-600 qr-value">
                      Counter {selectedRebalancing.toCounter}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      Reason:
                    </span>
                    <span className="text-gray-600 qr-value">
                      {selectedRebalancing.reason || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      Branch ID:
                    </span>
                    <span className="text-gray-600 qr-value">
                      {selectedRebalancing.branchId || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      Rebalanced At:
                    </span>
                    <span className="text-gray-600 qr-value">
                      {formatDateTime(selectedRebalancing.rebalancedAt)}
                    </span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span className="font-semibold text-gray-700 qr-label">
                      Created At:
                    </span>
                    <span className="text-gray-600 qr-value">
                      {formatDateTime(selectedRebalancing.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() =>
                      handleDeleteRebalancing(selectedRebalancing.id)
                    }
                    disabled={loading}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded transition-colors disabled:opacity-50 dqms-btn dqms-btn-secondary qr-wide-btn"
                  >
                    DELETE RECORD
                  </button>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      setSelectedRebalancing(null);
                    }}
                    disabled={loading}
                    className="px-3 py-1 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded transition-colors disabled:opacity-50 dqms-btn dqms-btn-danger qr-action-btn"
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QueueRebalancing;
