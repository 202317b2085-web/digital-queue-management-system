import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNotification } from "../../hooks/useNotification";
import { employeeService } from "../../services/employeeService";
import HoldConfirmationDialog from "./HoldConfirmationDialog";
import "./employee-dashboard.css";
import { useRefresh } from "../../contexts/RefreshContext";
import employeeBg from "../../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [currentToken, setCurrentToken] = useState(null);
  const [queuePreview, setQueuePreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [pendingHoldToken, setPendingHoldToken] = useState(null);
  const [stats, setStats] = useState({ served: 0, pending: 0, avgTime: 0 });
  const [serviceTime, setServiceTime] = useState(0);
  const { triggerRefresh } = useRefresh();
  const [activeTab, setActiveTab] = useState("counter"); // 'counter', 'statistics', 'queue'

  // Fetch queue data
  const fetchQueueData = useCallback(async () => {
    try {
      // Pass employee ID to filter tokens by employee's assigned counter
      const employeeId = user?.id;
      const response = await employeeService.getPendingTokens(employeeId);
      const allTokens = response.data || [];

      // First token is current, rest are queue preview
      if (allTokens.length > 0) {
        setCurrentToken(allTokens[0]);
        setQueuePreview(allTokens.slice(1, 4)); // Next 3 tokens
      } else {
        setCurrentToken(null);
        setQueuePreview([]);
      }

      // Update stats
      setStats({
        served: 28,
        pending: allTokens.length,
        avgTime: 11,
      });
    } catch (error) {
      console.error("Failed to fetch queue:", error);
      showNotification("Failed to load queue", "error");
    }
  }, [user, showNotification]);

  useEffect(() => {
    fetchQueueData();
  }, [fetchQueueData]);

  // register manual refresh handler
  const { register } = useRefresh();
  useEffect(() => {
    const unregister = register(fetchQueueData);
    return () => unregister();
  }, [register, fetchQueueData]);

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

  const handleCallNext = async () => {
    console.log("📞 CALL NEXT BUTTON CLICKED!");
    setLoading(true);
    try {
      // Determine the counter number to send to backend.
      // Some user objects contain an assigned counter (counter, assignedCounter, counterId, etc.).
      let counter = null;
      const candidateProps = [
        "counter",
        "assignedCounter",
        "counterId",
        "counterIndex",
        "counterNumber",
      ];
      for (const p of candidateProps) {
        const v = user?.[p];
        if (v !== undefined && v !== null && v !== "") {
          const n = parseInt(v, 10);
          if (!isNaN(n) && n > 0) {
            counter = n;
            break;
          }
        }
      }

      // As a last resort, only use user.id if it's a reasonable small counter number (<= 10).
      if (counter === null && user?.id !== undefined && user?.id !== null) {
        const uid = parseInt(user.id, 10);
        if (!isNaN(uid) && uid > 0 && uid <= 10) counter = uid;
      }

      // Final fallback to 1 to avoid sending an out-of-range counter which can crash server logic.
      if (counter === null) {
        counter = 1;
        console.warn(
          "No counter found on user object — falling back to counter=1"
        );
        showNotification(
          "No counter configured for this user; using default counter 1",
          "warning"
        );
      }

      console.log("👤 User info -> id:", user?.id, "selectedCounter:", counter);
      console.log("🏢 Branch ID:", user?.branchId);

      if (!user?.branchId) {
        alert("❌ ERROR: Branch ID is missing!");
        showNotification("Branch ID is missing", "error");
        setLoading(false);
        return;
      }

      // If there's a current token, complete it first so it moves to COMPLETED state
      if (currentToken && currentToken.id) {
        try {
          console.log(
            "Completing current token before calling next, tokenId:",
            currentToken.id
          );
          await employeeService.completeToken(currentToken.id);
          // Clear current token locally — queue fetch will refresh
          setCurrentToken(null);
          showNotification("Token completed before calling next", "success");
        } catch (completeErr) {
          console.error(
            "Failed to complete current token before calling next:",
            completeErr
          );
          // Continue to attempt calling next even if complete failed — but inform user
          showNotification(
            "Failed to complete current token; attempting to call next",
            "warning"
          );
        }
      }

      console.log(
        "📤 Sending API request to serveNextCustomer (fallback /employee/next) with counter:",
        counter
      );
      // Use serveNextCustomer which calls /api/employee/next?counterId=... and returns TokenResponseDto
      const response = await employeeService.serveNextCustomer(counter);
      console.log("✅ Full API Response:", response);
      console.log("Response data:", response?.data);
      console.log("Response status:", response?.status);

      // Handle the response - axios wraps data in .data property
      const tokenData = response?.data;

      // Handle empty-string response from backend (some endpoints return empty body "" when no token)
      const isEmptyString =
        typeof tokenData === "string" && tokenData.trim() === "";

      if (!tokenData || isEmptyString) {
        // No token available
        alert("⚠️ No waiting tokens in queue!");
        showNotification("No waiting tokens in queue", "info");
        setCurrentToken(null);
      } else if (tokenData && tokenData.tokenNumber) {
        console.log("🎫 NEW TOKEN RECEIVED:", tokenData.tokenNumber);
        console.log("Setting current token:", tokenData);
        setCurrentToken(tokenData);
        showNotification(
          `✅ Next customer called! Token: ${tokenData.tokenNumber}`,
          "success"
        );
        alert(
          `✅ New Token: ${tokenData.tokenNumber}\n Service: ${
            tokenData.serviceType || tokenData.serviceCode || ""
          }`
        );
        await fetchQueueData();
      } else {
        console.warn("⚠️ Unexpected response structure:", tokenData);
        alert("⚠️ Unexpected response: " + JSON.stringify(tokenData));
        showNotification("Unexpected response from server", "warning");
      }
    } catch (error) {
      console.error("❌ Call next ERROR:", error);
      console.error("Error message:", error.message);
      console.error("Error response data:", error.response?.data);
      alert(`❌ ERROR: ${error.message}`);
      showNotification(error.message || "Failed to call next token", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!currentToken) return;
    setLoading(true);
    try {
      await employeeService.completeToken(currentToken.id);
      setCurrentToken(null);
      showNotification("Token completed!", "success");
      await fetchQueueData();
    } catch (error) {
      showNotification("Failed to complete token", "error");
    } finally {
      setLoading(false);
    }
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
      await fetchQueueData();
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

  return (
    <div style={bgStyle}>
      <div className="employee-dashboard min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header + Navigation (single large header for desktop) */}
          <header className="mb-8">
            <div className="bg-white rounded-lg shadow-md p-4 flex flex-col md:flex-row items-center md:items-center justify-between gap-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-800">
                Employee Dashboard
              </h1>

              <nav className="ed-nav flex flex-wrap items-center gap-2 justify-end">
                <button
                  onClick={async () => {
                    try {
                      // trigger global refresh handlers and also explicitly refresh this page
                      await triggerRefresh();
                    } catch (e) {
                      console.error("triggerRefresh error", e);
                    }
                    try {
                      await fetchQueueData();
                    } catch (e) {
                      console.error("fetchQueueData error", e);
                    }
                  }}
                  title="Refresh"
                  className="bg-blue-600 hover:bg-blue-800 px-4 py-2 rounded transition text-base md:text-lg font-medium mr-2"
                >
                  🔄 Refresh
                </button>

                <button
                  onClick={() => setActiveTab("counter")}
                  className={`flex items-center gap-1 px-4 py-2 text-base md:text-lg font-bold rounded-lg transition whitespace-nowrap ${
                    activeTab === "counter"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  🎯 Counter
                </button>

                <button
                  onClick={() => setActiveTab("statistics")}
                  className={`flex items-center gap-1 px-4 py-2 text-base md:text-lg font-bold rounded-lg transition whitespace-nowrap ${
                    activeTab === "statistics"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  📊 Statistics
                </button>

                <button
                  onClick={() => setActiveTab("queue")}
                  className={`flex items-center gap-1 px-4 py-2 text-base md:text-lg font-bold rounded-lg transition whitespace-nowrap ${
                    activeTab === "queue"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  📋 Upcoming Queue
                </button>

                {/* Token Status Filters */}
                <button
                  onClick={() => (window.location.href = "/employee/held")}
                  className="flex items-center gap-1 px-4 py-2 text-base md:text-lg font-bold rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition whitespace-nowrap"
                >
                  ⏸ Held Tokens
                </button>
                <button
                  onClick={() => (window.location.href = "/employee/completed")}
                  className="flex items-center gap-1 px-4 py-2 text-base md:text-lg font-bold rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition whitespace-nowrap"
                >
                  ✅ Completed Tokens
                </button>
                <button
                  onClick={() => (window.location.href = "/employee/cancelled")}
                  className="flex items-center gap-1 px-4 py-2 text-base md:text-lg font-bold rounded-lg bg-purple-100 text-purple-700 hover:bg-purple-200 transition whitespace-nowrap"
                >
                  ❌ Cancelled Tokens
                </button>
              </nav>
            </div>
          </header>

          {/* Customer Queue Processing - Centered Section */}
          {activeTab === "counter" && (
            <>
              <div className="now-serving-container">
                <div className="now-serving-box">
                  {currentToken ? (
                    <>
                      <h2 class="topic">Customer Queue Processing</h2>
                      <div className="bg-green-50 border-4 border-green-500 rounded-lg p-8 mb-8 text-center">
                        {/* <p className="text-gray-600 text-sm mb-6 font-semibold">Customer Queue Processing</p> */}
                        <p className="text-sm text-gray-600 mb-2 font-semibold">
                          Token Number -{" "}
                          <span className="text-5xl font-bold text-green-600">
                            {currentToken.tokenNumber}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600 mb-6 font-semibold">
                          Service Code -{" "}
                          <span className="text-lg font-bold text-gray-800">
                            {currentToken.serviceType || "Service"}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600 mb-6">
                          Customer ID: {currentToken.userId || "-"}
                        </p>
                        <p className="text-sm text-gray-600 mb-6">
                          Counter:{" "}
                          <span className="text-lg font-bold text-gray-800">
                            {currentToken.counter ||
                              currentToken.assignedCounter ||
                              "-"}
                          </span>
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="bg-yellow-50 border-4 border-yellow-400 rounded-lg p-8 text-center mb-8">
                      <p className="text-2xl font-bold text-yellow-700">
                        No Customer Currently Serving
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons - Centered */}
              {currentToken && (
                <div className="action-buttons-container">
                  <button
                    onClick={handleHoldClick}
                    disabled={loading}
                    className="bg-orange-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-orange-600 disabled:opacity-50 transition text-lg triple-btn hold-btn"
                  >
                    Hold
                  </button>
                  <button
                    onClick={handleComplete}
                    disabled={loading}
                    className="bg-green-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-green-600 disabled:opacity-50 transition text-lg triple-btn complete-btn"
                  >
                    Complete
                  </button>
                  <button
                    onClick={handleCallNext}
                    disabled={loading}
                    className="bg-red-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-red-700 disabled:opacity-50 transition text-lg triple-btn next-btn"
                  >
                    Complete & Call Next
                  </button>
                </div>
              )}

              {/* Actions Section - Centered */}
              <div className="actions-section">
                <h3>⚡ Actions</h3>
                <div className="action-btn-group">
                  <button
                    onClick={() =>
                      (window.location.href = "/employee/operations")
                    }
                    className="action-btn action-btn-secondary"
                  >
                    📊 View Detailed Operations Panel
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Main Counter Display */}
          <div className="grid grid-cols-3 gap-6 mb-6">
            {/* Left Column - Customer Queue Processing Card */}
            <div className="col-span-2">
              {activeTab === "counter" && (
                <div
                  className="bg-white rounded-xl shadow-lg p-8 ed-card"
                  style={{ display: "none" }}
                >
                  {currentToken ? (
                    <>
                      <div className="bg-green-50 border-4 border-green-500 rounded-lg p-8 mb-8 text-center">
                        <p className="text-gray-600 text-sm mb-6 font-semibold">
                          Customer Queue Processing
                        </p>
                        <p className="text-sm text-gray-600 mb-2 font-semibold">
                          Token Number -{" "}
                          <span className="text-5xl font-bold text-green-600">
                            {currentToken.tokenNumber}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600 mb-6 font-semibold">
                          Service Code -{" "}
                          <span className="text-lg font-bold text-gray-800">
                            {currentToken.serviceType || "Service"}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600 mb-6">
                          Customer ID: {currentToken.userId || "-"}
                        </p>
                        <p className="text-sm text-gray-600 mb-6">
                          Counter:{" "}
                          <span className="text-lg font-bold text-gray-800">
                            {currentToken.counter ||
                              currentToken.assignedCounter ||
                              "-"}
                          </span>
                        </p>
                      </div>

                      {/* Action Buttons: HOLD | COMPLETE | CALL NEXT (inline) with 3 space gaps */}
                      <div className="flex gap-8 mb-8 items-center justify-center">
                        <button
                          onClick={handleHoldClick}
                          disabled={loading}
                          className="bg-orange-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-orange-600 disabled:opacity-50 transition text-lg triple-btn hold-btn"
                        >
                          Hold
                        </button>
                        <span className="text-gray-400 text-2xl"> </span>
                        <button
                          onClick={handleComplete}
                          disabled={loading}
                          className="bg-green-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-green-600 disabled:opacity-50 transition text-lg triple-btn complete-btn"
                        >
                          Complete
                        </button>
                        <span className="text-gray-400 text-2xl"> </span>
                        <button
                          onClick={handleCallNext}
                          disabled={loading}
                          className="bg-red-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-red-700 disabled:opacity-50 transition text-lg triple-btn next-btn"
                        >
                          Complete & Call Next
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="bg-yellow-50 border-4 border-yellow-400 rounded-lg p-8 text-center mb-8">
                      <p className="text-2xl font-bold text-yellow-700">
                        No Customer Currently Serving
                      </p>
                    </div>
                  )}

                  {/* Duplicate full-width CALL NEXT removed — use inline action row */}
                </div>
              )}

              {activeTab === "statistics" && (
                <div className="bg-white rounded-xl shadow-lg p-8 ed-card">
                  <h2 className="text-3xl font-bold text-gray-800 mb-8">
                    Statistics
                  </h2>
                  <div className="space-y-6">
                    <div className="flex justify-between items-center py-3">
                      <span className="text-lg text-gray-600 font-semibold">
                        Served today:
                      </span>
                      <span className="text-3xl font-bold text-blue-600">
                        {stats.served}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-3">
                      <span className="text-lg text-gray-600 font-semibold">
                        Pending:
                      </span>
                      <span className="text-3xl font-bold text-purple-600">
                        {stats.pending}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-3">
                      <span className="text-lg text-gray-600 font-semibold">
                        Average time:
                      </span>
                      <span className="text-3xl font-bold text-indigo-600">
                        {stats.avgTime} mins
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-3">
                      <span className="text-lg text-gray-600 font-semibold">
                        Queue Status:
                      </span>
                      <span className="text-2xl font-bold text-red-600">
                        ⚠️ Imbalance
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "queue" && (
                <div className="bg-white rounded-xl shadow-lg p-8 ed-card queue-preview">
                  <h2 className="text-3xl font-bold text-gray-800 mb-6">
                    Upcoming Queue
                  </h2>
                  {queuePreview.length > 0 ? (
                    <div className="space-y-6">
                      {queuePreview.map((token, index) => (
                        <div
                          key={token.id}
                          className="p-6 bg-gray-50 rounded-lg border-l-4 border-blue-500 hover:bg-blue-50 transition token-card"
                        >
                          <p className="text-3xl font-bold text-gray-700 mb-4">
                            {index + 1}️⃣
                          </p>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600 font-semibold">
                                Token Number:{" "}
                              </span>
                              <span className="font-bold text-lg text-blue-600">
                                {token.tokenNumber}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600 font-semibold">
                                Service Code:{" "}
                              </span>
                              <span className="font-bold text-lg text-gray-800">
                                {token.serviceType || "Service"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600 font-semibold">
                                Status:{" "}
                              </span>
                              <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full font-semibold text-sm">
                                {token.status || "WAITING"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {stats.pending > 3 && (
                        <p className="text-center text-gray-600 mt-6 pt-6 border-t text-lg font-semibold">
                          Queue Length: {stats.pending - 1} more customers
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-12 text-lg">
                      No more customers in queue
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right Column - Shows based on active tab */}
            <div
              className="bg-white rounded-xl shadow-lg p-6"
              style={{ display: "none" }}
            >
              {activeTab === "counter" && (
                <>
                  <h3 className="text-xl font-bold mb-4 text-gray-800">
                    Actions
                  </h3>
                  <div className="space-y-3">
                    <button
                      onClick={fetchQueueData}
                      className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition"
                    >
                      🔄 Refresh Data
                    </button>
                    <button
                      onClick={() =>
                        (window.location.href = "/employee/operations")
                      }
                      className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition"
                    >
                      📊 View Detailed Operations Panel
                    </button>
                  </div>
                </>
              )}

              {activeTab === "statistics" && (
                <>
                  <h3 className="text-xl font-bold mb-4 text-gray-800">
                    Actions
                  </h3>
                  <div className="space-y-3">
                    <button
                      onClick={() =>
                        (window.location.href = "/employee/operations")
                      }
                      className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                    >
                      📊 View Detailed Operations Panel
                    </button>
                    <button
                      onClick={fetchQueueData}
                      className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition"
                    >
                      🔄 Refresh Data
                    </button>
                  </div>
                </>
              )}

              {activeTab === "queue" && (
                <>
                  <h3 className="text-xl font-bold mb-6 text-gray-800">
                    Queue Info
                  </h3>
                  <div className="space-y-6">
                    <div className="flex justify-between items-center py-3">
                      <span className="text-gray-600 font-semibold">
                        Total in Queue:{" "}
                      </span>
                      <span className="text-2xl font-bold text-blue-600">
                        {stats.pending}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-3">
                      <span className="text-gray-600 font-semibold">
                        Previewed:{" "}
                      </span>
                      <span className="text-2xl font-bold text-green-600">
                        {queuePreview.length}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        (window.location.href = "/employee/operations")
                      }
                      className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition mt-6"
                    >
                      📊 View Detailed Operations Panel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Navigation to Operations Panel (button removed — use Actions panel) */}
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

export default EmployeeDashboard;
