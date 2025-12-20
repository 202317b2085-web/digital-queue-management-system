import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./UserEditForm.css";
import { userManagementService } from "../services/userManagementService";
import adminBg from "../assets/backgrounds/AdminDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${adminBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const UserEditForm = () => {
  const navigate = useNavigate();
  const { userId } = useParams();

  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    role: "",
    branchId: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load user data on mount
  useEffect(() => {
    loadUser();
  }, [userId]);

  const loadUser = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await userManagementService.getUserById(userId);
      setFormData({
        fullname: data.fullname || "",
        email: data.email || "",
        role: data.role || "",
        branchId: data.branchId || "",
      });
    } catch (err) {
      setError(err.message || "Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate fullname
    if (formData.fullname && formData.fullname.trim().length < 2) {
      newErrors.fullname = "Full name must be at least 2 characters";
    }
    if (formData.fullname && formData.fullname.length > 100) {
      newErrors.fullname = "Full name cannot exceed 100 characters";
    }

    // Validate email
    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    // Validate role
    if (
      formData.role &&
      !["ADMIN", "EMPLOYEE", "CUSTOMER"].includes(
        (formData.role || "").toUpperCase()
      )
    ) {
      newErrors.role = "Please select a valid role";
    }

    // Validate branchId
    if (formData.branchId && isNaN(parseInt(formData.branchId))) {
      newErrors.branchId = "Branch ID must be a number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      // Only send non-empty fields
      const updateData = {};
      if (formData.fullname) updateData.fullname = formData.fullname;
      if (formData.email) updateData.email = formData.email;
      if (formData.role) updateData.role = formData.role;
      if (formData.branchId) updateData.branchId = parseInt(formData.branchId);

      await userManagementService.updateUser(userId, updateData);
      setSuccessMessage("User updated successfully!");

      // Redirect after success
      setTimeout(() => {
        navigate("/admin/users");
      }, 1500);
    } catch (err) {
      setError(err.message || "Failed to update user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/admin/users");
  };

  if (loading) {
    return (
      <div style={bgStyle}>
        <div className="user-edit-form-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading user...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={bgStyle}>
      <div className="user-edit-form-container">
        <div className="form-header">
          <h1>Edit User</h1>
          <p className="subtitle">Update user information</p>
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
          </div>
        )}

        <form className="user-edit-form" onSubmit={handleSubmit}>
          {/* Full Name Field */}
          <div className="form-group">
            <label htmlFor="fullname" className="form-label">
              Full Name
              <span className="optional">(Optional)</span>
            </label>
            <input
              type="text"
              id="fullname"
              name="fullname"
              value={formData.fullname}
              onChange={handleInputChange}
              placeholder="e.g., John Doe"
              className={`form-input ${errors.fullname ? "input-error" : ""}`}
              disabled={submitting}
            />
            {errors.fullname && (
              <span className="error-message">
                <span className="error-icon">!</span>
                {errors.fullname}
              </span>
            )}
          </div>

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email
              <span className="optional">(Optional)</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="e.g., john@example.com"
              className={`form-input ${errors.email ? "input-error" : ""}`}
              disabled={submitting}
            />
            {errors.email && (
              <span className="error-message">
                <span className="error-icon">!</span>
                {errors.email}
              </span>
            )}
          </div>

          {/* Role Field */}
          <div className="form-group">
            <label htmlFor="role" className="form-label">
              Role
              <span className="optional">(Optional)</span>
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className={`form-input transparent-select ${
                errors.role ? "input-error" : ""
              }`}
              disabled={submitting}
            >
              <option value="">Select Role</option>
              <option value="ADMIN">Admin</option>
              <option value="EMPLOYEE">Employee</option>
              <option value="CUSTOMER">Customer</option>
            </select>
            {errors.role && (
              <span className="error-message">
                <span className="error-icon">!</span>
                {errors.role}
              </span>
            )}
          </div>

          {/* Branch ID Field */}
          <div className="form-group">
            <label htmlFor="branchId" className="form-label">
              Branch ID
              <span className="optional">(Optional)</span>
            </label>
            <input
              type="number"
              id="branchId"
              name="branchId"
              value={formData.branchId}
              onChange={handleInputChange}
              placeholder="e.g., 1"
              className={`form-input ${errors.branchId ? "input-error" : ""}`}
              disabled={submitting}
              min="1"
            />
            {errors.branchId && (
              <span className="error-message">
                <span className="error-icon">!</span>
                {errors.branchId}
              </span>
            )}
            <p className="field-hint">The branch this user is assigned to</p>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || successMessage}
            >
              {submitting ? "Saving..." : "Update User"}
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="info-box">
          <h3>Update Information</h3>
          <ul>
            <li>Leave fields empty to keep current values unchanged</li>
            <li>Username cannot be changed</li>
            <li>Email must be in valid format</li>
            <li>Role determines user permissions in the system</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UserEditForm;
