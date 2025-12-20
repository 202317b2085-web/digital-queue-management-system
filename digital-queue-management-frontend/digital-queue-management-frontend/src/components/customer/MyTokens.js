import React, { useEffect, useState, useCallback } from "react";
import { customerService } from "../../services/customerService";
import { useNotification } from "../../hooks/useNotification";
import { useAuth } from "../../hooks/useAuth";
import TokenCard from "./TokenCard";
import "./MyTokens.css";
import bg from "../../assets/backgrounds/CustomerDashboard-bg.png";

const MyTokens = ({ user: propUser }) => {
  const { user: contextUser } = useAuth();
  const user = propUser || contextUser;
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { showNotification } = useNotification();

  const fetchTokens = useCallback(async () => {
    if (!user || !user.id) {
      console.warn("User not available:", user);
      setError("User information not available");
      setLoading(false);
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const response = await customerService.getMyTokens(user.id);

      console.log("Raw response:", response);
      console.log("Response data:", response.data);

      // Handle different response formats
      let tokenData = [];
      if (Array.isArray(response.data)) {
        tokenData = response.data;
      } else if (Array.isArray(response.data?.data)) {
        tokenData = response.data.data;
      } else if (Array.isArray(response)) {
        tokenData = response;
      }

      console.log("Processed tokens:", tokenData);
      setTokens(tokenData);

      if (tokenData.length === 0) {
        setError("No tokens found. Start by taking a queue token.");
      }
    } catch (err) {
      console.error("Error fetching tokens:", err);
      const errorMessage = err.message || "Failed to load your tokens";
      setError(errorMessage);
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  }, [user, showNotification]);

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTokens();
    setRefreshing(false);
    showNotification("Tokens refreshed", "success");
  };

  if (loading) {
    return (
      <div
        className="my-tokens-page"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="my-tokens-container">
          <div className="my-tokens-loading">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p className="loading-text">Loading your tokens...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="my-tokens-page"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="my-tokens-container">
        {/* Header */}
        <div className="my-tokens-header">
          <div>
            <h2 className="my-tokens-title">My Tokens</h2>
            <p className="my-tokens-subtitle">
              View and manage your queue tokens
            </p>
          </div>
          <div className="my-tokens-actions">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="refresh-btn"
            >
              <span className={`refresh-icon ${refreshing ? "" : "idle"}`}>
                🔄
              </span>
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* Error/Empty Message */}
        {error && !tokens.length && (
          <div className="my-tokens-message message-warning">
            <p className="message-title">⚠️ No Tokens Available</p>
            <p className="message-text">{error}</p>
          </div>
        )}

        {/* Tokens Grid */}
        {tokens.length > 0 ? (
          <div className="my-tokens-grid">
            {tokens.map((token) => (
              <div key={token.id} className="token-card-wrapper">
                <TokenCard token={token} />
              </div>
            ))}
          </div>
        ) : !error ? (
          <div className="my-tokens-message message-empty">
            <p className="message-title">📭 No Tokens Yet</p>
            <p className="message-text">
              You don't have any queue tokens. Go to "Take Token" to get
              started.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default MyTokens;
