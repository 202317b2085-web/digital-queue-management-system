import React, { useState, useEffect } from "react";
import { employeeService } from "../../services/employeeService";
import { useNotification } from "../../hooks/useNotification";
import { useAuth } from "../../hooks/useAuth";
import employeeBg from "../../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const HeldTokensList = ({ refreshTrigger }) => {
  const [heldTokens, setHeldTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showNotification } = useNotification();
  const { user } = useAuth();

  const fetchHeldTokens = async () => {
    setLoading(true);
    try {
      // Pass employee ID to filter held tokens by employee's assigned counter
      const employeeId = user?.id;
      const response = await employeeService.getHeldTokens(employeeId);
      const data = Array.isArray(response.data) ? response.data : [];
      // Sort newest first (descending by updatedAt) so latest holds appear on top
      data.sort((a, b) => {
        const da = a?.updatedAt ? new Date(a.updatedAt) : new Date(0);
        const db = b?.updatedAt ? new Date(b.updatedAt) : new Date(0);
        return db - da;
      });
      // Dedupe by id (keep first occurrence)
      const unique = Array.from(
        new Map(data.map((item) => [item.id, item])).values()
      );
      setHeldTokens(unique);
      console.log("Held tokens fetched (sorted & deduped):", unique);
    } catch (error) {
      console.error("Error fetching held tokens:", error);
      showNotification("Failed to load held tokens", "error");
      setHeldTokens([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeldTokens();
  }, [refreshTrigger]);

  const handleResume = async (tokenId) => {
    try {
      setLoading(true);
      // TODO: Add resume/reinstate endpoint
      showNotification("Token resumed from hold", "success");
      fetchHeldTokens();
    } catch (error) {
      showNotification("Failed to resume token", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading && heldTokens.length === 0) {
    return (
      <div style={bgStyle}>
        <div className="p-4 text-center text-gray-500">
          Loading held tokens...
        </div>
      </div>
    );
  }

  return (
    <div style={bgStyle}>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold mb-4 text-orange-600">
          🔸 Held Tokens ({heldTokens.length})
        </h3>

        {heldTokens.length === 0 ? (
          <p className="text-center text-gray-500 py-4">No held tokens</p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {heldTokens.map((token, index) => (
              <div
                key={token.id}
                className="flex items-center justify-between p-4 bg-orange-50 border-l-4 border-orange-400 rounded-lg hover:bg-orange-100 transition"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-2xl text-orange-600">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-bold text-gray-800">
                        Token #{token.tokenNumber}
                      </p>
                      <p className="text-sm text-gray-600">
                        Service:{" "}
                        {token.serviceType || token.serviceCode || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Counter:{" "}
                        {token.counter || token.assignedCounter || "N/A"} |
                        Customer ID: {token.userId}
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleResume(token.id)}
                  disabled={loading}
                  className="ml-4 px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 disabled:opacity-50 transition whitespace-nowrap"
                >
                  Resume
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HeldTokensList;
