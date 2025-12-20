import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./UserManagement.css";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import { userManagementService } from "../services/userManagementService";
import adminBg from "../assets/backgrounds/AdminDashboard-bg.png";

const bgStyle = {
  backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${adminBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "fixed",
  minHeight: "100vh",
};

const UserManagement = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [selectedRole, setSelectedRole] = useState("CUSTOMER");

  // Fetch users on component load
  useEffect(() => {
    fetchUsers();
  }, []);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await userManagementService.getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (userId) => {
    navigate(`/admin/users/${userId}/edit`);
  };

  const handleViewDetail = (userId) => {
    navigate(`/admin/users/${userId}`);
  };

  const handleDeleteClick = (user) => {
    setDeleteConfirm(user);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;

    try {
      await userManagementService.deleteUser(deleteConfirm.id);
      setSuccessMessage(
        `User "${deleteConfirm.username}" deleted successfully`
      );
      setDeleteConfirm(null);
      fetchUsers();
    } catch (err) {
      setError(err.message || "Failed to delete user");
      setDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const getRoleBadgeColor = (role) => {
    switch (role?.toUpperCase()) {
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

  return (
    <div style={bgStyle}>
      <div className="user-management-container">
        <div className="user-list-header">
          <div className="header-content">
            <h1>User Management</h1>
            <p className="subtitle">Manage all users in the system</p>
          </div>
          <div className="header-actions">
            <Button
              className="btn-back"
              onClick={() => navigate("/admin/dashboard")}
              title="Back to dashboard"
            >
              Back to dashboard
            </Button>
          </div>
        </div>

        {/* Role filter navigation */}
        <div className="user-nav">
          <button
            className={`nav-btn ${selectedRole === "CUSTOMER" ? "active" : ""}`}
            onClick={() => setSelectedRole("CUSTOMER")}
          >
            Customer details
          </button>
          <button
            className={`nav-btn ${selectedRole === "EMPLOYEE" ? "active" : ""}`}
            onClick={() => setSelectedRole("EMPLOYEE")}
          >
            Employee details
          </button>
          <button
            className={`nav-btn ${selectedRole === "ADMIN" ? "active" : ""}`}
            onClick={() => setSelectedRole("ADMIN")}
          >
            Admin details
          </button>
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

        {successMessage && (
          <div className="alert alert-success">
            <span className="alert-icon">✓</span>
            <span className="alert-message">{successMessage}</span>
            <button
              className="alert-close"
              onClick={() => setSuccessMessage("")}
            >
              ×
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h2>No Users Found</h2>
            <p>No users exist in the system</p>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Branch ID</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users
                  .filter((u) => {
                    if (!selectedRole || selectedRole === "ALL") return true;
                    return (u.role || "").toUpperCase() === selectedRole;
                  })
                  .map((user) => (
                    <tr key={user.id} className="user-row">
                      <td className="col-id">{user.id}</td>
                      <td className="col-username">{user.username}</td>
                      <td className="col-name">{user.fullname || "—"}</td>
                      <td className="col-email">{user.email || "—"}</td>
                      <td className="col-role">
                        <Badge type={user.role}>
                          {(user.role || "N/A").toUpperCase()}
                        </Badge>
                      </td>
                      <td className="col-branch">{user.branchId || "—"}</td>
                      <td className="col-actions">
                        <div className="action-buttons">
                          <button
                            className="btn-action btn-view"
                            title="View details"
                            onClick={() => handleViewDetail(user.id)}
                          >
                            👁️ View
                          </button>
                          <button
                            className="btn-action btn-edit"
                            title="Edit user"
                            onClick={() => handleEdit(user.id)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="btn-action btn-delete"
                            title="Delete user"
                            onClick={() => handleDeleteClick(user)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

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
                  <strong>"{deleteConfirm.username}"</strong>?
                </p>
                <p className="text-muted">This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={handleDeleteCancel}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={handleDeleteConfirm}
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
