import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./ServiceForm.css";
import { serviceManagementService } from "../services/serviceManagementService";
import {
  validateServiceCode,
  validateServiceName,
  validateDescription,
} from "../utils/validators";
import adminBg from "../assets/backgrounds/AdminDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${adminBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const ServiceForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load service data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      loadService();
    }
  }, [id, isEditMode]);

  const loadService = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await serviceManagementService.getServiceById(id);
      setFormData({
        code: data.code || "",
        name: data.name || "",
        description: data.description || "",
      });
    } catch (err) {
      setError(err.message || "Failed to load service");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate code
    const codeValidation = validateServiceCode(formData.code);
    if (!codeValidation.valid) newErrors.code = codeValidation.error;

    // Validate name
    const nameValidation = validateServiceName(formData.name);
    if (!nameValidation.valid) newErrors.name = nameValidation.error;

    // Validate description (optional)
    if (formData.description) {
      const descValidation = validateDescription(formData.description);
      if (!descValidation.valid) newErrors.description = descValidation.error;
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

      if (isEditMode) {
        await serviceManagementService.updateService(id, formData);
        setSuccessMessage("Service updated successfully!");
      } else {
        await serviceManagementService.createService(formData);
        setSuccessMessage("Service created successfully!");
      }

      // Redirect after success
      setTimeout(() => {
        navigate("/admin/services");
      }, 1500);
    } catch (err) {
      setError(err.message || "Failed to save service");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/admin/services");
  };

  if (loading) {
    return (
      <div style={bgStyle}>
        <div className="service-form-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading service...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={bgStyle}>
      <div className="service-form-container">
        <div className="form-header">
          <h1>{isEditMode ? "Edit Service" : "Create New Service"}</h1>
          <p className="subtitle">
            {isEditMode
              ? "Update service details"
              : "Add a new service to the system"}
          </p>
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

        <form className="service-form" onSubmit={handleSubmit}>
          {/* Service Code Field */}
          <div className="form-group">
            <label htmlFor="code" className="form-label">
              Service Code
              <span className="required">*</span>
            </label>
            <input
              type="text"
              id="code"
              name="code"
              value={formData.code}
              onChange={handleInputChange}
              placeholder="e.g., DEPOSIT, WITHDRAWAL, INQUIRY"
              className={`form-input ${errors.code ? "input-error" : ""}`}
              disabled={submitting}
            />
            {errors.code && (
              <span className="error-message">
                <span className="error-icon">!</span>
                {errors.code}
              </span>
            )}
            <p className="field-hint">
              Must be uppercase letters and numbers only (3-20 characters)
            </p>
          </div>

          {/* Service Name Field */}
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Service Name
              <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Deposit Funds"
              className={`form-input ${errors.name ? "input-error" : ""}`}
              disabled={submitting}
            />
            {errors.name && (
              <span className="error-message">
                <span className="error-icon">!</span>
                {errors.name}
              </span>
            )}
            <p className="field-hint">
              User-friendly service name (2-100 characters)
            </p>
          </div>

          {/* Description Field */}
          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Description
              <span className="optional">(Optional)</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe what this service does..."
              className={`form-textarea transparent-input ${
                errors.description ? "input-error" : ""
              }`}
              rows="4"
              disabled={submitting}
            />
            {errors.description && (
              <span className="error-message">
                <span className="error-icon">!</span>
                {errors.description}
              </span>
            )}
            <p className="field-hint">
              Detailed service description (max 500 characters)
            </p>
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
              {submitting
                ? "Saving..."
                : isEditMode
                ? "Update Service"
                : "Create Service"}
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="info-box">
          <h3>Service Code Requirements</h3>
          <ul>
            <li>Must be unique within the system</li>
            <li>
              Use uppercase letters and numbers (e.g., DEPOSIT, ATM_WITHDRAWAL)
            </li>
            <li>Between 3 and 20 characters</li>
            <li>Cannot be changed after creation</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ServiceForm;
