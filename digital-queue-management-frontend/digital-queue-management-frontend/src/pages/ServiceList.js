import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ServiceList.css";
import { serviceManagementService } from "../services/serviceManagementService";
import Button from "../components/common/Button";
import sampleServices from "../data/sampleServices.json";
import adminBg from "../assets/backgrounds/AdminDashboard-bg.png";

const bgStyle = {
  backgroundImage: `linear-gradient(rgba(6,15,30,0.6), rgba(6,15,30,0.6)), url(${adminBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  minHeight: "100vh",
};

const ServiceList = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Fetch services on component load
  useEffect(() => {
    fetchServices();
  }, []);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await serviceManagementService.getAllServices();
      // backend may return an array or wrap data in an object. Normalize.
      let final = [];
      if (Array.isArray(data)) final = data;
      else if (data && Array.isArray(data.data)) final = data.data;

      // If backend has no services, fall back to local sample dataset for demo
      if (!final || final.length === 0) final = sampleServices;

      setServices(final);
    } catch (err) {
      setError(err.message || "Failed to load services");
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate("/admin/services/new");
  };

  const handleEdit = (serviceId) => {
    navigate(`/admin/services/${serviceId}/edit`);
  };

  const handleViewDetail = (serviceId) => {
    navigate(`/admin/services/${serviceId}`);
  };

  const handleDeleteClick = (service) => {
    setDeleteConfirm(service);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;

    try {
      await serviceManagementService.deleteService(deleteConfirm.id);
      setSuccessMessage(`Service "${deleteConfirm.code}" deleted successfully`);
      setDeleteConfirm(null);
      fetchServices();
    } catch (err) {
      setError(err.message || "Failed to delete service");
      setDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  return (
    <div style={bgStyle}>
      <div className="service-list-container">
        <div className="service-list-header">
          <div className="header-content">
            <h1>Service Management</h1>
            <p className="subtitle">Manage all services in the queue system</p>
          </div>
          <div className="header-actions">
            <Button
              className="btn-back"
              onClick={() => navigate("/admin/dashboard")}
              title="Back to dashboard"
            >
              Back to dashboard
            </Button>
            <Button className="btn-create" onClick={handleCreate}>
              + Create New Service
            </Button>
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
            <p>Loading services...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h2>No Services Found</h2>
            <p>Start by creating your first service</p>
            <Button className="btn-create" onClick={handleCreate}>
              Create First Service
            </Button>
          </div>
        ) : (
          <div className="services-table-wrapper">
            <table className="services-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id} className="service-row">
                    <td className="col-id">{service.id}</td>
                    <td className="col-code">
                      <span className="badge-code">{service.code}</span>
                    </td>
                    <td className="col-name">{service.name}</td>
                    <td className="col-description">
                      {service.description ? (
                        service.description
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="col-actions">
                      <div className="action-buttons">
                        <button
                          className="btn-action btn-view"
                          title="View details"
                          onClick={() => handleViewDetail(service.id)}
                        >
                          👁️ View
                        </button>
                        <button
                          className="btn-action btn-edit"
                          title="Edit service"
                          onClick={() => handleEdit(service.id)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn-action btn-delete"
                          title="Delete service"
                          onClick={() => handleDeleteClick(service)}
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
                  Are you sure you want to delete the service{" "}
                  <strong>"{deleteConfirm.code}"</strong>?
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
                  Delete Service
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceList;
