import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { customerService } from "../../services/customerService";
import { useNotification } from "../../hooks/useNotification";
import { validateBranchId, validateServiceCode } from "../../utils/validators";
import bg from "../../assets/backgrounds/CustomerDashboard-bg.png";

export const TakeToken = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState(null);
  const [errors, setErrors] = useState({});
  const [token, setToken] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setDataError(null);
        const branchRes = await customerService
          .getAllBranches()
          .catch((err) => {
            console.log("Branches endpoint not available, using static data");
            return null;
          });

        if (branchRes && branchRes.data) {
          setBranches(
            Array.isArray(branchRes.data)
              ? branchRes.data
              : branchRes.data.value || []
          );
        } else {
          // Static branches if API not available
          const staticBranches = [
            {
              id: 1,
              name: "Main Branch",
              address: "123 Main St, Downtown",
              capacity: 100,
            },
            {
              id: 2,
              name: "North Branch",
              address: "456 North Ave, Uptown",
              capacity: 75,
            },
            {
              id: 3,
              name: "South Branch",
              address: "789 South Blvd, Southside",
              capacity: 50,
            },
          ];
          setBranches(staticBranches);
        }

        // Static service options (frontend-driven, matching backend)
        const staticServices = [
          {
            code: "DEPOSIT",
            name: "Deposit",
            description: "Deposit funds into account",
          },
          {
            code: "WITHDRAWAL",
            name: "Withdrawal",
            description: "Withdraw funds from account",
          },
          {
            code: "SAVINGS",
            name: "Savings",
            description: "Savings account service",
          },
          {
            code: "BALANCE",
            name: "Balance Enquiry",
            description: "Check account balance",
          },
          {
            code: "GEN",
            name: "General Inquiry",
            description: "General inquiries and information",
          },
          {
            code: "PAY",
            name: "Payment",
            description: "Payment processing and billing",
          },
          {
            code: "SUP",
            name: "Support",
            description: "Customer support and complaints",
          },
        ];
        setServices(staticServices);

        setDataError(null);
      } catch (error) {
        console.error("Error loading data:", error);
        setDataError(error.message || "Failed to load branches and services");
      } finally {
        setDataLoading(false);
      }
    };

    loadData();
  }, []);

  const validateForm = () => {
    const newErrors = {};

    // Validate branch (integer-based)
    if (!selectedBranch || selectedBranch === "") {
      newErrors.branch = "Branch is required";
    } else {
      const branchValidation = validateBranchId(parseInt(selectedBranch));
      if (!branchValidation.valid) {
        newErrors.branch = branchValidation.error;
      }
    }

    // Validate service code (string-based, not ID)
    if (!selectedService || selectedService.trim() === "") {
      newErrors.service = "Service is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleJoinQueue = async () => {
    if (!validateForm()) {
      showNotification("Please correct the errors below", "error");
      return;
    }

    if (!user || !user.id) {
      showNotification(
        "You need an account before taking a token. Please sign up or log in.",
        "info"
      );
      navigate("/signup");
      return;
    }

    setLoading(true);
    try {
      console.log("Joining queue with:", {
        userId: user.id,
        branchId: parseInt(selectedBranch),
        serviceCode: selectedService,
      });
      const response = await customerService.joinQueue(
        user.id,
        parseInt(selectedBranch),
        selectedService // Pass service code as string, not integer
      );
      console.log("Token response:", response.data);
      setToken(response.data);
      showNotification("Token generated successfully!", "success");
    } catch (error) {
      console.error("Error joining queue:", error);
      const errorMessage =
        error.message ||
        error.response?.data?.message ||
        "Failed to join queue";
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  // Helper to get branch name
  const getBranchName = (branchId) => {
    const branch = branches.find((b) => b.id === branchId);
    return branch?.name || `Branch ${branchId}`;
  };

  // Helper to get service name
  const getServiceName = (serviceCode) => {
    const service = services.find((s) => s.code === serviceCode);
    return service?.name || serviceCode;
  };

  // Success page
  if (token) {
    return (
      <div
        className="min-h-screen p-8 dashboard-wrapper"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="text-6xl text-green-500 mb-4">✓</div>
            <h1 className="text-4xl font-bold text-green-600">
              Token Generated!
            </h1>
          </div>

          {/* Token Number */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-8 rounded-lg mb-8 text-center">
            <p className="text-sm text-blue-100 mb-2">Your Token Number</p>
            <p className="text-6xl font-bold font-mono">{token.tokenNumber}</p>
          </div>

          {/* Token Details */}
          <div className="space-y-3 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-800 text-lg">
                <span className="font-semibold">Branch</span> -{" "}
                {getBranchName(token.branchId)}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-800 text-lg">
                <span className="font-semibold">Service</span> -{" "}
                {getServiceName(token.serviceCode)}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-800 text-lg">
                <span className="font-semibold">Counter</span> -{" "}
                {token.counter || `Counter ${token.assignedCounter}`}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-800 text-lg">
                <span className="font-semibold">Status</span> -{" "}
                <span className="text-yellow-600 font-semibold">
                  ⏳ {token.status}
                </span>
              </p>
            </div>
            {token.queuePosition && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-800 text-lg">
                  <span className="font-semibold">Position in Queue</span> -{" "}
                  {token.queuePosition} / {token.queueLength || "-"}
                </p>
              </div>
            )}
            {token.estimatedWaitTime && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-800 text-lg">
                  <span className="font-semibold">Estimated Wait</span> -{" "}
                  {token.estimatedWaitTime} minutes
                </p>
              </div>
            )}
          </div>

          {/* Status Message */}
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 p-4 rounded-lg mb-8">
            <p className="font-bold">⏳ Waiting in Queue</p>
            <p>Your turn is coming soon...</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => navigate(`/customer/token/${token.tokenNumber}`)}
              className="flex-1 px-6 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition"
            >
              📊 View Token Status
            </button>
            <button
              onClick={() => navigate("/customer/my-tokens")}
              className="flex-1 px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition"
            >
              📋 My Tokens
            </button>
            <button
              onClick={() => {
                setToken(null);
                setSelectedBranch("");
                setSelectedService("");
              }}
              className="flex-1 px-6 py-3 bg-gray-500 text-white font-bold rounded-lg hover:bg-gray-600 transition"
            >
              ➕ Get Another Token
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (dataLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-8 dashboard-wrapper"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading branches and services...</p>
        </div>
      </div>
    );
  }

  // Form page
  return (
    <div
      className="min-h-screen p-8 dashboard-wrapper"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
          Take a Queue Token
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Select a branch and service to join the queue
        </p>

        {dataError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-semibold">Error loading data</p>
            <p>{dataError}</p>
          </div>
        )}

        {/* Branch Selection */}
        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">
            Select Branch *
          </label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition transparent-select ${
              errors.branch ? "border-red-500" : "border-gray-300"
            }`}
          >
            <option value="">-- Choose a branch --</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name} - {branch.address} (Capacity: {branch.capacity})
              </option>
            ))}
          </select>
          {errors.branch && (
            <p className="text-red-500 text-sm mt-2">❌ {errors.branch}</p>
          )}
        </div>

        {/* Service Selection */}
        <div className="mb-8">
          <label className="block text-gray-700 font-semibold mb-2">
            Select Service *
          </label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition transparent-select ${
              errors.service ? "border-red-500" : "border-gray-300"
            }`}
          >
            <option value="">-- Choose a service --</option>
            {services.map((service) => (
              <option key={service.code} value={service.code}>
                {service.name} - {service.description}
              </option>
            ))}
          </select>
          {errors.service && (
            <p className="text-red-500 text-sm mt-2">❌ {errors.service}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleJoinQueue}
            disabled={loading}
            className="flex-1 px-6 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 disabled:opacity-50 transition"
          >
            {loading ? "⏳ Processing..." : "🎫 Get Queue Token"}
          </button>
          <button
            onClick={() => navigate("/customer/my-tokens")}
            className="flex-1 px-6 py-3 bg-gray-500 text-white font-bold rounded-lg hover:bg-gray-600 transition"
          >
            📋 My Tokens
          </button>
        </div>
      </div>
    </div>
  );
};

export default TakeToken;
