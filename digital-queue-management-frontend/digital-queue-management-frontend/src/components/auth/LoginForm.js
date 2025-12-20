import React, { useState } from "react";
import "./LoginForm.css";
// Local overrides: keep these separate so we don't modify the original theme files
// import "./LoginForm.override.css";
import bg from "../../assets/backgrounds/login-bg.png";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useNotification } from "../../hooks/useNotification";
import { validateLoginForm } from "../../utils/validators";

export const LoginForm = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showNotification } = useNotification();

  // Use the bundled image from `src/assets` so webpack handles it.
  // Prefer a generated HD image in public/assets if present (login-bg@2x.jpg).
  // If you run `node scripts/upscale-login-bg.js` it will create that file.
  const containerStyle = {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.04), rgba(0,0,0,0.04)), url(${bg})`,
    backgroundSize: "cover, cover, cover",
    backgroundRepeat: "no-repeat, no-repeat, no-repeat",
  };

  const handleValidation = () => {
    const validation = validateLoginForm(username, password);
    setErrors(validation.errors);
    return validation.valid;
  };

  const handleInputChange = (field, value) => {
    if (field === "username") {
      setUsername(value);
      if (errors.username) {
        const newErrors = { ...errors };
        delete newErrors.username;
        setErrors(newErrors);
      }
    } else {
      setPassword(value);
      if (errors.password) {
        const newErrors = { ...errors };
        delete newErrors.password;
        setErrors(newErrors);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!handleValidation()) {
      showNotification("Please correct the errors below", "error");
      return;
    }

    setLoading(true);

    try {
      const user = await login(username, password);
      console.log("Login successful, user object:", user);
      console.log("User role:", user?.role);
      showNotification("Login successful!", "success");

      // Navigate based on role
      const role = (user?.role || "").toUpperCase();
      if (role === "ADMIN") {
        navigate("/admin/dashboard");
      } else if (role === "EMPLOYEE") {
        navigate("/employee/counter");
      } else if (role === "CUSTOMER") {
        navigate("/customer/dashboard");
      } else {
        // Fallback to home page which will handle role-based routing
        navigate("/");
      }
    } catch (error) {
      console.error("Login error:", error);
      const errorMessage =
        error.message || error.response?.data?.message || "Login failed";
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container" style={containerStyle}>
      <div className="auth-surface">
        <aside className="auth-hero" aria-hidden>
          <div className="hero-inner"></div>
        </aside>

        <div className="auth-card">
          <div className="auth-header">
            <span className="brand-logo" aria-hidden>
              DQ
            </span>
            <div>
              <h2>Digital Queue Management</h2>
              <p className="lead">
                Sign in to continue to your secure dashboard
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {/* Username Field */}
            <div className="form-group">
              <label className="form-label">
                Username <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                className={`form-input ${errors.username ? "error" : ""}`}
                style={{ background: "transparent", boxShadow: "none" }}
                placeholder="Enter your username"
                disabled={loading}
              />
              {errors.username && (
                <p className="form-error">{errors.username}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label className="form-label">
                Password <span style={{ color: "var(--danger-color)" }}>*</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                className={`form-input ${errors.password ? "error" : ""}`}
                style={{ background: "transparent", boxShadow: "none" }}
                placeholder="Enter your password"
                disabled={loading}
              />
              {errors.password && (
                <p className="form-error">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button type="submit" disabled={loading} className="btn-submit">
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="auth-footer">
            Don't have an account? <Link to="/signup">Sign up here</Link>
          </div>
        </div>
      </div>
    </div>
  );
};
