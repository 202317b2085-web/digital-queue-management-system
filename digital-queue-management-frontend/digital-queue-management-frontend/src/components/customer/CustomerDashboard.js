import React, { useEffect, useState } from "react";
import bg from "../../assets/backgrounds/CustomerDashboard-bg.png";
import { customerService } from "../../services/customerService";
import BranchSelector from "../shared/BranchSelector";
import ServiceSelector from "../shared/ServiceSelector";
import TokenCard from "./TokenCard";

const CustomerDashboard = ({ user }) => {
  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [branchId, setBranchId] = useState(null);
  const [serviceId, setServiceId] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Attempt to load branches/services; backend endpoints may not exist yet
    customerService
      .getAllBranches()
      .then((r) => setBranches(r.data))
      .catch(() => setBranches([]));
    customerService
      .getAllServices()
      .then((r) => setServices(r.data))
      .catch(() => setServices([]));
  }, []);

  const takeToken = async () => {
    try {
      const res = await customerService.joinQueue(
        user?.id,
        branchId,
        serviceId
      );
      setToken(res.data);
    } catch (e) {
      console.error(e);
      alert("Failed to join queue");
    }
  };

  return (
    <div
      className="p-4"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Take a Queue Token section at top (semi-transparent card so background shows) */}
      <div
        className="card card-ghost max-w-md"
        style={{
          margin: "0 auto",
          background: "transparent",
        }}
      >
        <div className="card-body">
          <h2 className="text-lg font-semibold mb-2">Take a Queue Token</h2>

          {/* Selection instructions */}
          <div className="mb-2">
            Select a branch and service to join the queue
          </div>

          <div className="space-y-3">
            <label className="block font-medium">Select Branch *</label>
            <BranchSelector
              branches={branches}
              value={branchId}
              onChange={setBranchId}
            />
            <label className="block font-medium">Select Service *</label>
            <ServiceSelector
              services={services}
              value={serviceId}
              onChange={setServiceId}
            />
            <div className="flex gap-2">
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded"
                onClick={takeToken}
              >
                🎫 Get Queue Token
              </button>
              <button
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded"
                onClick={() => (window.location.href = "/customer/my-tokens")}
              >
                📋 My Tokens
              </button>
            </div>
          </div>
        </div>
      </div>

      {token && (
        <div className="mt-6">
          <h3 className="font-semibold">Your token</h3>
          <TokenCard token={token} />
        </div>
      )}

      {/* Navigation bar at the bottom */}
      <div className="flex items-center gap-3 mt-8">
        <button
          className="text-xl"
          title="Refresh"
          onClick={() => window.location.reload()}
        >
          🔄 Refresh
        </button>
        <button
          className="text-base"
          onClick={() => (window.location.href = "/customer/dashboard")}
        >
          🏠 Dashboard
        </button>
        <button
          className="text-base"
          onClick={() => (window.location.href = "/customer/my-tokens")}
        >
          📋 My Tokens
        </button>
        <span className="flex items-center gap-1">
          <span>👤</span>
          <span>Arshiya▼</span>
        </span>
      </div>
    </div>
  );
};

export default CustomerDashboard;
