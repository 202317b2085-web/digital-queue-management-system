import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { SettingsModal } from "../shared/SettingsModal";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Hide navbar on login and signup pages
  if (
    !user ||
    location.pathname === "/login" ||
    location.pathname === "/signup"
  ) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getProfilePath = () => {
    const role = (user?.role || "").toUpperCase();
    if (role === "ADMIN") return "/admin/profile";
    if (role === "EMPLOYEE") return "/employee/profile";
    if (role === "CUSTOMER") return "/customer/profile";
    return "/customer/profile";
  };

  const getNavLinks = () => {
    if (!user) return [];

    const role = (user.role || "").toUpperCase();

    if (role === "CUSTOMER") {
      return [
        { label: "🏠 Dashboard", path: "/customer/dashboard" },
        { label: "📋 My Tokens", path: "/customer/my-tokens" },
      ];
    }
    if (role === "ADMIN") {
      // Hide admin links in the global navbar — admin pages provide their own nav
      return [];
    }
    return [];
  };

  const handleNavClick = (path) => {
    navigate(path);
    setShowMenu(false);
  };

  return (
    <nav
      className="text-white py-3 px-6 shadow"
      style={{ backgroundColor: "#152238" }}
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Navigation Links */}
        <div className="flex space-x-6">
          {getNavLinks().map((link) => (
            <button
              key={link.path}
              onClick={() => handleNavClick(link.path)}
              className="hover:bg-blue-800 px-3 py-2 rounded transition text-sm font-medium"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* User Menu - Hidden */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center space-x-2 bg-blue-700 px-4 py-2 rounded hover:bg-blue-800 transition font-medium"
            >
              <span>👤 {user.fullname || user.username}</span>
              <span className="text-lg">{showMenu ? "▲" : "▼"}</span>
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white text-gray-800 rounded shadow-lg z-50 py-2">
                {/* User Info */}
                <div className="px-4 py-3 border-b border-gray-200">
                  <p className="font-semibold text-sm">
                    {user.fullname || user.username}
                  </p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                  <p className="text-xs text-blue-600 font-medium mt-1">
                    👤 {user.role}
                  </p>
                </div>

                {/* Menu Items */}
                <button
                  onClick={() => {
                    navigate(getProfilePath());
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 transition text-sm"
                >
                  👤 Profile
                </button>
                <button
                  onClick={() => {
                    setShowSettings(true);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 transition text-sm"
                >
                  ⚙️ Settings
                </button>
                <hr className="my-2" />
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 hover:bg-red-100 transition text-red-600 font-semibold text-sm"
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Settings Modal from header */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        user={user}
      />
    </nav>
  );
};

export default Navbar;
