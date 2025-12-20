import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminService } from "../../services/adminService";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";
import { useNotification } from "../../hooks/useNotification";

const BranchDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBranchDetail();
  }, [id]);

  const fetchBranchDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminService.getBranchById(id);
      setBranch(response.data);
    } catch (err) {
      console.error("Failed to fetch branch details:", err);
      setError("Failed to load branch details");
      showNotification("Failed to load branch details", "error");
    } finally {
      setLoading(false);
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

  if (error || !branch) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">Branch Details</h3>
          <button
            onClick={() => navigate("/admin/branches")}
            className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
          >
            Back to Branches
          </button>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error || "Branch not found"}</p>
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
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-800">Branch Details</h3>
        <button
          onClick={() => navigate("/admin/branches")}
          className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
        >
          Back to Branches
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-300 p-6 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* ID */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Branch ID
            </label>
            <div className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg">
              <p className="text-gray-800">{branch.id}</p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Branch Name
            </label>
            <div className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg">
              <p className="text-gray-800">{branch.name}</p>
            </div>
          </div>

          {/* Capacity */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Capacity
            </label>
            <div className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg">
              <p className="text-gray-800">{branch.capacity} customers</p>
            </div>
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Address
            </label>
            <div className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg">
              <p className="text-gray-800 whitespace-pre-wrap">
                {branch.address}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-6 pt-6 border-t border-gray-300">
          <button
            onClick={() => navigate("/admin/branches")}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition"
          >
            Back to List
          </button>
        </div>
      </div>
    </div>
  );
};

export default BranchDetail;
