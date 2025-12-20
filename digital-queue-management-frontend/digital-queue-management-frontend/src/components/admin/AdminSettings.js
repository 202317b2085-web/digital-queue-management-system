import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { adminService } from "../../services/adminService";
import "./AdminSettings.css";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${adminBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "fixed",
  minHeight: "100vh",
  backgroundColor: "#0a1b2a",
};

const AdminSettings = () => {
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [intervalSec, setIntervalSec] = useState(10);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const resp = await adminService.getRebalancingStatus();
        if (!mounted) return;
        const status = resp?.data || resp || {};
        setAutoEnabled(Boolean(status.isAutoEnabled));
        setIntervalSec(Number(status.autoInterval || 10));
      } catch (e) {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleToggle = async () => {
    setLoading(true);
    try {
      await adminService.setAutoRebalance(!autoEnabled);
      setAutoEnabled(!autoEnabled);
      alert(`Auto rebalance ${!autoEnabled ? "enabled" : "disabled"}`);
    } catch (e) {
      alert("Failed to update auto rebalance");
    } finally {
      setLoading(false);
    }
  };

  const handleSetInterval = async () => {
    const val = parseInt(intervalSec, 10) || 10;
    setLoading(true);
    try {
      await adminService.setRebalanceFrequency(val);
      alert("Frequency updated");
    } catch (e) {
      alert("Failed to update frequency");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={bgStyle}>
      <div className="admin-settings-root">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Admin Settings</h1>
          <button onClick={() => navigate("/admin")} className="btn btn-ghost">
            Back to Dashboard
          </button>
        </div>
        <div className="space-y-6">
          <div className="border-b pb-4">
            <div className="flex items-center justify-between">
              <div className="left">
                <label className="font-medium text-lg">Auto Rebalance</label>
                <p className="text-sm text-gray-600 mt-1">
                  Enable or disable automatic token rebalancing across counters
                </p>
              </div>
              <div className="right">
                <button
                  onClick={handleToggle}
                  disabled={loading}
                  className={`px-4 py-2 rounded text-white font-medium transition ${
                    autoEnabled
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                  } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {loading ? "..." : autoEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          </div>

          <div className="border-b pb-4">
            <div className="flex items-center justify-between">
              <div className="left">
                <label className="font-medium text-lg">
                  Frequency (seconds)
                </label>
                <p className="text-sm text-gray-600 mt-1">
                  Set how often the system checks for rebalancing
                </p>
              </div>
              <div className="right">
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={intervalSec}
                    onChange={(e) => setIntervalSec(e.target.value)}
                    min="1"
                    disabled={loading}
                    className="border px-3 py-2 rounded w-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSetInterval}
                    disabled={loading}
                    className={`px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition save-btn ${
                      loading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
