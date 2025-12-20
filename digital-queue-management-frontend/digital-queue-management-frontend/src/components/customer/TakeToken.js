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
        className="dashboard-wrapper"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div
          className="card-container"
          style={{ maxWidth: "45rem", margin: "0 auto" }}
        >
          <div style={{ textAlign: "center", marginBottom: "1rem" }}>
            <div style={{ fontSize: "3rem" }}>✅</div>
            <h1
              className="page-title"
              style={{ color: "var(--success-color)", marginBottom: 0 }}
            >
              Token Generated!
            </h1>
          </div>

          {/* Token Number */}
          <div
            className="tile tile-primary"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "400px",
              height: "200px",
              margin: "0 auto",
              padding: "1rem",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #87CEEB 0%, #0492C2 100%)",
              color: "#fff",
              boxShadow: "0 10px 30px rgba(5,42,106,0.2)",
              textAlign: "center",
            }}
          >
            <p
              className="text-sm"
              style={{
                opacity: 0.95,
                marginBottom: "0.5rem",
                fontWeight: 400,
                fontSize: "1rem",
              }}
            >
              Your Token Number
            </p>
            <p
              style={{
                fontSize: "2rem",
                fontWeight: 700,
                fontFamily: "monospace",
                letterSpacing: "0.02em",
              }}
            >
              {token.tokenNumber}
            </p>
          </div>

          {/* Token Details */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              marginBottom: "0.5rem",
            }}
          >
            <div className="list-item">
              <p>
                <span className="font-semibold">Branch</span> -{" "}
                {getBranchName(token.branchId)}
              </p>
            </div>
            <div className="list-item">
              <p>
                <span className="font-semibold">Service</span> -{" "}
                {getServiceName(token.serviceCode)}
              </p>
            </div>
            <div className="list-item">
              <p>
                <span className="font-semibold">Counter</span> -{" "}
                {token.counter || `Counter ${token.assignedCounter}`}
              </p>
            </div>
            <div className="list-item">
              <p>
                <span className="font-semibold">Status</span> -{" "}
                <span
                  style={{ color: "var(--warning-color)", fontWeight: 600 }}
                >
                  ⏳ {token.status}
                </span>
              </p>
            </div>
            {token.queuePosition && (
              <div className="list-item">
                <p>
                  <span className="font-semibold">Position in Queue</span> -{" "}
                  {token.queuePosition} / {token.queueLength || "-"}
                </p>
              </div>
            )}
            {token.estimatedWaitTime && (
              <div className="list-item">
                <p>
                  <span className="font-semibold">Estimated Wait</span> -{" "}
                  {token.estimatedWaitTime} minutes
                </p>
              </div>
            )}
          </div>

          {/* Status Message */}
          <div
            className="alert alert-warning"
            style={{ marginBottom: "1.5rem" }}
          >
            <p className="font-semibold">⏳ Waiting in Queue</p>
            <p>Your turn is coming soon...</p>
          </div>

          {/* Action Buttons */}
          <div
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              onClick={() => navigate(`/customer/token/${token.tokenNumber}`)}
              className="btn btn-primary flex-1"
            >
              📊 View Token Status
            </button>
            <button
              onClick={() => navigate("/customer/my-tokens")}
              className="btn btn-success flex-1"
            >
              📋 My Tokens
            </button>
            <button
              onClick={() => {
                setToken(null);
                setSelectedBranch("");
                setSelectedService("");
              }}
              className="btn btn-secondary flex-1"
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
        className="dashboard-wrapper flex-center"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="card-container text-center">
          <div className="spinner"></div>
          <p
            className="text-sm"
            style={{ marginTop: "1rem", color: "var(--neutral-600)" }}
          >
            Loading branches and services...
          </p>
        </div>
      </div>
    );
  }

  // Form page
  return (
    <div
      className="dashboard-wrapper"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        className="card-container"
        style={{ maxWidth: "42rem", margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 className="page-title">Take a Queue Token</h1>
          <p className="page-description">
            Select a branch and service to join the queue
          </p>
        </div>

        {dataError && (
          <div
            className="alert alert-danger"
            style={{ marginBottom: "1.5rem" }}
          >
            <p className="font-semibold">Error loading data</p>
            <p>{dataError}</p>
          </div>
        )}

        {/* Branch Selection */}
        <div className="form-field">
          <label className="form-label">
            Select Branch{" "}
            <span style={{ color: "var(--danger-color)" }}>*</span>
          </label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className={`form-select transparent-select ${
              errors.branch ? "error" : ""
            }`}
          >
            <option value="">-- Choose a branch --</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name} - {branch.address} (Capacity: {branch.capacity})
              </option>
            ))}
          </select>
          {errors.branch && <p className="form-error">❌ {errors.branch}</p>}
        </div>

        {/* Service Selection */}
        <div className="form-field">
          <label className="form-label">
            Select Service{" "}
            <span style={{ color: "var(--danger-color)" }}>*</span>
          </label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className={`form-select transparent-select ${
              errors.service ? "error" : ""
            }`}
          >
            <option value="">-- Choose a service --</option>
            {services.map((service) => (
              <option key={service.code} value={service.code}>
                {service.name} - {service.description}
              </option>
            ))}
          </select>
          {errors.service && <p className="form-error">❌ {errors.service}</p>}
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            marginTop: "2rem",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={handleJoinQueue}
            disabled={loading}
            className="btn btn-primary flex-1"
          >
            {loading ? "⏳ Processing..." : "🎫 Get Queue Token"}
          </button>
          <button
            onClick={() => navigate("/customer/my-tokens")}
            className="btn btn-secondary flex-1"
          >
            📋 My Tokens
          </button>
        </div>
      </div>
    </div>
  );
};

export default TakeToken;
