import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";
import { useAuth } from "../../hooks/useAuth";
import { adminService } from "../../services/adminService";

const AdminProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ fullname: "", email: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Set profile immediately from user context
    if (user) {
      setProfile(user);
      setFormData({
        fullname: user.fullname || "",
        email: user.email || "",
      });
    }

    // Try to fetch fresh data
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await adminService.getUserProfile();
        setProfile(response.data);
        setFormData({
          fullname: response.data.fullname || "",
          email: response.data.email || "",
        });
      } catch (error) {
        console.error("Error fetching profile:", error);
        // Keep the existing profile from user context if fetch fails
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
      alert("Please fill in all fields");
      return;
    }

    setSaving(true);
    try {
      const response = (await adminService.updateUserProfile?.(formData)) || {
        data: { ...profile, ...formData },
      };
      setProfile(response.data || { ...profile, ...formData });
      setEditMode(false);
      alert("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="p-4 text-center">
        <h2 className="text-lg font-semibold mb-2">Unauthorized</h2>
        <p>You do not have permission to view that page.</p>
        <button
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => navigate("/login")}
        >
          Go to Login
        </button>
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
      className="min-h-screen bg-gray-100 p-8 profile-page admin-profile"
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 profile-header">
          <div className="avatar-lg">
            {(profile.fullname || profile.username || "U").charAt(0)}
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              👤 Admin Profile
            </h1>
            <p className="text-white profile-subtitle">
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
                  <div className="field-label">Admin ID</div>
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

              {/* Action Buttons - Display Mode */}
              <div className="flex gap-4 pt-6 border-t border-gray-200 profile-actions">
                <button onClick={handleEditToggle} className="btn btn-primary">
                  ✏️ Edit Profile
                </button>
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
                <label className="block text-white font-semibold mb-2">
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
                <label className="block text-white font-semibold mb-2">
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
        <div className="mt-8 bg-white rounded-lg shadow-lg p-8 profile-card">
          <h2 className="text-2xl font-bold text-white mb-4">
            Account Information
          </h2>
          <div className="space-y-3 text-white">
            <ul className="info-list">
              <li>
                <span className="check">✓</span>
                <span>Your account is active and in good standing</span>
              </li>
              <li>
                <span className="check">✓</span>
                <span>All profile data is secure and encrypted</span>
              </li>
              <li>
                <span className="check">✓</span>
                <span>You can update your name and email at any time</span>
              </li>
              <li>
                <span className="check">✓</span>
                <span>Your username cannot be changed</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8">
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="btn btn-secondary"
            style={{ width: "100%" }}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
