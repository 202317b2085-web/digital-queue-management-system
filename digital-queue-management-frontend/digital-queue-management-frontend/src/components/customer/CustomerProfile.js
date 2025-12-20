import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { customerService } from "../../services/customerService";
import { useNotification } from "../../hooks/useNotification";
import bg from "../../assets/backgrounds/CustomerDashboard-bg.png";
// SettingsModal is now opened from the site header/navbar

const CustomerProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ fullname: "", email: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        console.log("Fetching user profile...");
        const response = await customerService.getUserProfile();
        console.log("Profile response:", response.data);
        setProfile(response.data);
        setFormData({
          fullname: response.data.fullname || "",
          email: response.data.email || "",
        });
      } catch (error) {
        console.error("Error fetching profile:", error);
        showNotification("Failed to load profile", "error");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user]);

  const handleEditToggle = () => {
    setEditMode(!editMode);
    if (profile) {
      setFormData({
        fullname: profile.fullname || "",
        email: profile.email || "",
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    if (!formData.fullname.trim() || !formData.email.trim()) {
      showNotification("Please fill in all fields", "error");
      return;
    }

    setSaving(true);
    try {
      console.log("Updating profile with:", formData);
      const response = await customerService.updateUserProfile(formData);
      console.log("Update response:", response.data);
      setProfile(response.data.user);
      setEditMode(false);
      showNotification("Profile updated successfully", "success");
    } catch (error) {
      console.error("Error updating profile:", error);
      showNotification("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    showNotification("Logged out successfully", "success");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">Please log in to view your profile</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600">Failed to load profile</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-8 profile-page customer-profile"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 profile-header">
          <div className="avatar-lg">
            {(profile.fullname || profile.username || "U").charAt(0)}
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              👤 My Profile
            </h1>
            <p className="text-gray-600 profile-subtitle">
              Manage your account information
            </p>
          </div>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 profile-card">
          {/* Status Badge */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="active-account inline-block px-3 py-1 rounded-full text-sm font-semibold">
                ✓ Active Account
              </span>
              <p className="profile-role mt-2">
                Role: <span className="font-semibold">{profile.role}</span>
              </p>
            </div>
          </div>

          {/* Profile Info */}
          {!editMode ? (
            <div className="space-y-6">
              {/* Display Mode */}
              <div className="profile-grid">
                <div className="profile-field">
                  <div className="field-label">User ID</div>
                  <div className="field-value">{profile.id}</div>
                </div>
                <div className="profile-field">
                  <div className="field-label">Username</div>
                  <div className="field-value">{profile.username}</div>
                </div>
                <div className="profile-field">
                  <div className="field-label">Full Name</div>
                  <div className="field-value">{profile.fullname || "-"}</div>
                </div>
                <div className="profile-field">
                  <div className="field-label">Email</div>
                  <div className="field-value">{profile.email || "-"}</div>
                </div>
              </div>

              {profile.branchId && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700 font-semibold">
                    Associated Branch
                  </p>
                  <p className="text-lg font-bold text-blue-900">
                    Branch #{profile.branchId}
                  </p>
                </div>
              )}

              {/* Action Buttons - Display Mode */}
              <div className="flex gap-4 pt-6 border-t border-gray-200 profile-actions">
                <button onClick={handleEditToggle} className="btn btn-primary">
                  ✏️ Edit Profile
                </button>
                {/* Settings moved to header/navbar */}
                <button
                  onClick={handleLogout}
                  className="btn btn-danger btn-logout"
                >
                  🚪 Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Edit Mode */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullname"
                  value={formData.fullname}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="Enter your email"
                />
              </div>

              {/* Action Buttons - Edit Mode */}
              <div className="flex gap-4 pt-6 border-t border-gray-200 profile-actions">
                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="btn btn-primary"
                >
                  {saving ? "💾 Saving..." : "💾 Save Changes"}
                </button>
                <button
                  onClick={handleEditToggle}
                  disabled={saving}
                  className="btn btn-secondary"
                >
                  ✕ Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Account Info Section */}
        <div className="mt-8 rounded-lg shadow-lg p-8 profile-card">
          <h2 className="text-2xl font-bold profile-card-title mb-4">
            Account Information
          </h2>
          <div className="space-y-3 profile-card-text">
            <p>✓ Your account is active and in good standing</p>
            <p>✓ All profile data is secure and encrypted</p>
            <p>✓ You can update your name and email at any time</p>
            <p>✓ Your username cannot be changed</p>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8">
          <button
            onClick={() => navigate("/customer/dashboard")}
            className="btn btn-secondary"
            style={{ width: "100%" }}
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Settings now available from the header menu */}
      </div>
    </div>
  );
};

export default CustomerProfile;
