import React, { useState, useEffect } from "react";
import { adminService } from "../../services/adminService";
import { useNotification } from "../../hooks/useNotification";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";
import {
  validateServiceCode,
  validateServiceName,
  validateDescription,
} from "../../utils/validators";

const ServiceManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await adminService.getServices();
      const serviceData = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
      setServices(serviceData);
    } catch (error) {
      console.error("Failed to fetch services:", error);
      showNotification("Failed to load services", "error");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const codeValidation = validateServiceCode(formData.code);
    if (!codeValidation.valid) newErrors.code = codeValidation.error;

    const nameValidation = validateServiceName(formData.name);
    if (!nameValidation.valid) newErrors.name = nameValidation.error;

    const descriptionValidation = validateDescription(formData.description);
    if (!descriptionValidation.valid)
      newErrors.description = descriptionValidation.error;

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
        code: formData.code,
        name: formData.name,
        description: formData.description,
      };

      if (editingId) {
        await adminService.updateService(editingId, payload);
        showNotification("Service updated successfully", "success");
      } else {
        await adminService.createService(payload);
        showNotification("Service created successfully", "success");
      }

      setFormData({ code: "", name: "", description: "" });
      setEditingId(null);
      setShowForm(false);
      fetchServices();
    } catch (error) {
      console.error("Error submitting service:", error);
      showNotification(error.message || "Failed to save service", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (service) => {
    setFormData({
      code: service.code,
      name: service.name,
      description: service.description,
    });
    setEditingId(service.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?"))
      return;

    try {
      await adminService.deleteService(id);
      showNotification("Service deleted successfully", "success");
      fetchServices();
    } catch (error) {
      console.error("Error deleting service:", error);
      showNotification(error.message || "Failed to delete service", "error");
    }
  };

  const handleCancel = () => {
    setFormData({ code: "", name: "", description: "" });
    setEditingId(null);
    setShowForm(false);
    setErrors({});
  };

  if (loading) {
    return (
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">
          Service Management
        </h3>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="p-6"
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-gray-800">Service Management</h3>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            + Add Service
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h4 className="text-lg font-bold text-gray-800 mb-4">
            {editingId ? "Edit Service" : "Create New Service"}
          </h4>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Service Code */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Service Code *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    code: e.target.value.toUpperCase(),
                  });
                  if (errors.code) {
                    const newErrors = { ...errors };
                    delete newErrors.code;
                    setErrors(newErrors);
                  }
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.code
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
                placeholder="e.g., ACC_OPEN"
              />
              {errors.code && (
                <p className="text-red-500 text-sm mt-1">{errors.code}</p>
              )}
            </div>

            {/* Service Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Service Name *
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
                }`}
                placeholder="e.g., Account Opening"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  if (errors.description) {
                    const newErrors = { ...errors };
                    delete newErrors.description;
                    setErrors(newErrors);
                  }
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.description
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
                placeholder="Enter service description"
                rows="3"
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.description}
                </p>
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
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Services Table */}
      {services.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-200">
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  ID
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  Code
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  Name
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  Description
                </th>
                <th className="border border-gray-300 px-4 py-2 text-center font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2">
                    {service.id}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 font-mono font-bold">
                    {service.code}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 font-semibold">
                    {service.name}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-sm">
                    {service.description}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-center space-x-2">
                    <button
                      onClick={() => handleEdit(service)}
                      className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(service.id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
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
        <div className="bg-gray-100 text-gray-700 p-6 rounded-lg text-center">
          <p>No services available. Create one to get started!</p>
        </div>
      )}
    </div>
  );
};

export default ServiceManagement;
