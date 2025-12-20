import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./ServiceDetail.css";
import { serviceManagementService } from "../services/serviceManagementService";
import adminBg from "../assets/backgrounds/AdminDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${adminBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "scroll",
  minHeight: "100vh",
};

const ServiceDetail = () => {
  const navigate = useNavigate();
  const { id, code } = useParams();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadService();
  }, [id, code]);

  const loadService = async () => {
    try {
      setLoading(true);
      setError("");
      let data;

      if (code) {
        // Load by code
        data = await serviceManagementService.getServiceByCode(code);
      } else if (id) {
        // Load by ID
        data = await serviceManagementService.getServiceById(id);
      }

      setService(data);
    } catch (err) {
      setError(err.message || "Failed to load service details");
      setService(null);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (service?.id) {
      navigate(`/admin/services/${service.id}/edit`);
    }
  };

  const handleDeleteClick = () => {
    setDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!service?.id) return;

    try {
      setDeleting(true);
      await serviceManagementService.deleteService(service.id);
      // Redirect to list after successful deletion
      setTimeout(() => {
        navigate("/admin/services", {
          state: { message: `Service "${service.code}" deleted successfully` },
        });
      }, 1000);
    } catch (err) {
      setError(err.message || "Failed to delete service");
      setDeleteConfirm(false);
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(false);
  };

  const handleBack = () => {
    navigate("/admin/services");
  };

  if (loading) {
    return (
      <div style={bgStyle}>
        <div className="service-detail-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading service details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div style={bgStyle}>
        <div className="service-detail-container">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h2>Service Not Found</h2>
            <p>{error || "The requested service does not exist"}</p>
            <button className="btn btn-primary" onClick={handleBack}>
              Back to Services
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={bgStyle}>
      <div className="service-detail-container">
        {/* Header with Back Button */}
        <div className="detail-header">
          <button className="btn btn-ghost" onClick={handleBack}>
            ← Back to Services
          </button>
          <div className="header-info">
            <h1>{service.name}</h1>
            <span className="badge-code">{service.code}</span>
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

        {/* Service Details */}
        <div className="detail-content">
          {/* Main Info Card */}
          <div className="info-card">
            <h2 className="card-title">Service Information</h2>
            <div className="info-grid">
              {/* ID */}
              <div className="info-item">
                <label className="info-label">Service ID</label>
                <div className="info-value">{service.id}</div>
              </div>

              {/* Code */}
              <div className="info-item">
                <label className="info-label">Service Code</label>
                <div className="info-value">
                  <span className="badge-code">{service.code}</span>
                </div>
              </div>

              {/* Name */}
              <div className="info-item">
                <label className="info-label">Service Name</label>
                <div className="info-value">{service.name}</div>
              </div>

              {/* Description */}
              <div className="info-item full-width">
                <label className="info-label">Description</label>
                <div className="info-value description-box">
                  {service.description ? (
                    service.description
                  ) : (
                    <span className="text-muted">No description provided</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Card */}
          <div className="meta-card">
            <h2 className="card-title">Metadata</h2>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">Created At</span>
                <span className="meta-value">
                  {service.createdAt
                    ? new Date(service.createdAt).toLocaleString()
                    : "Not available"}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Updated</span>
                <span className="meta-value">
                  {service.updatedAt
                    ? new Date(service.updatedAt).toLocaleString()
                    : "Not available"}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Status</span>
                <span className="meta-value status-active">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="detail-actions">
          <button className="btn btn-primary" onClick={handleEdit}>
            ✏️ Edit Service
          </button>
          <button
            className="btn btn-danger"
            onClick={handleDeleteClick}
            disabled={deleting}
          >
            🗑️ Delete Service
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
                  Are you sure you want to delete the service{" "}
                  <strong>"{service.code}"</strong> ({service.name})?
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
                  {deleting ? "Deleting..." : "Delete Service"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceDetail;
