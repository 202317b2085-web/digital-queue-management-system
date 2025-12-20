import React, { useState } from "react";
import { employeeService } from "../../services/employeeService";
import { useNotification } from "../../hooks/useNotification";
import { validateTokenId } from "../../utils/validators";
import employeeBg from "../../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const TokenOperations = ({ token, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [actionInProgress, setActionInProgress] = useState(null);
  const { showNotification } = useNotification();

  if (!token) {
    return (
      <div className="p-4 bg-gray-100 rounded-lg text-center text-gray-500">
        No token data available
      </div>
    );
  }

  const validateToken = () => {
    const validation = validateTokenId(token.id);
    if (!validation.valid) {
      showNotification(validation.error, "error");
      return false;
    }
    return true;
  };

  const hold = async () => {
    if (!validateToken() || loading) return;

    setLoading(true);
    setActionInProgress("hold");
    try {
      console.log("Holding token:", token.id);
      await employeeService.holdToken(token.id);
      showNotification("Token put on hold successfully", "success");
      onUpdate && onUpdate();
    } catch (error) {
      console.error("Error holding token:", error);
      const errorMessage = error.message || "Failed to hold token";
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
      setActionInProgress(null);
    }
  };

  const complete = async () => {
    if (!validateToken() || loading) return;

    setLoading(true);
    setActionInProgress("complete");
    try {
      console.log("Completing token:", token.id);
      await employeeService.completeTokenById(token.id);
      showNotification("Token marked as complete successfully", "success");
      onUpdate && onUpdate();
    } catch (error) {
      console.error("Error completing token:", error);
      const errorMessage = error.message || "Failed to complete token";
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
      setActionInProgress(null);
    }
  };

  const completeAndCallNext = async () => {
    if (!validateToken() || loading) return;

    console.log("completeAndCallNext - Token:", token);
    console.log("completeAndCallNext - Token ID:", token.id);

    setLoading(true);
    setActionInProgress("completeAndCallNext");
    try {
      console.log("Completing token and calling next:", token.id);
      // First complete the current token
      await employeeService.completeTokenById(token.id);
      showNotification("Token marked as complete. Calling next...", "success");
      // Call onUpdate with flag to call next
      onUpdate && onUpdate({ callNext: true });
    } catch (error) {
      console.error("Error completing token and calling next:", error);
      const errorMessage =
        error.message || "Failed to complete token and call next";
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
      setActionInProgress(null);
    }
  };

  return (
    <div style={bgStyle}>
      <div className="bg-white rounded-lg shadow-md p-4 space-y-3">
        <div className="mb-4">
          <h4 className="font-semibold text-gray-800">
            Token #{token.tokenNumber || token.id}
          </h4>
          <p className="text-sm text-gray-600">
            Status: {(token.status || token.state || "unknown").toUpperCase()}
          </p>
        </div>

        <div className="flex gap-2 flex-col">
          {/* Hold Button */}
          <button
            onClick={hold}
            disabled={
              loading ||
              actionInProgress === "complete" ||
              actionInProgress === "completeAndCallNext"
            }
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition transform hover:scale-105 ${
              actionInProgress === "hold"
                ? "bg-yellow-600 text-white"
                : "bg-yellow-500 text-white hover:bg-yellow-600 disabled:opacity-50"
            }`}
          >
            {actionInProgress === "hold" ? "⏸ Holding..." : "⏸ Hold"}
          </button>

          {/* Complete Button */}
          <button
            onClick={complete}
            disabled={
              loading ||
              actionInProgress === "hold" ||
              actionInProgress === "completeAndCallNext"
            }
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition transform hover:scale-105 ${
              actionInProgress === "complete"
                ? "bg-blue-600 text-white"
                : "bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50"
            }`}
          >
            {actionInProgress === "complete" ? "✓ Completing..." : "✓ Complete"}
          </button>

          {/* Complete & Call Next Button */}
          <button
            onClick={completeAndCallNext}
            disabled={
              loading ||
              actionInProgress === "hold" ||
              actionInProgress === "complete"
            }
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition transform hover:scale-105 ${
              actionInProgress === "completeAndCallNext"
                ? "bg-purple-600 text-white"
                : "bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-50"
            }`}
          >
            {actionInProgress === "completeAndCallNext"
              ? "✓ Processing..."
              : "✓ Complete & Call Next"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TokenOperations;
