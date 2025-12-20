import React, { useState } from "react";
import { authService } from "../../services/authService";
import { useNotification } from "../../hooks/useNotification";

export const SettingsModal = ({ isOpen, onClose, user }) => {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' or 'password'
  const [loading, setLoading] = useState(false);
  const { showNotification } = useNotification();

  // Forgot Password form state
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState(
    user?.email || ""
  );
  const [resetToken, setResetToken] = useState("");
  const [showResetForm, setShowResetForm] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authService.forgotPassword(forgotPasswordEmail);
      showNotification(
        "Password reset link has been sent to your email",
        "success"
      );

      // Set the token for reset form
      if (response.resetToken) {
        setResetToken(response.resetToken);
        setShowResetForm(true);
      }
    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.resetPassword(resetToken, newPassword, confirmPassword);
      showNotification("Password has been reset successfully", "success");

      // Reset form
      setNewPassword("");
      setConfirmPassword("");
      setResetToken("");
      setShowResetForm(false);
      setForgotPasswordEmail("");
    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="settings-modal">
        {/* Header */}
        <div className="settings-head">
          <h2 className="settings-title">⚙️ Settings</h2>
          <button onClick={onClose} className="btn">
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="settings-tabs">
          <div
            role="button"
            onClick={() => {
              setActiveTab("profile");
              setShowResetForm(false);
            }}
            className={`settings-tab ${
              activeTab === "profile" ? "active" : ""
            }`}
          >
            👤 Profile
          </div>

          <div
            role="button"
            onClick={() => setActiveTab("password")}
            className={`settings-tab ${
              activeTab === "password" ? "active" : ""
            }`}
          >
            🔐 Password
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600 mb-0">Full Name</p>
                <p className="text-base font-semibold text-gray-800 mb-1">
                  {user?.fullname || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-0">Email</p>
                <p className="text-base font-semibold text-gray-800 mb-1">
                  {user?.email || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-0">Username</p>
                <p className="text-base font-semibold text-gray-800 mb-1">
                  {user?.username || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-0">Role</p>
                <p className="text-base font-semibold text-gray-800 capitalize mb-1">
                  {user?.role || "N/A"}
                </p>
              </div>
            </div>
          )}

          {/* Password Tab */}
          {activeTab === "password" && (
            <div>
              {!showResetForm ? (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <p className="text-gray-600 text-sm mb-4">
                    Enter your email to receive a password reset link
                  </p>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={forgotPasswordEmail}
                      onChange={(e) => setForgotPasswordEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="form-control"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                    style={{ width: "100%" }}
                  >
                    {loading ? "Sending..." : "🔗 Send Reset Link"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <p className="text-gray-600 text-sm mb-4">
                    Enter your new password
                  </p>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="form-control"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="form-control"
                      required
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                    >
                      {loading ? "Resetting..." : "✓ Reset Password"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowResetForm(false);
                        setNewPassword("");
                        setConfirmPassword("");
                        setResetToken("");
                      }}
                      className="btn btn-secondary"
                      style={{ flex: 1 }}
                    >
                      ← Back
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 flex justify-end">
          <button onClick={onClose} className="btn">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
