import React from "react";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";

const UserManagement = () => {
  return (
    <div
      className="p-4"
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <h3 className="font-semibold mb-2">User Management</h3>
      <p className="text-sm text-gray-600">Manage users (placeholder).</p>
    </div>
  );
};

export default UserManagement;
