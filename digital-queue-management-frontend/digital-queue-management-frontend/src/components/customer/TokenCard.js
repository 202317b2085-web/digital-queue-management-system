import React from "react";
import bg from "../../assets/backgrounds/CustomerDashboard-bg.png";
import { useNavigate } from "react-router-dom";

const TokenCard = ({ token }) => {
  const navigate = useNavigate();

  if (!token) {
    return (
      <div className="p-4 bg-gray-100 rounded-lg text-center text-gray-500">
        No token data available
      </div>
    );
  }

  const tokenNumber = token.tokenNumber || token.tokenNum || "N/A";
  const status = (token.status || token.state || "pending").toUpperCase();
  const counter = token.counter || token.assignedCounter || "-";
  const serviceCode = token.serviceCode || "-";
  const branchId = token.branchId || "-";

  // Status color mapping
  const getStatusColor = (status) => {
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-300";
      case "serving":
      case "being_served":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "hold":
      case "on_hold":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "cancelled":
      case "canceled":
        return "bg-red-100 text-red-800 border-red-300";
      case "pending":
      case "waiting":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "active":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  // Status icon mapping
  const getStatusIcon = (status) => {
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case "completed":
        return "✓";
      case "cancelled":
      case "canceled":
        return "✗";
      case "serving":
      case "being_served":
        return "→";
      case "hold":
      case "on_hold":
        return "⏸";
      case "pending":
      case "waiting":
        return "⏳";
      default:
        return "?";
    }
  };

  const handleViewDetails = () => {
    navigate(`/customer/token/${tokenNumber}`, { state: { token } });
  };

  return (
    <div
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "0.5rem",
        borderRadius: "0.5rem",
      }}
    >
      <div className="bg-white border-2 border-gray-200 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition transform hover:scale-105">
        {/* Card Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase opacity-80">
              Token Number
            </p>
            <p className="text-3xl font-bold font-mono">{tokenNumber}</p>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-3">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Status</span>
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                status
              )} flex items-center gap-2`}
            >
              <span>{getStatusIcon(status)}</span>
              {status}
            </span>
          </div>

          {/* Counter Information */}
          <div className="flex items-center justify-between py-2 border-t border-b border-gray-200">
            <span className="text-sm font-semibold text-gray-700">Counter</span>
            <span className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded">
              {counter !== "-" ? `Counter ${counter}` : "Not assigned"}
            </span>
          </div>

          {/* Additional Details */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-gray-500 uppercase font-semibold">
                Service Code
              </p>
              <p className="text-gray-800 font-mono">{serviceCode}</p>
            </div>
            <div>
              <p className="text-gray-500 uppercase font-semibold">Branch ID</p>
              <p className="text-gray-800 font-mono">{branchId}</p>
            </div>
          </div>
        </div>

        {/* Card Footer */}
        <div className="bg-gray-50 px-4 py-3 flex gap-2">
          <button
            onClick={handleViewDetails}
            className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-semibold text-sm"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default TokenCard;
