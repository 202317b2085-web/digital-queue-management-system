import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./UserDetail.css";
import { userManagementService } from "../services/userManagementService";
import adminBg from "../assets/backgrounds/AdminDashboard-bg.png";

const bgStyle = {
  backgroundImage: `linear-gradient(rgba(6,15,30,0.6), rgba(6,15,30,0.6)), url(${adminBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  minHeight: "100vh",
};

const UserDetail = () => {
  const navigate = useNavigate();
  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadUser();
  }, [userId]);

  const loadUser = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await userManagementService.getUserById(userId);
      setUser(data);
    } catch (err) {
      setError(err.message || "Failed to load user details");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (user?.id) {
      navigate(`/admin/users/${user.id}/edit`);
    }
  };

  const handleDeleteClick = () => {
    setDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!user?.id) return;

    try {
      setDeleting(true);
      await userManagementService.deleteUser(user.id);
      // Redirect to list after successful deletion
      setTimeout(() => {
        navigate("/admin/users", {
          state: { message: `User "${user.username}" deleted successfully` },
        });
      }, 1000);
    } catch (err) {
      setError(err.message || "Failed to delete user");
      setDeleteConfirm(false);
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(false);
  };

  const handleBack = () => {
    navigate("/admin/users");
  };

  const getRoleBadgeColor = (role) => {
    switch ((role || "").toUpperCase()) {
      case "ADMIN":
        return "badge-admin";
      case "EMPLOYEE":
        return "badge-employee";
      case "CUSTOMER":
        return "badge-customer";
      default:
        return "badge-default";
    }
  };

  if (loading) {
    return (
      <div style={bgStyle}>
        <div className="user-detail-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading user details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={bgStyle}>
        <div className="user-detail-container">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h2>User Not Found</h2>
            <p>{error || "The requested user does not exist"}</p>
            <button className="btn btn-primary" onClick={handleBack}>
              Back to Users
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={bgStyle}>
      <div className="user-detail-container">
        {/* Header with Back Button */}
        <div className="detail-header">
          <button className="btn btn-ghost" onClick={handleBack}>
            ← Back to Users
          </button>
          <div className="header-info">
            <h1>{user.fullname || user.username}</h1>
            <span className="badge-username">@{user.username}</span>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <span className="alert-icon">⚠️</span>
            <span className="alert-message">{error}</span>
            <button className="alert-close" onClick={() => setError("")}>
              ×
            </button>
          </div>
        )}

        {/* User Details */}
        <div className="detail-content">
          {/* Main Info Card */}
          <div className="info-card">
            <h2 className="card-title">User Information</h2>
            <div className="info-grid">
              {/* ID */}
              <div className="info-item">
                <label className="info-label">User ID</label>
                <div className="info-value">{user.id}</div>
              </div>

              {/* Username */}
              <div className="info-item">
                <label className="info-label">Username</label>
                <div className="info-value">
                  <span className="badge-username">@{user.username}</span>
                </div>
              </div>

              {/* Full Name */}
              <div className="info-item">
                <label className="info-label">Full Name</label>
                <div className="info-value">{user.fullname || "—"}</div>
              </div>

              {/* Email */}
              <div className="info-item">
                <label className="info-label">Email</label>
                <div className="info-value">{user.email || "—"}</div>
              </div>

              {/* Role */}
              <div className="info-item">
                <label className="info-label">Role</label>
                <div className="info-value">
                  <span className={`badge ${getRoleBadgeColor(user.role)}`}>
                    {(user.role || "N/A").toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Branch ID */}
              <div className="info-item">
                <label className="info-label">Branch ID</label>
                <div className="info-value">
                  {user.branchId || "No branch assigned"}
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Card */}
          <div className="meta-card">
            <h2 className="card-title">Activity</h2>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">Account Created</span>
                <span className="meta-value">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleString()
                    : "Not available"}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Login</span>
                <span className="meta-value">
                  {user.lastLogin
                    ? new Date(user.lastLogin).toLocaleString()
                    : user.createdAt
                    ? new Date(user.createdAt).toLocaleString()
                    : "Never"}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Account Status</span>
                <span className="meta-value status-active">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="detail-actions">
          <button className="btn btn-primary" onClick={handleEdit}>
            ✏️ Edit User
          </button>
          <button
            className="btn btn-danger"
            onClick={handleDeleteClick}
            disabled={deleting}
          >
            🗑️ Delete User
          </button>
        </div>

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="modal-overlay" onClick={handleDeleteCancel}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Confirm Delete</h2>
                <button className="modal-close" onClick={handleDeleteCancel}>
                  ×
                </button>
              </div>
              <div className="modal-body">
                <p>
                  Are you sure you want to delete user{" "}
                  <strong>"{user.username}"</strong>?
                </p>
                <p className="warning-text">⚠️ This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={handleDeleteCancel}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete User"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDetail;
