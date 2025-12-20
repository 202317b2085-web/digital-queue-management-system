import React from "react";
import employeeBg from "../../assets/backgrounds/EmployeeDashboard-bg.png";

const bgStyle = {
  backgroundImage: `url(${employeeBg})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

const EmployeeStats = ({ stats = {} }) => {
  return (
    <div style={bgStyle}>
      <div className="p-4 border rounded">
        <div>
          <strong>Served today:</strong> {stats.served || 0}
        </div>
        <div>
          <strong>Pending:</strong> {stats.pending || 0}
        </div>
        <div>
          <strong>Average time:</strong> {stats.avgTime || "-"} mins
        </div>
      </div>
    </div>
  );
};

export default EmployeeStats;
