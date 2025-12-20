import React, { useState } from "react";
import { employeeService } from "../../services/employeeService";
import { useNotification } from "../../hooks/useNotification";
import { validateCounterId } from "../../utils/validators";
import employeeBg from "../../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const CallNextButton = ({ onCalled, branchId, counter }) => {
  const [loading, setLoading] = useState(false);
  const [localBranchId, setLocalBranchId] = useState(branchId || "1");
  const [localCounter, setLocalCounter] = useState(counter || "1");
  const [errors, setErrors] = useState({});
  const { showNotification } = useNotification();

  const validateForm = () => {
    const newErrors = {};

    if (!localBranchId || localBranchId <= 0) {
      newErrors.branch = "Branch ID must be a positive number";
    }

    const counterValidation = validateCounterId(localCounter);
    if (!counterValidation.valid) {
      newErrors.counter = counterValidation.error;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const callNext = async () => {
    if (!validateForm()) {
      showNotification("Please correct the errors", "error");
      return;
    }

    setLoading(true);
    try {
      console.log(
        "Calling next token for branch:",
        localBranchId,
        "counter:",
        localCounter
      );
      const response = await employeeService.callNext(
        Number(localBranchId),
        Number(localCounter)
      );
      console.log("Call next response:", response.data);
      showNotification("Next token called successfully", "success");
      onCalled && onCalled(response.data);
    } catch (error) {
      console.error("Error calling next:", error);
      const errorMessage = error.message || "Failed to call next token";
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={bgStyle}>
      <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <h3 className="text-lg font-bold text-gray-800">Call Next Customer</h3>

        <div className="grid grid-cols-2 gap-4">
          {/* Branch ID Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Branch ID
            </label>
            <input
              type="number"
              value={localBranchId}
              onChange={(e) => {
                setLocalBranchId(e.target.value);
                if (errors.branch) {
                  const newErrors = { ...errors };
                  delete newErrors.branch;
                  setErrors(newErrors);
                }
              }}
              disabled={loading}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                errors.branch
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="1"
            />
            {errors.branch && (
              <p className="text-red-500 text-xs mt-1">{errors.branch}</p>
            )}
          </div>

          {/* Counter ID Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Counter
            </label>
            <input
              type="number"
              value={localCounter}
              onChange={(e) => {
                setLocalCounter(e.target.value);
                if (errors.counter) {
                  const newErrors = { ...errors };
                  delete newErrors.counter;
                  setErrors(newErrors);
                }
              }}
              disabled={loading}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition ${
                errors.counter
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="1"
            />
            {errors.counter && (
              <p className="text-red-500 text-xs mt-1">{errors.counter}</p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={callNext}
          disabled={loading}
          className="w-full px-4 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-105"
        >
          {loading ? "⏳ Calling..." : "→ Call Next"}
        </button>
      </div>
    </div>
  );
};

export default CallNextButton;
