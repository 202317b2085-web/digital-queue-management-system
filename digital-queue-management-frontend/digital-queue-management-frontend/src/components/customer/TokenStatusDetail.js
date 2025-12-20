import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useWebSocket } from "../../hooks/useWebSocket";
import { useNotification } from "../../hooks/useNotification";
import { customerService } from "../../services/customerService";
import { StatusBadge } from "../shared/StatusBadge";
import "./TokenStatusDetail.css";
import bg from "../../assets/backgrounds/CustomerDashboard-bg.png";

export const TokenStatusDetail = () => {
  const { tokenNumber } = useParams();
  const { user } = useAuth();
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();
  const lastStatusRef = React.useRef(null);

  // Fetch initial token status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await customerService.getTokenStatus(tokenNumber);
        setToken(response.data);
      } catch (error) {
        showNotification("Failed to load token status", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [tokenNumber]);

  // Listen for WebSocket updates
  // Only subscribe when user is available
  useWebSocket(user && user.id ? `/topic/user.${user.id}` : null, (message) => {
    if (!message) return;
    if (message.action === "YOUR_TURN") {
      if (message.token) setToken(message.token);
      showNotification(
        "Your turn! Please proceed to " + (message.token?.counter || ""),
        "success"
      );
    } else if (message.action === "TOKEN_HOLD") {
      showNotification("Your token is on hold", "warning");
    }
  });

  // Debug logging
  useEffect(() => {
    if (token) {
      console.log("=== Token Status Detail Debug ===");
      console.log("Full Token Object:", JSON.stringify(token, null, 2));
      console.log(
        "Branch Name:",
        token.branchName,
        "| Type:",
        typeof token.branchName
      );
      console.log(
        "Service Type:",
        token.serviceType,
        "| Type:",
        typeof token.serviceType
      );
      console.log(
        "Queue Position:",
        token.queuePosition,
        "of",
        token.queueLength
      );
      console.log("Counter:", token.counter);
      console.log("EstimatedWaitTime:", token.estimatedWaitTime);
      console.log("UpdatedAt:", token.updatedAt);
      console.log("==================================");
    }
  }, [token]);

  // Show notification when status changes to CANCELLED (avoid duplicates)
  useEffect(() => {
    if (!token) return;
    const prev = lastStatusRef.current;
    if (prev !== "CANCELLED" && token.status === "CANCELLED") {
      showNotification("Token cancelled", "error");
    }
    lastStatusRef.current = token.status;
  }, [token?.status]);

  // Helper function to safely display branch name
  const getBranchName = () => {
    return token.branchName || "N/A";
  };

  // Helper function to safely display service name
  const getServiceName = () => {
    return token.serviceType || token.serviceCode || "N/A";
  };

  // Helper function to safely display counter
  const getCounterName = () => {
    return token.counter || "N/A";
  };

  if (loading) {
    return (
      <div
        className="token-status-loading"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed",
        }}
      >
        <div className="spinner"></div>
        <p>Loading token status...</p>
      </div>
    );
  }

  // If token failed to load or is not available, show a friendly message
  if (!token) {
    return (
      <div
        className="token-status-page"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed",
        }}
      >
        <div className="token-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>❌</div>
          <h2
            className="token-title"
            style={{
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              marginBottom: "1rem",
            }}
          >
            Token Not Found
          </h2>
          <p
            style={{
              color: "var(--neutral-600)",
              marginBottom: "1.5rem",
              fontSize: "1rem",
              lineHeight: 1.6,
            }}
          >
            We couldn't find the requested token. It may have expired or been
            removed.
          </p>
          <button
            className="btn btn-secondary"
            onClick={() => window.history.back()}
          >
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const colors = {
      WAITING: "yellow",
      ACTIVE: "green",
      HOLD: "orange",
      COMPLETED: "blue",
    };
    return colors[status] || "gray";
  };

  return (
    <div
      className="token-status-page"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="token-card">
        {/* Title with Icon */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <h2 className="token-title">Token Status</h2>
        </div>

        {/* Token Number - Premium Circle */}
        <div className="token-number-circle">
          <p className="token-circle-label">Your Token Number</p>
          <p className="token-circle-number">{token.tokenNumber ?? "-"}</p>
        </div>

        {/* Status Indicator */}
        <div className="status-wrapper">
          <StatusBadge status={token.status} />
        </div>

        {/* Details List */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.15rem",
            marginBottom: "0.5rem",
          }}
        >
          <div className="list-item">
            <span className="detail-label">🏢 Branch</span>
            <span className="detail-value">{getBranchName()}</span>
          </div>
          <div className="list-item">
            <span className="detail-label">🛠️ Service</span>
            <span className="detail-value">{getServiceName()}</span>
          </div>
          <div className="list-item">
            <span className="detail-label">📍 Queue Position</span>
            <span className="detail-value">
              {token.queuePosition || "-"} / {token.queueLength || "-"}
            </span>
          </div>
          <div className="list-item">
            <span className="detail-label">🔢 Counter</span>
            <span className="detail-value">{getCounterName()}</span>
          </div>
          <div className="list-item">
            <span className="detail-label">⏱️ Estimated Wait</span>
            <span className="detail-value">
              {token.estimatedWaitTime || "-"} minutes
            </span>
          </div>
          <div className="list-item">
            <span className="detail-label">🕐 Last Updated</span>
            <span className="detail-value">
              {token.updatedAt
                ? new Date(token.updatedAt).toLocaleString("en-US", {
                    year: "numeric",
                    month: "numeric",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true,
                  })
                : new Date().toLocaleString("en-US", {
                    year: "numeric",
                    month: "numeric",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true,
                  })}
            </span>
          </div>
        </div>

        {/* Status-specific message */}
        {token.status === "ACTIVE" && (
          <div className="message message-active">
            <p className="message-title">✓ Your Turn!</p>
            <p>Please proceed to {token.counter}</p>
          </div>
        )}

        {token.status === "WAITING" && (
          <div className="message message-waiting">
            <p className="message-title">⏳ Waiting in Queue</p>
            <p>Your turn is coming soon...</p>
          </div>
        )}

        {token.status === "HOLD" && (
          <div className="message message-hold">
            <p className="message-title">⏸ Token on Hold</p>
            <p>Your service has been paused temporarily</p>
          </div>
        )}

        {token.status === "CANCELLED" && (
          <div className="message message-cancelled">
            <p className="message-title">❌ Token Cancelled</p>
            <p>Your token has been cancelled.</p>
          </div>
        )}

        {token.status === "COMPLETED" && (
          <div className="message message-completed">
            <p className="message-title">✅ Completed</p>
            <p>Thank you for using our service</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="action-buttons">
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            🔄 Refresh
          </button>
          {token.status === "WAITING" && (
            <button
              className="btn btn-danger"
              onClick={async () => {
                try {
                  await customerService.cancelToken(token.tokenNumber);
                  // update status; notification will be shown by status-effect
                  setToken({ ...token, status: "CANCELLED" });
                } catch (error) {
                  showNotification(
                    error.message || "Failed to cancel token",
                    "error"
                  );
                }
              }}
            >
              ✕ Cancel Token
            </button>
          )}
          <button
            className="btn btn-secondary"
            onClick={() => window.history.back()}
          >
            ← Go Back
          </button>
        </div>
      </div>
    </div>
  );
};
