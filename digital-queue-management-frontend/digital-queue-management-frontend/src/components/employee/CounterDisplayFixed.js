import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useWebSocket } from "../../hooks/useWebSocket";
import { useNotification } from "../../hooks/useNotification";
import { employeeService } from "../../services/employeeService";
import { customerService } from "../../services/customerService";
import TokenOperations from "./TokenOperations";
import EmployeeStats from "./EmployeeStats";
import HoldConfirmationDialog from "./HoldConfirmationDialog";
import HeldTokensList from "./HeldTokensList";
import employeeBg from "../../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const CounterDisplay = () => {
  const { user } = useAuth();
  const [currentToken, setCurrentToken] = useState(null);
  const [queuePreview, setQueuePreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [heldTokensRefresh, setHeldTokensRefresh] = useState(0);
  const { showNotification } = useNotification();

  // WebSocket listener for queue updates
  useWebSocket(`/topic/branch.${user?.branchId}.queue`, (message) => {
    if (message?.action === "CALL_NEXT") {
      setCurrentToken(message.token);
      playNotificationSound();
    } else if (message?.action === "NEW_TOKEN") {
      // Update queue preview
      fetchQueuePreview();
    } else if (message?.action === "HOLD") {
      // Refresh held tokens when a token is put on hold
      setHeldTokensRefresh((prev) => prev + 1);
    }
  });

  const fetchQueuePreview = async () => {
    try {
      const response = await employeeService.getPendingTokens();
      setQueuePreview((response.data || []).slice(0, 3));
    } catch (error) {
      showNotification("Failed to load queue", "error");
    }
  };

  useEffect(() => {
    const initializeQueue = async () => {
      try {
        const response = await employeeService.getPendingTokens();
        setQueuePreview((response.data || []).slice(0, 3));
      } catch (error) {
        showNotification("Failed to load queue", "error");
      }
    };

    initializeQueue();
  }, [showNotification]);

  const handleCallNext = async () => {
    setLoading(true);
    try {
      const counterId =
        user?.counterId || user?.assignedCounter || user?.id || 1;
      const response = await employeeService.callNext(user.branchId, counterId);
      setCurrentToken(response.data);
      showNotification("Next customer called!", "success");
      fetchQueuePreview();
    } catch (error) {
      const msg =
        error?.message || error?.response?.data?.error || "No waiting tokens";
      showNotification(msg, "warning");
    } finally {
      setLoading(false);
    }
  };

  // COMPLETE: only completes the current token and DOES NOT call next
  const handleComplete = async () => {
    if (!currentToken) return;
    setLoading(true);
    try {
      await employeeService.completeToken(currentToken.id);
      setCurrentToken(null);
      showNotification("Token completed!", "success");
      fetchQueuePreview();
    } catch (error) {
      showNotification("Failed to complete token", "error");
    } finally {
      setLoading(false);
    }
  };

  // COMPLETE & CALL NEXT: completes the current token AND calls the next one
  const handleCompleteAndCallNext = async () => {
    if (!currentToken) return;
    setLoading(true);
    try {
      // First complete the current token
      await employeeService.completeToken(currentToken.id);
      showNotification("Token completed!", "success");

      // Then call the next token
      const counterId =
        user?.counterId || user?.assignedCounter || user?.id || 1;
      const response = await employeeService.callNext(user.branchId, counterId);
      setCurrentToken(response.data);
      showNotification("Next customer called!", "success");
      fetchQueuePreview();
    } catch (error) {
      const msg =
        error?.message ||
        error?.response?.data?.error ||
        "Failed to complete or call next";
      showNotification(msg, "error");
      // Clear current token since completion succeeded even if next call failed
      setCurrentToken(null);
    } finally {
      setLoading(false);
    }
  };

  const [showHoldModal, setShowHoldModal] = useState(false);
  const [pendingHoldToken, setPendingHoldToken] = useState(null);

  const handleHold = () => {
    if (!currentToken) return;
    setPendingHoldToken(currentToken);
    setShowHoldModal(true);
  };

  const confirmHold = async () => {
    if (!pendingHoldToken) return;
    setShowHoldModal(false);
    setLoading(true);
    try {
      console.log("Attempting to put token on hold:", pendingHoldToken);
      const tokenId = Number(pendingHoldToken.id);
      const resp = await employeeService.holdToken(tokenId);
      console.log("Hold response:", resp?.data || resp);

      // Confirm backend status for the token using tokenNumber
      try {
        const statusResp = await customerService.getTokenStatus(
          pendingHoldToken.tokenNumber || pendingHoldToken.token
        );
        console.log("Token status after hold:", statusResp?.data || statusResp);
        const newStatus =
          statusResp?.data?.status ||
          statusResp?.status ||
          (statusResp && statusResp.status) ||
          null;
        if (
          (statusResp?.data && statusResp.data.status === "HOLD") ||
          newStatus === "HOLD"
        ) {
          showNotification("Token put on hold", "info");
          setCurrentToken(null);
        } else {
          showNotification(
            "Hold request sent but token status is: " +
              (newStatus || (statusResp?.data && statusResp.data.status)),
            "warning"
          );
        }
      } catch (statusErr) {
        console.error("Error fetching token status after hold:", statusErr);
        showNotification("Hold saved but failed to verify status", "info");
      }

      // Trigger held tokens list refresh
      setHeldTokensRefresh((prev) => prev + 1);
      fetchQueuePreview();
    } catch (error) {
      console.error("Failed to put token on hold:", error);
      const msg =
        error?.message ||
        error?.response?.data?.error ||
        "Failed to hold token";
      showNotification(msg, "error");
    } finally {
      setLoading(false);
      setPendingHoldToken(null);
    }
  };

  const cancelHold = () => {
    setShowHoldModal(false);
    setPendingHoldToken(null);
  };

  const handleTokenUpdate = async (options = {}) => {
    if (options.callNext) {
      // Call next after token update completes
      try {
        const counterId =
          user?.counterId || user?.assignedCounter || user?.id || 1;
        const response = await employeeService.callNext(
          user.branchId,
          counterId
        );
        setCurrentToken(response.data);
        showNotification("Next customer called!", "success");
      } catch (error) {
        const msg =
          error?.message || error?.response?.data?.error || "No waiting tokens";
        showNotification(msg, "warning");
      }
    }
    fetchQueuePreview();
  };

  return (
    <div style={bgStyle}>
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-blue-700 p-8">
        <div className="max-w-6xl mx-auto grid grid-cols-12 gap-6">
          <div className="col-span-8">
            <div className="bg-white rounded-lg shadow-2xl p-8 mb-8">
              <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
                Counter {user?.id}
              </h1>

              {currentToken ? (
                <div className="bg-green-100 border-4 border-green-500 rounded-lg p-8 mb-8 text-center">
                  <p className="text-gray-600 text-lg mb-2">
                    Customer Queue Processing
                  </p>
                  <p className="text-6xl font-bold text-green-600 mb-4">
                    {currentToken.tokenNumber}
                  </p>
                  <p className="text-xl text-gray-800">
                    Service: {currentToken.serviceType}
                  </p>
                </div>
              ) : (
                <div className="bg-yellow-100 border-4 border-yellow-400 rounded-lg p-8 mb-8 text-center">
                  <p className="text-2xl font-bold text-yellow-700">
                    No Customer Currently Serving
                  </p>
                </div>
              )}

              <div className="flex gap-4 justify-center mb-8 flex-wrap">
                <button
                  onClick={handleCallNext}
                  disabled={loading}
                  className="bg-green-500 text-white font-bold py-4 px-8 rounded-lg hover:bg-green-600 disabled:opacity-50 text-xl"
                >
                  CALL NEXT
                </button>

                {currentToken && (
                  <>
                    <button
                      onClick={handleHold}
                      disabled={loading}
                      className="bg-orange-500 text-white font-bold py-4 px-8 rounded-lg hover:bg-orange-600 disabled:opacity-50 text-xl"
                    >
                      HOLD
                    </button>

                    <button
                      onClick={handleComplete}
                      disabled={loading}
                      className="bg-blue-500 text-white font-bold py-4 px-8 rounded-lg hover:bg-blue-600 disabled:opacity-50 text-xl"
                    >
                      COMPLETE
                    </button>

                    <button
                      onClick={handleCompleteAndCallNext}
                      disabled={loading}
                      className="bg-purple-500 text-white font-bold py-4 px-8 rounded-lg hover:bg-purple-600 disabled:opacity-50 text-xl"
                    >
                      COMPLETE & CALL NEXT
                    </button>
                  </>
                )}
              </div>

              {/* Queue preview */}
              <div className="space-y-4">
                {queuePreview && queuePreview.length > 0 ? (
                  queuePreview.map((token, index) => (
                    <div
                      key={token.id}
                      className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg"
                    >
                      <span className="text-2xl font-bold text-blue-600 w-10">
                        {index + 1}
                      </span>
                      <span className="flex-1 font-bold text-gray-800">
                        {token.tokenNumber}
                      </span>
                      <span className="text-sm text-gray-600">
                        {token.status || "WAITING"}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No more customers in queue</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-span-4">
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h3 className="text-xl font-bold mb-4">Current Customer</h3>
              {currentToken ? (
                <TokenOperations
                  token={currentToken}
                  onUpdate={handleTokenUpdate}
                />
              ) : (
                <div className="p-4 text-gray-500">No active customer</div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold mb-4">Statistics</h3>
              <EmployeeStats
                stats={{
                  served: 28,
                  pending: queuePreview.length,
                  avgTime: 11,
                }}
              />
              <div className="mt-4 text-sm text-orange-600">
                ⚠️ Queue imbalance detected
              </div>
            </div>

            <HeldTokensList refreshTrigger={heldTokensRefresh} />
          </div>

          <HoldConfirmationDialog
            isOpen={showHoldModal}
            token={pendingHoldToken}
            onConfirm={confirmHold}
            onCancel={cancelHold}
          />
        </div>
      </div>
    </div>
  );
};

export default CounterDisplay;
export { CounterDisplay };
