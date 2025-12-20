import React, { useState, useEffect, useCallback } from "react";
// removed unused useAuth import
import "./CounterOperationsPanel.css";
import { useNotification } from "../../hooks/useNotification";
import { employeeService } from "../../services/employeeService";
import { adminService } from "../../services/adminService";
import HoldConfirmationDialog from "./HoldConfirmationDialog";
import { useRefresh } from "../../contexts/RefreshContext";
import employeeBg from "../../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const CounterOperationsPanel = () => {
  // no direct use of user in this component
  const { showNotification } = useNotification();
  const [currentToken, setCurrentToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [pendingHoldToken, setPendingHoldToken] = useState(null);
  const [stats, setStats] = useState({
    served: 0,
    avgTime: 0,
    queueLength: 0,
    waitTime: 0,
  });
  const [serviceTime, setServiceTime] = useState(0);
  const [queueImbalance, setQueueImbalance] = useState(false);
  const [activeTab, setActiveTab] = useState("current"); // 'current' | 'statistics' | 'imbalance'

  // Fetch current token and queue info
  const fetchData = useCallback(async () => {
    try {
      const response = await employeeService.getPendingTokens();
      const allTokens = response.data || [];

      if (allTokens.length > 0) {
        setCurrentToken(allTokens[0]);
        setStats({
          served: 28,
          avgTime: 11,
          queueLength: allTokens.length - 1,
          waitTime: Math.ceil(((allTokens.length - 1) * 15) / 10),
        });

        // Detect queue imbalance (if queue length > 7)
        setQueueImbalance(allTokens.length > 7);
      } else {
        setCurrentToken(null);
        setStats({ served: 28, avgTime: 11, queueLength: 0, waitTime: 0 });
        setQueueImbalance(false);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
      showNotification("Failed to load counter data", "error");
    }
  }, [showNotification]);

  // Removed auto-refresh. Fetch data only on mount or manual refresh.
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // register refresh handler
  const { register } = useRefresh();
  useEffect(() => {
    const unregister = register(fetchData);
    return () => unregister();
  }, [register, fetchData]);

  // Track service time for current token
  useEffect(() => {
    if (!currentToken) {
      setServiceTime(0);
      return;
    }

    const startTime = Date.now();
    const timer = setInterval(() => {
      setServiceTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [currentToken]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const handleHoldClick = () => {
    if (!currentToken) return;
    setPendingHoldToken(currentToken);
    setShowHoldModal(true);
  };

  const confirmHold = async () => {
    if (!pendingHoldToken) return;
    setShowHoldModal(false);
    setLoading(true);
    try {
      await employeeService.holdToken(pendingHoldToken.id);
      showNotification("Token put on hold", "info");
      setCurrentToken(null);
      await fetchData();
    } catch (error) {
      showNotification("Failed to hold token", "error");
    } finally {
      setLoading(false);
      setPendingHoldToken(null);
    }
  };

  const cancelHold = () => {
    setShowHoldModal(false);
    setPendingHoldToken(null);
  };

  const handleComplete = async () => {
    if (!currentToken) return;
    setLoading(true);
    try {
      await employeeService.completeToken(currentToken.id);
      showNotification("Token completed!", "success");
      setCurrentToken(null);
      await fetchData();
    } catch (error) {
      showNotification("Failed to complete token", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!currentToken) return;
    // Ask operator for target counter number
    let target = null;
    try {
      target = prompt("Enter target counter number to transfer this token to:");
    } catch (e) {
      console.warn("Prompt not available", e);
      return;
    }
    if (!target) return;
    const targetNum = parseInt(target, 10);
    if (isNaN(targetNum) || targetNum <= 0) {
      showNotification("Invalid counter number", "error");
      return;
    }

    setLoading(true);
    try {
      await employeeService.transferToken(currentToken.id, targetNum);
      showNotification("Token transferred to another counter", "success");
      setCurrentToken(null);
      await fetchData();
    } catch (error) {
      console.error("Transfer failed:", error);
      const msg =
        error.message ||
        error.response?.data?.error ||
        "Failed to transfer token";
      showNotification(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoRebalance = async () => {
    try {
      setLoading(true);
      showNotification("Auto rebalance initiated...", "info");

      // Call admin endpoint to trigger rebalance
      const resp = await adminService.triggerRebalance();

      // Backend may return a message in resp.data
      console.log("Rebalance response:", resp);
      const message = resp?.data || resp?.statusText || "Rebalance completed";
      // Show an immediate alert so the operator notices the result
      try {
        alert(`🔁 Rebalance result: ${message}`);
      } catch (e) {
        console.log("Could not show alert:", e);
      }

      // Refresh UI data after rebalance (allow slight delay for backend operations)
      await new Promise((resolve) => setTimeout(resolve, 200));
      await fetchData();

      showNotification("Queue rebalanced successfully!", "success");
    } catch (error) {
      console.error("Auto rebalance failed:", error);
      const msg =
        error.message ||
        error.response?.data?.error ||
        "Failed to rebalance queue";
      showNotification(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={bgStyle}>
      <div className="dqms-counter-root min-h-screen bg-app-gradient p-6">
        <div className="dqms-container max-w-4xl mx-auto">
          {/* Header */}
          <div className="dqms-header flex items-center justify-between mb-8">
            <div className="dqms-header-left flex items-center gap-4">
              <button
                onClick={() => (window.location.href = "/employee/counter")}
                className="dqms-compact-btn"
                aria-label="menu"
              >
                ☰
              </button>
              <h1 className="dqms-title">Counter Operations</h1>
            </div>
            <button
              type="button"
              onClick={fetchData}
              className="dqms-icon-btn"
              title="Refresh"
            >
              🔄 Refresh
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="dqms-tabs flex gap-3 mb-6">
            <button
              onClick={() => setActiveTab("current")}
              className={`dqms-tab-button ${
                activeTab === "current" ? "active" : ""
              }`}
            >
              Current Customer
            </button>
            <button
              onClick={() => setActiveTab("statistics")}
              className={`dqms-tab-button ${
                activeTab === "statistics" ? "active" : ""
              }`}
            >
              Statistics
            </button>
            <button
              onClick={() => setActiveTab("imbalance")}
              className={`dqms-tab-button ${
                activeTab === "imbalance" ? "active" : ""
              }`}
            >
              Queue Imbalance Detected
            </button>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {/* Current Customer Tab */}
            {activeTab === "current" && (
              <div className="dqms-card bg-card rounded-xl shadow-md p-8">
                <h2 className="dqms-card-title">Current Customer</h2>
                {currentToken ? (
                  <>
                    <div className="space-y-4 mb-8">
                      <div className="dqms-row">
                        <span className="dqms-label">Token Number:</span>
                        <span className="dqms-token">
                          {currentToken.tokenNumber}
                        </span>
                      </div>

                      <div className="dqms-row">
                        <span className="dqms-label">Service Code:</span>
                        <span className="dqms-muted">
                          {currentToken.serviceType || "Service"} (ACC001)
                        </span>
                      </div>

                      <div className="dqms-row">
                        <span className="dqms-label">Serving Time:</span>
                        <span className="dqms-time">
                          {formatTime(serviceTime)}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="dqms-actions">
                      <button
                        onClick={handleHoldClick}
                        disabled={loading}
                        className="dqms-btn dqms-btn-hold"
                      >
                        HOLD
                      </button>
                      <button
                        onClick={handleComplete}
                        disabled={loading}
                        className="dqms-btn dqms-btn-complete"
                      >
                        COMPLETE
                      </button>
                      <button
                        onClick={handleTransfer}
                        disabled={loading}
                        className="dqms-btn dqms-btn-transfer"
                      >
                        TRANSFER
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="dqms-empty">
                    <p className="dqms-empty-title">No current customer</p>
                    <p className="dqms-empty-sub">
                      Click CALL NEXT to serve the next customer
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Statistics Tab */}
            {activeTab === "statistics" && (
              <div className="dqms-card bg-card rounded-xl shadow-md p-8">
                <h2 className="dqms-card-title">Statistics</h2>
                <div className="dqms-stats">
                  <div className="dqms-stat">
                    <span className="dqms-stat-label">Tokens Served Today</span>
                    <span className="dqms-stat-value">{stats.served}</span>
                  </div>
                  <div className="dqms-stat">
                    <span className="dqms-stat-label">Avg Service Time</span>
                    <span className="dqms-stat-value">{stats.avgTime}m</span>
                  </div>
                  <div className="dqms-stat">
                    <span className="dqms-stat-label">
                      Current Queue Length
                    </span>
                    <span className="dqms-stat-value">{stats.queueLength}</span>
                  </div>
                  <div className="dqms-stat">
                    <span className="dqms-stat-label">Next Wait Time</span>
                    <span className="dqms-stat-value">~{stats.waitTime}m</span>
                  </div>
                </div>
              </div>
            )}

            {/* Imbalance Tab */}
            {activeTab === "imbalance" &&
              (queueImbalance ? (
                <div className="dqms-imbalance">
                  <div className="dqms-imbalance-left">⚠️</div>
                  <div className="dqms-imbalance-body">
                    <h3 className="dqms-imbalance-title">
                      Queue Imbalance Detected
                    </h3>
                    <p className="dqms-imbalance-desc">
                      Counter 1 has 12 customers, yours has {stats.queueLength}
                    </p>
                    <button
                      onClick={handleAutoRebalance}
                      disabled={loading}
                      className="dqms-btn dqms-btn-rebalance"
                    >
                      AUTO REBALANCE SUGGESTED
                    </button>
                  </div>
                </div>
              ) : (
                <div className="dqms-card bg-success rounded-lg p-6 text-center">
                  <p className="dqms-success-text">
                    No queue imbalance detected
                  </p>
                </div>
              ))}

            {/* Back Button */}
            <div className="text-center pt-4">
              <button
                onClick={() => (window.location.href = "/employee/counter")}
                className="dqms-back-btn"
              >
                Back to Counter
              </button>
            </div>
          </div>
        </div>

        {/* Hold Confirmation Modal */}
        <HoldConfirmationDialog
          isOpen={showHoldModal}
          token={pendingHoldToken}
          onConfirm={confirmHold}
          onCancel={cancelHold}
        />
      </div>
    </div>
  );
};

export default CounterOperationsPanel;
