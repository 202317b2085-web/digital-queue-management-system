import React, { useState, useEffect } from "react";
import "./BranchManagement.css";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";
import { Link, useNavigate } from "react-router-dom";
import { adminService } from "../../services/adminService";
import { useNotification } from "../../hooks/useNotification";
import {
  validateBranchName,
  validateAddress,
  validateCapacity,
} from "../../utils/validators";

const BranchManagement = () => {
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    capacity: "",
  });

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const response = await adminService.getBranches();
      const branchData = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
      setBranches(branchData);
    } catch (error) {
      console.error("Failed to fetch branches:", error);
      showNotification("Failed to load branches", "error");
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

  const handleSubmit = async (e) => {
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

      if (editingId) {
        await adminService.updateBranch(editingId, payload);
        showNotification("Branch updated successfully", "success");
      } else {
        await adminService.createBranch(payload);
        showNotification("Branch created successfully", "success");
      }

      setFormData({ name: "", address: "", capacity: "" });
      setEditingId(null);
      setShowForm(false);
      fetchBranches();
    } catch (error) {
      console.error("Error submitting branch:", error);
      showNotification(error.message || "Failed to save branch", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (branch) => {
    setFormData({
      name: branch.name,
      address: branch.address,
      capacity: branch.capacity.toString(),
    });
    setEditingId(branch.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this branch?")) return;

    try {
      await adminService.deleteBranch(id);
      showNotification("Branch deleted successfully", "success");
      fetchBranches();
    } catch (error) {
      console.error("Error deleting branch:", error);
      showNotification(error.message || "Failed to delete branch", "error");
    }
  };

  const handleCancel = () => {
    setFormData({ name: "", address: "", capacity: "" });
    setEditingId(null);
    setShowForm(false);
    setErrors({});
  };

  if (loading) {
    return (
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">
          Branch Management
        </h3>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="branch-management p-6"
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-white">Branch Management</h3>
        <div className="flex gap-2">
          <button onClick={() => navigate("/admin")} className="btn btn-ghost">
            Back to Dashboard
          </button>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              + Add Branch
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="rounded-lg shadow-md p-6 mb-6 form-card">
          <h4 className="text-lg font-bold text-white mb-4">
            {editingId ? "Edit Branch" : "Create New Branch"}
          </h4>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Branch Name */}
            <div>
              <label className="block text-sm font-semibold mb-2">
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
                    : "border-white/10 focus:ring-blue-500"
                }`}
                placeholder="e.g., Main Branch"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-semibold mb-2">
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
                    : "border-white/10 focus:ring-blue-500"
                }`}
                placeholder="Enter branch address"
                rows="3"
              />
              {errors.address && (
                <p className="text-red-500 text-sm mt-1">{errors.address}</p>
              )}
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-semibold mb-2">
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
                    : "border-white/10 focus:ring-blue-500"
                }`}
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
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition"
              >
                {submitting ? "Saving..." : editingId ? "Update" : "Create"}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-gray-300 text-white rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Branches Table */}
      {branches.length > 0 ? (
        <div className="overflow-x-auto table-card">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left font-semibold">ID</th>
                <th className="px-4 py-2 text-left font-semibold">Name</th>
                <th className="px-4 py-2 text-left font-semibold">Address</th>
                <th className="px-4 py-2 text-center font-semibold">
                  Capacity
                </th>
                <th className="px-4 py-2 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((branch) => (
                <tr key={branch.id} className="">
                  <td className="px-4 py-2">{branch.id}</td>
                  <td className="px-4 py-2 font-semibold">{branch.name}</td>
                  <td className="px-4 py-2 text-sm">{branch.address}</td>
                  <td className="px-4 py-2 text-sm">{branch.capacity}</td>
                  <td className="px-4 py-2 text-center space-x-2">
                    <Link
                      to={`/admin/branches/${branch.id}`}
                      className="px-4 py-3 bg-green-500 text-white rounded hover:bg-green-600 text-sm inline-block"
                    >
                      View
                    </Link>
                    <button
                      onClick={() => handleEdit(branch)}
                      className="px-3 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(branch.id)}
                      className="px-3 py-3 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-card text-center">
          <p>No branches available. Create one to get started!</p>
        </div>
      )}
    </div>
  );
};

export default BranchManagement;
