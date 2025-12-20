import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useNotification } from "../../hooks/useNotification";
import "./BranchDetails.css";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";
import {
  validateBranchName,
  validateAddress,
  validateCapacity,
} from "../../utils/validators";

const BranchDetails = () => {
  const { branchId } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    capacity: "",
  });

  useEffect(() => {
    fetchBranchDetails();
  }, [branchId]);

  const fetchBranchDetails = async () => {
    setLoading(true);
    try {
      const response = await adminService.getBranchById(branchId);
      const branchData = response.data;
      setBranch(branchData);
      setFormData({
        name: branchData.name || "",
        address: branchData.address || "",
        capacity:
          branchData.capacity != null ? branchData.capacity.toString() : "",
      });
    } catch (error) {
      console.error("Failed to fetch branch details:", error);
      showNotification("Failed to load branch details", "error");
      navigate("/admin/branches");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const nameValidation = validateBranchName(formData.name);
    if (!nameValidation.valid) newErrors.name = nameValidation.error;

    const addressValidation = validateAddress(formData.address);
    if (!addressValidation.valid) newErrors.address = addressValidation.error;

    const capacityValidation = validateCapacity(formData.capacity);
    if (!capacityValidation.valid)
      newErrors.capacity = capacityValidation.error;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showNotification("Please correct the errors", "error");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        address: formData.address,
        capacity: parseInt(formData.capacity),
      };

      await adminService.updateBranch(branchId, payload);
      showNotification("Branch updated successfully", "success");
      setEditing(false);
      fetchBranchDetails();
    } catch (error) {
      console.error("Error updating branch:", error);
      showNotification(error.message || "Failed to update branch", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this branch? This action cannot be undone."
      )
    )
      return;

    try {
      await adminService.deleteBranch(branchId);
      showNotification("Branch deleted successfully", "success");
      navigate("/admin/branches");
    } catch (error) {
      console.error("Error deleting branch:", error);
      showNotification(error.message || "Failed to delete branch", "error");
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setErrors({});
    if (branch) {
      setFormData({
        name: branch.name,
        address: branch.address,
        capacity: branch.capacity.toString(),
      });
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">
          Branch Details
        </h3>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">
          Branch Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          The requested branch could not be found.
        </p>
        <button
          onClick={() => navigate("/admin/branches")}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          Back to Branches
        </button>
      </div>
    );
  }

  return (
    <div
      className="p-6 branch-details"
      style={{
        backgroundImage: `linear-gradient(rgba(6,15,30,0.6), rgba(6,15,30,0.6)), url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
      }}
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-gray-800 bd-title">
          Branch Details - ID: {branch.id}
        </h3>
        <button
          onClick={() => navigate("/admin/branches")}
          className="btn btn-ghost"
        >
          Back to List
        </button>
      </div>

      {!editing ? (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6 bd-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-semibold text-gray-600 mb-2">
                Branch Name
              </h4>
              <p className="text-lg text-gray-800 font-semibold">
                {branch.name}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-600 mb-2">
                Capacity
              </h4>
              <p className="text-lg text-gray-800 font-semibold">
                {branch.capacity}
              </p>
            </div>
            <div className="md:col-span-2">
              <h4 className="text-sm font-semibold text-gray-600 mb-2">
                Address
              </h4>
              <p className="text-gray-800 whitespace-pre-wrap">
                {branch.address}
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-6 border-t mt-6">
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition bd-btn bd-btn-primary"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition bd-btn bd-btn-danger"
            >
              Delete
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6 bd-card">
          <h4 className="text-lg font-bold text-gray-800 mb-4 bd-form-heading">
            Edit Branch
          </h4>

          <form onSubmit={handleUpdate} className="space-y-4">
            {/* Branch Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Branch Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) {
                    const newErrors = { ...errors };
                    delete newErrors.name;
                    setErrors(newErrors);
                  }
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.name
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                } bd-input`}
                placeholder="e.g., Main Branch"
                aria-label="Branch Name"
              />
              {/* Note: the custom .bd-input provides the rounded input look. */}
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Address *
              </label>
              <textarea
                value={formData.address}
                onChange={(e) => {
                  setFormData({ ...formData, address: e.target.value });
                  if (errors.address) {
                    const newErrors = { ...errors };
                    delete newErrors.address;
                    setErrors(newErrors);
                  }
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.address
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                } bd-textarea`}
                placeholder="Enter branch address"
                rows="3"
              />
              {errors.address && (
                <p className="text-red-500 text-sm mt-1">{errors.address}</p>
              )}
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Capacity *
              </label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => {
                  setFormData({ ...formData, capacity: e.target.value });
                  if (errors.capacity) {
                    const newErrors = { ...errors };
                    delete newErrors.capacity;
                    setErrors(newErrors);
                  }
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.capacity
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                } bd-input`}
                placeholder="e.g., 100"
              />
              {errors.capacity && (
                <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition bd-btn bd-btn-success bd-flex-1"
              >
                {submitting ? "Saving..." : "Update"}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition bd-btn bd-btn-cancel bd-flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default BranchDetails;
