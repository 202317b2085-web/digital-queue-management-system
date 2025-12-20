import React, { useState, useEffect } from "react";
import "./SignUpForm.css";
import "./SignUpForm.custom.css";
import bg from "../../assets/backgrounds/login-bg.png";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useNotification } from "../../hooks/useNotification";
import {
  validateFullname,
  validateUsername,
  validateEmail,
  validatePassword,
  validateRole,
  validateBranchId,
} from "../../utils/validators";
import { adminService } from "../../services/adminService";

const SignUpForm = () => {
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [branchId, setBranchId] = useState("");
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingBranches, setFetchingBranches] = useState(false);
  const [errors, setErrors] = useState({});

  const { signup } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  // Parse query params for prefill/auto-submit (helps starting UI flow programmatically)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const prefillRole = params.get("role");
    const prefillUsername = params.get("username");
    const prefillEmail = params.get("email");
    const prefillFullname = params.get("fullname");
    const prefillBranch = params.get("branchId");
    const auto = params.get("auto");
    const prefillPassword = params.get("password");

    if (prefillRole) setRole(prefillRole);
    if (prefillUsername) setUsername(prefillUsername);
    if (prefillEmail) setEmail(prefillEmail);
    if (prefillFullname) setFullname(prefillFullname);
    if (prefillBranch) setBranchId(prefillBranch);
    if (prefillPassword) setPassword(prefillPassword);
    if (prefillPassword) setConfirmPassword(prefillPassword);

    if (auto === "true") {
      // submit after a short delay to allow state to settle
      setTimeout(() => {
        // call handleSubmit by simulating a submit event
        document.querySelector("#signup-auto-submit")?.click();
      }, 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  // Fetch branches for employee/admin roles
  useEffect(() => {
    if (role !== "customer") {
      setFetchingBranches(true);
      adminService
        .getBranches()
        .then((response) => {
          const branchData = Array.isArray(response.data)
            ? response.data
            : response.data.data || [];
          setBranches(branchData);
        })
        .catch((error) => {
          console.error("Failed to fetch branches:", error);
          showNotification("Failed to load branches", "error");
        })
        .finally(() => setFetchingBranches(false));
    }
  }, [role, showNotification]);

  const fetchBranches = async () => {
    setFetchingBranches(true);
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
      setFetchingBranches(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const fullnameVal = validateFullname(fullname);
    if (!fullnameVal.valid) newErrors.fullname = fullnameVal.error;

    const usernameVal = validateUsername(username);
    if (!usernameVal.valid) newErrors.username = usernameVal.error;

    const emailVal = validateEmail(email);
    if (!emailVal.valid) newErrors.email = emailVal.error;

    const passwordVal = validatePassword(password);
    if (!passwordVal.valid) newErrors.password = passwordVal.error;

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    const roleVal = validateRole(role);
    if (!roleVal.valid) newErrors.role = roleVal.error;

    if (role !== "customer") {
      const branchVal = validateBranchId(branchId);
      if (!branchVal.valid) newErrors.branchId = branchVal.error;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showNotification("Please correct the errors below", "error");
      return;
    }

    setLoading(true);
    try {
      const userPayload = {
        fullname,
        username,
        email: email || null,
        password,
        role,
      };

      if (role !== "customer" && branchId) {
        userPayload.branchId = Number(branchId);
      }

      const createdUser = await signup(userPayload);
      showNotification(
        "Account created successfully! Redirecting to your dashboard...",
        "success"
      );

      // Determine redirect based on role. Roles in UI are lower-case.
      const userRole = (createdUser?.role || role || "")
        .toString()
        .toUpperCase();
      if (userRole === "ADMIN") {
        navigate("/admin/dashboard");
      } else if (userRole === "EMPLOYEE") {
        navigate("/employee/counter");
      } else {
        // default to customer
        navigate("/customer/dashboard");
      }
    } catch (err) {
      console.error("Signup error:", err);
      const errorMessage =
        err.message || err.response?.data?.message || "Signup failed";
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    switch (field) {
      case "fullname":
        setFullname(value);
        const fullnameVal = validateFullname(value);
        if (errors.fullname && fullnameVal.valid) {
          const newErrors = { ...errors };
          delete newErrors.fullname;
          setErrors(newErrors);
        }
        break;
      case "username":
        setUsername(value);
        const usernameVal = validateUsername(value);
        if (errors.username && usernameVal.valid) {
          const newErrors = { ...errors };
          delete newErrors.username;
          setErrors(newErrors);
        }
        break;
      case "email":
        setEmail(value);
        if (value) {
          const emailVal = validateEmail(value);
          if (errors.email && emailVal.valid) {
            const newErrors = { ...errors };
            delete newErrors.email;
            setErrors(newErrors);
          }
        } else {
          const newErrors = { ...errors };
          delete newErrors.email;
          setErrors(newErrors);
        }
        break;
      case "password":
        setPassword(value);
        const passwordVal = validatePassword(value);
        if (errors.password && passwordVal.valid) {
          const newErrors = { ...errors };
          delete newErrors.password;
          setErrors(newErrors);
        }
        break;
      case "confirmPassword":
        setConfirmPassword(value);
        if (errors.confirmPassword && value === password) {
          const newErrors = { ...errors };
          delete newErrors.confirmPassword;
          setErrors(newErrors);
        }
        break;
      default:
        break;
    }
  };

  // Use the bundled image from `src/assets` so webpack handles it.
  const containerStyle = {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.04), rgba(0,0,0,0.04)), url(${bg})`,
    backgroundSize: "cover",
    backgroundPosition: "center center",
    backgroundRepeat: "no-repeat",
  };

  return (
    <div className="auth-page-container" style={containerStyle}>
      <div className="auth-surface">
        <aside className="auth-hero" aria-hidden>
          <div className="hero-inner"></div>
        </aside>

        <div className="bg-signup">
          <h2>Create Account</h2>
          <p
            className="text-center text-gray-800"
            style={{ textAlign: "center", marginBottom: "5px" }}
          >
            Join our secure banking platform and manage your queue efficiently.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="form-group">
              <label className="block">
                Full Name{" "}
                <span style={{ color: "var(--danger-color)" }}>*</span>
              </label>
              <input
                type="text"
                value={fullname}
                onChange={(e) => handleInputChange("fullname", e.target.value)}
                className={errors.fullname ? "error" : ""}
                placeholder="John Doe"
              />
              {errors.fullname && (
                <p className="form-error">{errors.fullname}</p>
              )}
            </div>

            {/* Username */}
            <div className="form-group">
              <label className="block">
                Username <span style={{ color: "var(--danger-color)" }}>*</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                className={errors.username ? "error" : ""}
                placeholder="john_doe"
              />
              {errors.username && (
                <p className="form-error">{errors.username}</p>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="block">
                Email <span style={{ color: "var(--danger-color)" }}>*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className={errors.email ? "error" : ""}
                placeholder="john@example.com"
              />
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="block">
                Password <span style={{ color: "var(--danger-color)" }}>*</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                className={errors.password ? "error" : ""}
                placeholder="At least 6 characters"
              />
              {errors.password && (
                <p className="form-error">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="block">
                Confirm Password{" "}
                <span style={{ color: "var(--danger-color)" }}>*</span>
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) =>
                  handleInputChange("confirmPassword", e.target.value)
                }
                className={errors.confirmPassword ? "error" : ""}
                placeholder="Confirm password"
              />
              {errors.confirmPassword && (
                <p className="form-error">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Role */}
            <div className="form-group">
              <label className="block">
                Role <span style={{ color: "var(--danger-color)" }}>*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={errors.role ? "error" : ""}
              >
                <option value="customer">Customer</option>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role && <p className="form-error">{errors.role}</p>}
            </div>

            {/* Branch Selection for Employee/Admin */}
            {role !== "customer" && (
              <div className="form-group">
                <label className="block">Branch</label>
                {fetchingBranches ? (
                  <div className="text-center text-gray-500">
                    Loading branches...
                  </div>
                ) : branches.length > 0 ? (
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className={errors.branchId ? "error" : ""}
                  >
                    <option value="">-- Select a branch --</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-center text-yellow-600">
                    No branches available
                  </div>
                )}
                {errors.branchId && (
                  <p className="form-error">{errors.branchId}</p>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              id="signup-auto-submit"
              type="submit"
              disabled={loading || fetchingBranches}
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpForm;
